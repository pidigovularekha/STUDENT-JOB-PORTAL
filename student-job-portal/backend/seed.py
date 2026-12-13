from pathlib import Path
from sqlalchemy.orm import Session
from auth import hash_password
from models import Admin, Application, Job, Student, User


def seed_initial_data(db: Session, upload_dir: Path) -> None:
    """Seed initial demo admin, students, jobs, and applications if database is empty."""
    existing_admin = db.query(User).filter(User.role == "admin").first()
    if existing_admin:
        return

    upload_dir.mkdir(parents=True, exist_ok=True)
    sample_resume_1 = upload_dir / "sample_aarav_resume.pdf"
    sample_resume_2 = upload_dir / "sample_maya_resume.pdf"
    if not sample_resume_1.exists():
        sample_resume_1.write_bytes(
            b"%PDF-1.4\n% Sample Resume for Aarav Sharma\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF\n"
        )
    if not sample_resume_2.exists():
        sample_resume_2.write_bytes(
            b"%PDF-1.4\n% Sample Resume for Maya Patel\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF\n"
        )

    # Create Demo Admin
    admin_user = User(
        name="Campus Career Admin",
        email="admin@campushire.edu",
        phone="+1 (555) 100-2000",
        password_hash=hash_password("admin123"),
        role="admin",
        is_active=True,
    )
    db.add(admin_user)
    db.flush()

    admin_profile = Admin(
        user_id=admin_user.id,
        department="University Career Center",
        title="Lead Placement Coordinator",
    )
    db.add(admin_profile)
    db.flush()

    # Create Demo Students
    student1_user = User(
        name="Aarav Sharma",
        email="student@campushire.edu",
        phone="+1 (555) 234-8910",
        password_hash=hash_password("password123"),
        role="student",
        is_active=True,
    )
    db.add(student1_user)
    db.flush()

    student1 = Student(
        user_id=student1_user.id,
        university="State Tech University",
        major="B.S. Computer Science",
        graduation_year="2027",
        gpa="3.8",
        location="Austin, TX",
        bio="Computer Science junior passionate about React, FastAPI, and building clean web applications.",
        skills="React,JavaScript,Python,FastAPI,SQL",
        portfolio_url="https://github.com/aarav-dev",
        linkedin_url="https://linkedin.com/in/aarav-sharma",
        resume_path="sample_aarav_resume.pdf",
        resume_original_name="Aarav_Sharma_Resume.pdf",
    )
    db.add(student1)

    student2_user = User(
        name="Maya Patel",
        email="maya.patel@campushire.edu",
        phone="+1 (555) 892-1450",
        password_hash=hash_password("password123"),
        role="student",
        is_active=True,
    )
    db.add(student2_user)
    db.flush()

    student2 = Student(
        user_id=student2_user.id,
        university="Metro Design Institute",
        major="B.F.A. Interaction Design",
        graduation_year="2026",
        gpa="3.9",
        location="New York, NY",
        bio="Design senior focused on responsive UI systems, accessibility, and user research.",
        skills="Figma,UI/UX,CSS3,Prototyping,HTML5",
        portfolio_url="https://dribbble.com/mayapatel",
        linkedin_url="https://linkedin.com/in/maya-patel",
        resume_path="sample_maya_resume.pdf",
        resume_original_name="Maya_Patel_Portfolio.pdf",
    )
    db.add(student2)
    db.flush()

    # Create Initial Jobs
    jobs_seed = [
        Job(
            title="Frontend Developer Intern",
            company="NovaSpark Labs",
            location="Remote",
            work_mode="Remote",
            job_type="Internship",
            category="Engineering",
            salary="$24/hr",
            experience_level="Student / Beginner",
            deadline="2027-01-25",
            skills_required="React,JavaScript,HTML5,CSS3",
            description="Join our frontend engineering squad to build modern React dashboards and responsive user interfaces for university learners.",
            responsibilities="Build reusable React components using modern CSS.\nCollaborate with UI designers and backend Python developers.\nWrite clean, accessible HTML5 markup.",
            requirements="Currently enrolled in CS or related program.\nHands-on experience with React and JavaScript.\nStrong attention to responsive layout details.",
            is_active=True,
            created_by_admin_id=admin_profile.id,
        ),
        Job(
            title="Python Backend Intern",
            company="CloudScale Systems",
            location="Seattle, WA",
            work_mode="Hybrid",
            job_type="Internship",
            category="Engineering",
            salary="$27/hr",
            experience_level="Entry Level",
            deadline="2027-02-05",
            skills_required="Python,FastAPI,SQLite,SQLAlchemy",
            description="Develop RESTful APIs with FastAPI and SQLAlchemy, write SQL queries, and maintain reliable backend services.",
            responsibilities="Design REST endpoints with Pydantic validation.\nOptimize SQLite and PostgreSQL queries.\nWrite unit and integration tests for API routes.",
            requirements="Familiarity with Python and REST API concepts.\nBasic knowledge of relational databases and SQL.",
            is_active=True,
            created_by_admin_id=admin_profile.id,
        ),
        Job(
            title="UI/UX Design Assistant",
            company="PixelCraft Studio",
            location="New York, NY",
            work_mode="Remote",
            job_type="Part-Time",
            category="Design",
            salary="$22/hr",
            experience_level="Student / Beginner",
            deadline="2027-01-30",
            skills_required="Figma,Wireframing,CSS3,Design Systems",
            description="Craft clean user flows, wireframes, and interactive Figma prototypes for ed-tech products while working 15 hours a week.",
            responsibilities="Create wireframes and high-fidelity mockups in Figma.\nConduct usability reviews with student testers.\nMaintain UI style guides.",
            requirements="Portfolio demonstrating UI/UX coursework or personal projects.\nProficiency in Figma.",
            is_active=True,
            created_by_admin_id=admin_profile.id,
        ),
        Job(
            title="Data Analytics Campus Fellow",
            company="MetricFlow AI",
            location="Austin, TX",
            work_mode="Hybrid",
            job_type="Internship",
            category="Data & AI",
            salary="$25/hr",
            experience_level="Entry Level",
            deadline="2027-02-12",
            skills_required="SQL,Python,Data Visualization,Excel",
            description="Analyze student engagement trends, write analytical SQL queries, and build executive reporting dashboards.",
            responsibilities="Write structured SQL queries to aggregate platform KPIs.\nClean datasets using Python pandas.\nPresent weekly insight briefs.",
            requirements="Strong SQL fundamentals and basic Python.\nAnalytical problem-solving skills.",
            is_active=True,
            created_by_admin_id=admin_profile.id,
        ),
        Job(
            title="Campus IT Support Associate",
            company="University Tech Services",
            location="On-Campus",
            work_mode="On-Site",
            job_type="Part-Time",
            category="IT & Support",
            salary="$18/hr",
            experience_level="No Experience Needed",
            deadline="2027-02-20",
            skills_required="Troubleshooting,Customer Support,Windows,macOS",
            description="Flexible on-campus part-time role assisting students and faculty with classroom technology, Wi-Fi, and lab workstations.",
            responsibilities="Assist walk-in students at the campus tech desk.\nResolve software and network tickets.\nMaintain lab hardware.",
            requirements="Enrolled student in good standing.\nClear communication and helpful attitude.",
            is_active=True,
            created_by_admin_id=admin_profile.id,
        ),
        Job(
            title="Junior Full-Stack Engineer (New Grad)",
            company="BrightPath EdTech",
            location="Chicago, IL",
            work_mode="Remote",
            job_type="Full-Time",
            category="Engineering",
            salary="$82,000/yr",
            experience_level="New Grad",
            deadline="2027-03-01",
            skills_required="React,Python,FastAPI,SQL",
            description="Full-time entry-level software role building student learning tools with React on the frontend and Python FastAPI on the backend.",
            responsibilities="Ship end-to-end features across React and FastAPI.\nParticipate in code reviews and sprint planning.\nEnsure application security and data integrity.",
            requirements="Graduating senior or recent graduate in CS.\nExperience building full-stack web projects.",
            is_active=True,
            created_by_admin_id=admin_profile.id,
        ),
    ]
    db.add_all(jobs_seed)
    db.flush()

    # Create Sample Applications
    app1 = Application(
        job_id=jobs_seed[0].id,
        student_id=student1.id,
        cover_letter="I have built multiple React projects in my coursework and love crafting clean, responsive interfaces. Excited to join NovaSpark Labs!",
        resume_path="sample_aarav_resume.pdf",
        resume_original_name="Aarav_Sharma_Resume.pdf",
        status="Pending",
    )
    app2 = Application(
        job_id=jobs_seed[2].id,
        student_id=student2.id,
        cover_letter="As an Interaction Design senior with extensive Figma component library experience, I would love to contribute to PixelCraft Studio.",
        resume_path="sample_maya_resume.pdf",
        resume_original_name="Maya_Patel_Portfolio.pdf",
        status="Accepted",
    )
    db.add_all([app1, app2])
    db.commit()
