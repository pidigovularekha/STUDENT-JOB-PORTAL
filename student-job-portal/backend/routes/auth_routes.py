from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from database import get_db
from models import Student, User
from schemas import AuthResponse, LoginRequest, StudentRegisterRequest
from utils import serialize_student, serialize_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/student/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_student(payload: StudentRegisterRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address is already registered.",
        )

    new_user = User(
        name=payload.name.strip(),
        email=normalized_email,
        phone=payload.phone.strip(),
        password_hash=hash_password(payload.password),
        role="student",
        is_active=True,
    )
    db.add(new_user)
    db.flush()

    new_student = Student(
        user_id=new_user.id,
        university=payload.university.strip() or "State Tech University",
        major=payload.major.strip() or "Computer Science",
        graduation_year=payload.graduation_year.strip() or "2027",
    )
    db.add(new_student)
    db.commit()
    db.refresh(new_user)
    db.refresh(new_student)

    token = create_access_token(user_id=new_user.id, role=new_user.role)
    return AuthResponse(
        access_token=token,
        user=serialize_user(new_user),
        student=serialize_student(new_student),
    )


@router.post("/student/login", response_model=AuthResponse)
def login_student(payload: LoginRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if not user or user.role != "student" or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid student email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your student account has been deactivated by an administrator.",
        )

    student = db.query(Student).filter(Student.user_id == user.id).first()
    token = create_access_token(user_id=user.id, role=user.role)
    return AuthResponse(
        access_token=token,
        user=serialize_user(user),
        student=serialize_student(student) if student else None,
    )


@router.post("/admin/login", response_model=AuthResponse)
def login_admin(payload: LoginRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if not user or user.role != "admin" or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator account is inactive.",
        )

    token = create_access_token(user_id=user.id, role=user.role)
    return AuthResponse(
        access_token=token,
        user=serialize_user(user),
        student=None,
    )


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    student = None
    if current_user.role == "student":
        student_row = db.query(Student).filter(Student.user_id == current_user.id).first()
        if student_row:
            student = serialize_student(student_row)
    return {
        "user": serialize_user(current_user),
        "student": student,
    }
