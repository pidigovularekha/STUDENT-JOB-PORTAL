from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from auth import get_current_student, get_current_user
from database import get_db
from models import Student, User
from schemas import StudentProfileData, StudentProfileUpdate
from utils import UPLOAD_DIR, save_uploaded_resume, serialize_student, serialize_user

router = APIRouter(prefix="/api/student", tags=["Student Profile"])


@router.get("/profile")
def get_student_profile(
    student: Student = Depends(get_current_student),
    current_user: User = Depends(get_current_user),
):
    return {
        "user": serialize_user(current_user),
        "student": serialize_student(student),
    }


@router.put("/profile")
def update_student_profile(
    payload: StudentProfileUpdate,
    student: Student = Depends(get_current_student),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.name = payload.name.strip()
    current_user.phone = payload.phone.strip()

    student.university = payload.university.strip()
    student.major = payload.major.strip()
    student.graduation_year = payload.graduation_year.strip()
    student.gpa = payload.gpa.strip()
    student.location = payload.location.strip()
    student.bio = payload.bio.strip()
    student.skills = ",".join([s.strip() for s in payload.skills if s.strip()])
    student.portfolio_url = payload.portfolio_url.strip()
    student.linkedin_url = payload.linkedin_url.strip()

    db.commit()
    db.refresh(current_user)
    db.refresh(student)

    return {
        "message": "Profile updated successfully.",
        "user": serialize_user(current_user),
        "student": serialize_student(student),
    }


@router.post("/resume", response_model=StudentProfileData)
async def upload_student_resume(
    file: UploadFile = File(...),
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    stored_name, original_name = await save_uploaded_resume(file)
    student.resume_path = stored_name
    student.resume_original_name = original_name
    db.commit()
    db.refresh(student)
    return serialize_student(student)


@router.get("/resume/download")
def download_own_resume(student: Student = Depends(get_current_student)):
    if not student.resume_path:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume uploaded yet.",
        )

    file_path = (UPLOAD_DIR / student.resume_path).resolve()
    if file_path.parent != UPLOAD_DIR.resolve() or not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file not found on server.",
        )

    return FileResponse(
        path=file_path,
        filename=student.resume_original_name or "resume.pdf",
        media_type="application/octet-stream",
    )
