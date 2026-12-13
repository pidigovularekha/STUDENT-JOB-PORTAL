from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session, joinedload
from auth import get_current_student
from database import get_db
from models import Application, Job, Student
from schemas import ApplicationResponse
from utils import save_uploaded_resume, serialize_application

router = APIRouter(prefix="/api/applications", tags=["Applications"])


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def apply_for_job(
    job_id: int = Form(...),
    cover_letter: str = Form(...),
    resume: Optional[UploadFile] = File(default=None),
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job opportunity not found.",
        )

    if not job.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This job posting is currently closed for applications.",
        )

    cleaned_letter = cover_letter.strip()
    if len(cleaned_letter) < 20:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cover letter must be at least 20 characters long.",
        )

    duplicate = (
        db.query(Application)
        .filter(Application.job_id == job_id, Application.student_id == student.id)
        .first()
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already applied for this job.",
        )

    if resume and resume.filename:
        stored_name, original_name = await save_uploaded_resume(resume)
        # Also save as student's latest profile resume if they didn't have one
        if not student.resume_path:
            student.resume_path = stored_name
            student.resume_original_name = original_name
    elif student.resume_path:
        stored_name = student.resume_path
        original_name = student.resume_original_name or "Student_Resume.pdf"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a resume (PDF, DOC, or DOCX) to apply.",
        )

    new_application = Application(
        job_id=job.id,
        student_id=student.id,
        cover_letter=cleaned_letter,
        resume_path=stored_name,
        resume_original_name=original_name,
        status="Pending",
    )
    db.add(new_application)
    db.commit()

    created = (
        db.query(Application)
        .options(
            joinedload(Application.job),
            joinedload(Application.student).joinedload(Student.user),
        )
        .filter(Application.id == new_application.id)
        .first()
    )
    return serialize_application(created)


@router.get("/me", response_model=List[ApplicationResponse])
def get_my_applications(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    apps = (
        db.query(Application)
        .options(
            joinedload(Application.job),
            joinedload(Application.student).joinedload(Student.user),
        )
        .filter(Application.student_id == student.id)
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [serialize_application(app) for app in apps]


@router.delete("/{application_id}")
def withdraw_application(
    application_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    app = (
        db.query(Application)
        .filter(Application.id == application_id, Application.student_id == student.id)
        .first()
    )
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found.",
        )

    db.delete(app)
    db.commit()
    return {"message": "Application withdrawn successfully."}
