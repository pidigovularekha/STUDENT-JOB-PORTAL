from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy import func, text
from sqlalchemy.orm import Session, joinedload
from auth import get_current_admin
from database import get_db
from models import Admin, Application, Student, User
from schemas import (
    AdminStudentView,
    ApplicationResponse,
    ApplicationStatusUpdate,
    StudentStatusUpdate,
)
from utils import UPLOAD_DIR, serialize_application, split_csv

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
def get_admin_dashboard_summary(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Aggregate portal metrics via SQL query."""
    stats = db.execute(
        text(
            """
            SELECT
                (SELECT COUNT(*) FROM jobs) AS total_jobs,
                (SELECT COUNT(*) FROM jobs WHERE is_active = 1) AS active_jobs,
                (SELECT COUNT(*) FROM students) AS total_students,
                (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = 1) AS active_students,
                (SELECT COUNT(*) FROM applications) AS total_applications,
                (SELECT COUNT(*) FROM applications WHERE status = 'Pending') AS pending_applications,
                (SELECT COUNT(*) FROM applications WHERE status = 'Accepted') AS accepted_applications,
                (SELECT COUNT(*) FROM applications WHERE status = 'Rejected') AS rejected_applications
            """
        )
    ).mappings().first()

    return dict(stats) if stats else {}


@router.get("/students", response_model=List[AdminStudentView])
def list_students(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    students = (
        db.query(Student)
        .options(joinedload(Student.user))
        .join(User, Student.user_id == User.id)
        .order_by(User.created_at.desc())
        .all()
    )

    app_counts = dict(
        db.query(Application.student_id, func.count(Application.id))
        .group_by(Application.student_id)
        .all()
    )

    return [
        AdminStudentView(
            id=s.id,
            user_id=s.user_id,
            name=s.user.name,
            email=s.user.email,
            phone=s.user.phone,
            university=s.university,
            major=s.major,
            graduation_year=s.graduation_year,
            gpa=s.gpa,
            skills=split_csv(s.skills),
            resume_original_name=s.resume_original_name,
            is_active=s.user.is_active,
            applications_count=app_counts.get(s.id, 0),
            created_at=s.user.created_at,
        )
        for s in students
    ]


@router.patch("/students/{student_id}/status")
def update_student_status(
    student_id: int,
    payload: StudentStatusUpdate,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    student = (
        db.query(Student)
        .options(joinedload(Student.user))
        .filter(Student.id == student_id)
        .first()
    )
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    student.user.is_active = payload.is_active
    db.commit()
    return {
        "message": f"Student account {'activated' if payload.is_active else 'deactivated'}.",
        "is_active": student.user.is_active,
    }


@router.delete("/students/{student_id}")
def delete_student_account(
    student_id: int,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    student = (
        db.query(Student)
        .options(joinedload(Student.user))
        .filter(Student.id == student_id)
        .first()
    )
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    user = student.user
    db.delete(user)
    db.commit()
    return {"message": "Student account deleted successfully."}


@router.get("/applications", response_model=List[ApplicationResponse])
def list_all_applications(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    apps = (
        db.query(Application)
        .options(
            joinedload(Application.job),
            joinedload(Application.student).joinedload(Student.user),
        )
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [serialize_application(app) for app in apps]


@router.patch("/applications/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    payload: ApplicationStatusUpdate,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    app = (
        db.query(Application)
        .options(
            joinedload(Application.job),
            joinedload(Application.student).joinedload(Student.user),
        )
        .filter(Application.id == application_id)
        .first()
    )
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found.",
        )

    app.status = payload.status
    db.commit()
    db.refresh(app)
    return serialize_application(app)


@router.get("/applications/{application_id}/resume")
def download_applicant_resume(
    application_id: int,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found.",
        )

    file_path = (UPLOAD_DIR / app.resume_path).resolve()
    if file_path.parent != UPLOAD_DIR.resolve() or not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file not found on server.",
        )

    return FileResponse(
        path=file_path,
        filename=app.resume_original_name or "applicant_resume.pdf",
        media_type="application/octet-stream",
    )
