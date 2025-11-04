from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
from models import EventStatus, SwapStatus

# User Schemas
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Event Schemas
class EventCreate(BaseModel):
    title: str
    start_time: datetime
    end_time: datetime
    status: EventStatus = EventStatus.BUSY

class EventUpdate(BaseModel):
    title: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    status: Optional[EventStatus] = None

class EventResponse(BaseModel):
    id: int
    owner_id: int
    title: str
    start_time: datetime
    end_time: datetime
    status: EventStatus
    owner: UserResponse
    
    class Config:
        from_attributes = True

# Swap Request Schemas
class SwapRequestCreate(BaseModel):
    my_slot_id: int
    their_slot_id: int

class SwapResponseAction(BaseModel):
    accept: bool

class SwapRequestResponse(BaseModel):
    id: int
    requester_id: int
    responder_id: int
    my_slot_id: int
    their_slot_id: int
    status: SwapStatus
    requester: UserResponse
    responder: UserResponse
    my_slot: EventResponse
    their_slot: EventResponse
    
    class Config:
        from_attributes = True
