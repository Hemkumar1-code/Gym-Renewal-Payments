
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import engine, Base
from app import models
from app.api.members import router as members_router
from app.api.payments import router as payments_router


app = FastAPI(title="Gym Renewal Assistant API")


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Create Database Tables
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)


# Register API Routers
app.include_router(members_router)
app.include_router(payments_router)


# Home Endpoint
@app.get("/")
def home():
    return {
        "message": "Gym Renewal Assistant API is running"
    }


# Database Health Check
@app.get("/health")
def health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected"
        }

    except Exception as error:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(error)
        }
