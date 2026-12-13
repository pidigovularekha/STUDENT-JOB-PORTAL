import os
from contextlib import asynccontextmanager
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import Base, SessionLocal, engine
from routes import (
    admin_routes,
    application_routes,
    auth_routes,
    job_routes,
    student_routes,
)
from schemas import ContactRequest
from seed import seed_initial_data

load_dotenv()

UPLOAD_DIR = Path(__file__).resolve().parent / os.getenv("UPLOAD_DIR", "uploads")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db, UPLOAD_DIR)
    finally:
        db.close()
    yield


app = FastAPI(
    title="CampusHire Student Job Portal API",
    description="REST API for the Student Job Portal built with FastAPI, SQLAlchemy, and SQLite.",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(student_routes.router)
app.include_router(job_routes.router)
app.include_router(application_routes.router)
app.include_router(admin_routes.router)


@app.get("/api/health", tags=["System"])
def health_check():
    return {"status": "ok", "service": "CampusHire Student Job Portal API"}


@app.post("/api/contact", tags=["System"])
def submit_contact_message(payload: ContactRequest):
    return {
        "message": f"Thank you, {payload.name.strip()}! Our career team has received your inquiry and will reply to {payload.email}.",
    }
