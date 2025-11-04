from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routes import auth_routes, event_routes, swap_routes

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SlotSwapper API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_routes.router)
app.include_router(event_routes.router)
app.include_router(swap_routes.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to SlotSwapper API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
