from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from .database import engine, Base
from .routers import email, history, settings

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Smart Email Assistant API",
    description="Backend service for AI Smart Email Assistant using FastAPI, SQLite, and Ollama",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(email.router)
app.include_router(history.router)
app.include_router(settings.router)

@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Smart Email Assistant Backend",
        "database": "connected",
        "api_documentation": "/docs"
    }
