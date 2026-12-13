import re
from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


class StudentRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=30)
    password: str = Field(..., min_length=6, max_length=100)
    university: str = Field(default="State Tech University", max_length=160)
    major: str = Field(default="Computer Science", max_length=140)
    graduation_year: str = Field(default="2027", max_length=10)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not re.match(r"^[+\d\s().-]{7,30}$", cleaned):
            raise ValueError("Please provide a valid phone number.")
        return cleaned


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserSummary(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    role: Literal["student", "admin"]
    is_active: bool
    created_at: datetime


class StudentProfileData(BaseModel):
    id: int
    user_id: int
    university: str
    major: str
    graduation_year: str
    gpa: str
    location: str
    bio: str
    skills: List[str]
    portfolio_url: str
    linkedin_url: str
    resume_original_name: str
    has_resume: bool


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserSummary
    student: Optional[StudentProfileData] = None


class StudentProfileUpdate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=7, max_length=30)
    university: str = Field(default="", max_length=160)
    major: str = Field(default="", max_length=140)
    graduation_year: str = Field(default="2027", max_length=10)
    gpa: str = Field(default="", max_length=20)
    location: str = Field(default="", max_length=120)
    bio: str = Field(default="", max_length=2000)
    skills: List[str] = Field(default_factory=list)
    portfolio_url: str = Field(default="", max_length=255)
    linkedin_url: str = Field(default="", max_length=255)


class JobCreateUpdate(BaseModel):
    title: str = Field(..., min_length=3, max_length=160)
    company: str = Field(..., min_length=2, max_length=140)
    location: str = Field(..., min_length=2, max_length=120)
    work_mode: Literal["Remote", "Hybrid", "On-Site"] = "Remote"
    job_type: Literal["Internship", "Part-Time", "Full-Time"] = "Internship"
    category: str = Field(..., min_length=2, max_length=80)
    salary: str = Field(default="Competitive", max_length=80)
    experience_level: str = Field(default="Student / Beginner", max_length=80)
    deadline: str = Field(default="2027-02-28", max_length=20)
    skills_required: List[str] = Field(default_factory=list)
    description: str = Field(..., min_length=10, max_length=5000)
    responsibilities: List[str] = Field(default_factory=list)
    requirements: List[str] = Field(default_factory=list)
    is_active: bool = True


class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    work_mode: str
    job_type: str
    category: str
    salary: str
    experience_level: str
    deadline: str
    skills_required: List[str]
    description: str
    responsibilities: List[str]
    requirements: List[str]
    is_active: bool
    created_at: datetime
    applications_count: int = 0


class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    student_id: int
    job_title: str
    company: str
    location: str
    job_type: str
    student_name: str
    student_email: str
    student_phone: Optional[str] = None
    university: str
    major: str
    cover_letter: str
    resume_original_name: str
    status: Literal["Pending", "Accepted", "Rejected"]
    applied_at: datetime


class ApplicationStatusUpdate(BaseModel):
    status: Literal["Pending", "Accepted", "Rejected"]


class StudentStatusUpdate(BaseModel):
    is_active: bool


class AdminStudentView(BaseModel):
    id: int
    user_id: int
    name: str
    email: str
    phone: Optional[str] = None
    university: str
    major: str
    graduation_year: str
    gpa: str
    skills: List[str]
    resume_original_name: str
    is_active: bool
    applications_count: int
    created_at: datetime


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=150)
    message: str = Field(..., min_length=10, max_length=2000)
