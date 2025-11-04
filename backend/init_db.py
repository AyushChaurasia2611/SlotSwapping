"""
Initialize the database tables
Run this script to create all tables in the database
"""
from database import Base, engine
from models import User, Event, SwapRequest

def init_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

if __name__ == "__main__":
    init_db()
