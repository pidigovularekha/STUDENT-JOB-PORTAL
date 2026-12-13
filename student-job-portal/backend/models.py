from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(180), unique=True, index=True, nullable=False)
    phone = Column(String(30), nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # 'student' or 'admin'
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    student = relationship(
        "Student",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    admin = relationship(
        "Admin",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    university = Column(String(160), default="", nullable=False)
    major = Column(String(140), default="", nullable=False)
    graduation_year = Column(String(10), default="2027", nullable=False)
    gpa = Column(String(20), default="", nullable=False)
    location = Column(String(120), default="", nullable=False)
    bio = Column(Text, default="", nullable=False)
    skills = Column(Text, default="", nullable=False)  # Comma-separated skills
    portfolio_url = Column(String(255), default="", nullable=False)
    linkedin_url = Column(String(255), default="", nullable=False)
    resume_path = Column(String(255), default="", nullable=False)
    resume_original_name = Column(String(255), default="", nullable=False)

    user = relationship("User", back_populates="student")
    applications = relationship(
        "Application",
        back_populates="student",
        cascade="all, delete-orphan",
    )


class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    department = Column(String(120), default="Career Services", nullable=False)
    title = Column(String(120), default="Portal Administrator", nullable=False)

    user = relationship("User", back_populates="admin")
    jobs = relationship("Job", back_populates="created_by_admin")


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(160), index=True, nullable=False)
    company = Column(String(140), index=True, nullable=False)
    location = Column(String(120), index=True, nullable=False)
    work_mode = Column(String(40), default="Remote", nullable=False)
    job_type = Column(String(40), index=True, default="Internship", nullable=False)
    category = Column(String(80), index=True, nullable=False)
    salary = Column(String(80), default="", nullable=False)
    experience_level = Column(String(80), default="Student / Beginner", nullable=False)
    deadline = Column(String(20), default="2027-02-28", nullable=False)
    skills_required = Column(Text, default="", nullable=False)
    description = Column(Text, nullable=False)
    responsibilities = Column(Text, default="", nullable=False)
    requirements = Column(Text, default="", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_by_admin_id = Column(
        Integer,
        ForeignKey("admins.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    created_by_admin = relationship("Admin", back_populates="jobs")
    applications = relationship(
        "Application",
        back_populates="job",
        cascade="all, delete-orphan",
    )


class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (
        UniqueConstraint("job_id", "student_id", name="uq_job_student_application"),
    )

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(
        Integer,
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
    )
    student_id = Column(
        Integer,
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
    )
    cover_letter = Column(Text, nullable=False)
    resume_path = Column(String(255), nullable=False)
    resume_original_name = Column(String(255), nullable=False)
    status = Column(String(30), default="Pending", nullable=False)  # Pending, Accepted, Rejected
    applied_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    job = relationship("Job", back_populates="applications")
    student = relationship("Student", back_populates="applications")
