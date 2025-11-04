from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import User, Event, SwapRequest, EventStatus, SwapStatus
from schemas import EventResponse, SwapRequestCreate, SwapResponseAction, SwapRequestResponse
from auth import get_current_user

router = APIRouter(prefix="/api", tags=["swaps"])

@router.get("/swappable-slots", response_model=List[EventResponse])
def get_swappable_slots(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get all swappable events from other users
    events = db.query(Event).filter(
        Event.status == EventStatus.SWAPPABLE,
        Event.owner_id != current_user.id
    ).all()
    return events

@router.post("/swap-request", response_model=SwapRequestResponse, status_code=status.HTTP_201_CREATED)
def create_swap_request(
    swap_data: SwapRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Use transaction with row-level locking
    try:
        # Lock the rows to prevent race conditions
        my_slot = db.query(Event).filter(Event.id == swap_data.my_slot_id).with_for_update().first()
        their_slot = db.query(Event).filter(Event.id == swap_data.their_slot_id).with_for_update().first()
        
        # Validate slots exist
        if not my_slot or not their_slot:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="One or both slots not found"
            )
        
        # Validate ownership
        if my_slot.owner_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't own the slot you're offering"
            )
        
        if their_slot.owner_id == current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot swap with your own slot"
            )
        
        # Validate both slots are swappable
        if my_slot.status != EventStatus.SWAPPABLE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Your slot must be swappable"
            )
        
        if their_slot.status != EventStatus.SWAPPABLE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The requested slot is not available for swapping"
            )
        
        # Create swap request
        swap_request = SwapRequest(
            requester_id=current_user.id,
            responder_id=their_slot.owner_id,
            my_slot_id=swap_data.my_slot_id,
            their_slot_id=swap_data.their_slot_id,
            status=SwapStatus.PENDING
        )
        
        # Update both slots to SWAP_PENDING
        my_slot.status = EventStatus.SWAP_PENDING
        their_slot.status = EventStatus.SWAP_PENDING
        
        db.add(swap_request)
        db.commit()
        db.refresh(swap_request)
        
        return swap_request
        
    except Exception as e:
        db.rollback()
        raise

@router.get("/swap-requests", response_model=List[SwapRequestResponse])
def get_swap_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get both incoming and outgoing swap requests
    swap_requests = db.query(SwapRequest).filter(
        (SwapRequest.requester_id == current_user.id) | 
        (SwapRequest.responder_id == current_user.id)
    ).all()
    return swap_requests

@router.post("/swap-response/{swap_id}", response_model=SwapRequestResponse)
def respond_to_swap(
    swap_id: int,
    response: SwapResponseAction,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Lock the swap request
        swap_request = db.query(SwapRequest).filter(SwapRequest.id == swap_id).with_for_update().first()
        
        if not swap_request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Swap request not found"
            )
        
        # Only responder can accept/reject
        if swap_request.responder_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only the responder can accept or reject this request"
            )
        
        # Check if already processed
        if swap_request.status != SwapStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This swap request has already been processed"
            )
        
        # Lock the events
        my_slot = db.query(Event).filter(Event.id == swap_request.my_slot_id).with_for_update().first()
        their_slot = db.query(Event).filter(Event.id == swap_request.their_slot_id).with_for_update().first()
        
        if not my_slot or not their_slot:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="One or both events no longer exist"
            )
        
        if response.accept:
            # Accept: swap the owners
            my_slot.owner_id, their_slot.owner_id = their_slot.owner_id, my_slot.owner_id
            my_slot.status = EventStatus.BUSY
            their_slot.status = EventStatus.BUSY
            swap_request.status = SwapStatus.ACCEPTED
        else:
            # Reject: revert to swappable
            my_slot.status = EventStatus.SWAPPABLE
            their_slot.status = EventStatus.SWAPPABLE
            swap_request.status = SwapStatus.REJECTED
        
        db.commit()
        db.refresh(swap_request)
        
        return swap_request
        
    except Exception as e:
        db.rollback()
        raise
