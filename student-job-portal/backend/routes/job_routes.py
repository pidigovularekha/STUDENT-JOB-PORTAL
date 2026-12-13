from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, text
from sqlalchemy.orm import Session
from auth import get_current_admin
from database import get_db
from models import Admin, Application, Job
from schemas import JobCreateUpdate, JobResponse
from utils import serialize_job

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


@router.get("", response_model=List[JobResponse])
def list_jobs(
    q: Optional[str] = Query(default=None, description="Search by title, company, or skills"),
    location: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    job_type: Optional[str] = Query(default=None),
    work_mode: Optional[str] = Query(default=None),
    include_inactive: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = db.query(Job)

    if not include_inactive:
        query = query.filter(Job.is_active.is_(True))

    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Job.title.ilike(pattern),
                Job.company.ilike(pattern),
                Job.skills_required.ilike(pattern),
            )
        )

    if location and location.strip() and location.strip().lower() != "all":
        query = query.filter(Job.location.ilike(f"%{location.strip()}%"))

    if category and category.strip() and category.strip().lower() != "all":
        query = query.filter(Job.category.ilike(category.strip()))

    if job_type and job_type.strip() and job_type.strip().lower() != "all":
        query = query.filter(Job.job_type.ilike(job_type.strip()))

    if work_mode and work_mode.strip() and work_mode.strip().lower() != "all":
        query = query.filter(Job.work_mode.ilike(work_mode.strip()))

    jobs = query.order_by(Job.created_at.desc()).all()

    app_counts = dict(
        db.query(Application.job_id, func.count(Application.id))
        .group_by(Application.job_id)
        .all()
    )

    return [serialize_job(job, app_counts.get(job.id, 0)) for job in jobs]


@router.get("/stats/summary")
def get_public_portal_stats(db: Session = Depends(get_db)):
    """Return public portal statistics using parameterized SQL queries."""
    row = db.execute(
        text(
            """
            SELECT
                (SELECT COUNT(*) FROM jobs WHERE is_active = 1) AS active_jobs,
                (SELECT COUNT(*) FROM students) AS total_students,
                (SELECT COUNT(*) FROM applications) AS total_applications
            """
        )
    ).mappings().first()

    return {
        "active_jobs": row["active_jobs"] if row else 0,
        "total_students": row["total_students"] if row else 0,
        "total_applications": row["total_applications"] if row else 0,
    }


@router.get("/{job_id}", response_model=JobResponse)
def get_job_details(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job listing not found.",
        )

    count = db.query(func.count(Application.id)).filter(Application.job_id == job.id).scalar() or 0
    return serialize_job(job, count)


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobCreateUpdate,
    admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    new_job = Job(
        title=payload.title.strip(),
        company=payload.company.strip(),
        location=payload.location.strip(),
        work_mode=payload.work_mode,
        job_type=payload.job_type,
        category=payload.category.strip(),
        salary=payload.salary.strip(),
        experience_level=payload.experience_level.strip(),
        deadline=payload.deadline.strip(),
        skills_required=",".join([s.strip() for s in payload.skills_required if s.strip()]),
        description=payload.description.strip(),
        responsibilities="\n".join([r.strip() for r in payload.responsibilities if r.strip()]),
        requirements="\n".join([r.strip() for r in payload.requirements if r.strip()]),
        is_active=payload.is_active,
        created_by_admin_id=admin.id,
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return serialize_job(new_job, 0)


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    payload: JobCreateUpdate,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job listing not found.",
        )

    job.title = payload.title.strip()
    job.company = payload.company.strip()
    job.location = payload.location.strip()
    job.work_mode = payload.work_mode
    job.job_type = payload.job_type
    job.category = payload.category.strip()
    job.salary = payload.salary.strip()
    job.experience_level = payload.experience_level.strip()
    job.deadline = payload.deadline.strip()
    job.skills_required = ",".join([s.strip() for s in payload.skills_required if s.strip()])
    job.description = payload.description.strip()
    job.responsibilities = "\n".join([r.strip() for r in payload.responsibilities if r.strip()])
    job.requirements = "\n".join([r.strip() for r in payload.requirements if r.strip()])
    job.is_active = payload.is_active

    db.commit()
    db.refresh(job)

    count = db.query(func.count(Application.id)).filter(Application.job_id == job.id).scalar() or 0
    return serialize_job(job, count)


@router.delete("/{job_id}")
def delete_job(
    job_id: int,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job listing not found.",
        )

    db.delete(job)
    db.commit()
    return {"message": "Job listing deleted successfully."}
