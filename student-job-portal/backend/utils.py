import os
import re
import uuid
from pathlib import Path
from typing import List
from dotenv import load_dotenv
from fastapi import HTTPException, UploadFile, status
from models import Application, Job, Student, User
from schemas import (
    ApplicationResponse,
    JobResponse,
    StudentProfileData,
    UserSummary,
)

load_dotenv()

UPLOAD_DIR = Path(__file__).resolve().parent / os.getenv("UPLOAD_DIR", "uploads")
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "5"))
ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx"}


def split_csv(value: str) -> List[str]:
    if not value:
        return []
    return [item.strip() for item in value.split(",") if item.strip()]


def split_lines(value: str) -> List[str]:
    if not value:
        return []
    return [line.strip() for line in value.splitlines() if line.strip()]


def serialize_user(user: User) -> UserSummary:
    return UserSummary(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        role=user.role,
        is_active=user.is_active,
        created_at=user.created_at,
    )


def serialize_student(student: Student) -> StudentProfileData:
    return StudentProfileData(
        id=student.id,
        user_id=student.user_id,
        university=student.university,
        major=student.major,
        graduation_year=student.graduation_year,
        gpa=student.gpa,
        location=student.location,
        bio=student.bio,
        skills=split_csv(student.skills),
        portfolio_url=student.portfolio_url,
        linkedin_url=student.linkedin_url,
        resume_original_name=student.resume_original_name,
        has_resume=bool(student.resume_path),
    )


def serialize_job(job: Job, applications_count: int = 0) -> JobResponse:
    return JobResponse(
        id=job.id,
        title=job.title,
        company=job.company,
        location=job.location,
        work_mode=job.work_mode,
        job_type=job.job_type,
        category=job.category,
        salary=job.salary,
        experience_level=job.experience_level,
        deadline=job.deadline,
        skills_required=split_csv(job.skills_required),
        description=job.description,
        responsibilities=split_lines(job.responsibilities),
        requirements=split_lines(job.requirements),
        is_active=job.is_active,
        created_at=job.created_at,
        applications_count=applications_count,
    )


def serialize_application(app: Application) -> ApplicationResponse:
    return ApplicationResponse(
        id=app.id,
        job_id=app.job_id,
        student_id=app.student_id,
        job_title=app.job.title,
        company=app.job.company,
        location=app.job.location,
        job_type=app.job.job_type,
        student_name=app.student.user.name,
        student_email=app.student.user.email,
        student_phone=app.student.user.phone,
        university=app.student.university,
        major=app.student.major,
        cover_letter=app.cover_letter,
        resume_original_name=app.resume_original_name,
        status=app.status,
        applied_at=app.applied_at,
    )


async def save_uploaded_resume(file: UploadFile) -> tuple[str, str]:
    """Validate and save an uploaded resume with a safe UUID filename."""
    original_name = Path(file.filename or "resume.pdf").name
    safe_original = re.sub(r"[^A-Za-z0-9._-]", "_", original_name)
    ext = Path(safe_original).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF, DOC, and DOCX files are allowed.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded resume file is empty.",
        )

    max_bytes = MAX_UPLOAD_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Resume file exceeds the {MAX_UPLOAD_MB}MB size limit.",
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    stored_filename = f"{uuid.uuid4().hex}{ext}"
    dest = (UPLOAD_DIR / stored_filename).resolve()

    if dest.parent != UPLOAD_DIR.resolve():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid upload path.",
        )

    dest.write_bytes(content)
    return stored_filename, safe_original
