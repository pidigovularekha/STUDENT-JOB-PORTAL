# CampusHire — Student Job Portal

A complete full-stack **Student Job Portal** built with **React.js + CSS3 + HTML5** on the frontend, **Python FastAPI** on the backend, and **SQLite + SQLAlchemy ORM + SQL queries** for persistent storage.

## Project Structure

```text
student-job-portal/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── .env
├── backend/
│   ├── routes/
│   │   ├── admin_routes.py
│   │   ├── application_routes.py
│   │   ├── auth_routes.py
│   │   ├── job_routes.py
│   │   └── student_routes.py
│   ├── uploads/
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── seed.py
│   ├── utils.py
│   ├── requirements.txt
│   └── .env
└── README.md
```

## Database Schema (SQLite + SQLAlchemy ORM)

- `users`: Primary user credentials (`id`, `name`, `email`, `phone`, `password_hash` via bcrypt, `role`, `is_active`, `created_at`).
- `students`: Student profile (`id`, `user_id` FK -> `users.id`, `university`, `major`, `graduation_year`, `gpa`, `location`, `bio`, `skills`, `portfolio_url`, `linkedin_url`, `resume_path`, `resume_original_name`).
- `admins`: Admin profile (`id`, `user_id` FK -> `users.id`, `department`, `title`).
- `jobs`: Job postings (`id`, `title`, `company`, `location`, `work_mode`, `job_type`, `category`, `salary`, `experience_level`, `deadline`, `skills_required`, `description`, `responsibilities`, `requirements`, `is_active`, `created_by_admin_id` FK -> `admins.id`).
- `applications`: Student applications (`id`, `job_id` FK -> `jobs.id`, `student_id` FK -> `students.id`, `cover_letter`, `resume_path`, `resume_original_name`, `status`, `applied_at`) with a unique constraint on `(job_id, student_id)` preventing duplicate applications.

## Demo Accounts (Seeded Automatically)

- **Student**: `student@campushire.edu` / `password123`
- **Admin**: `admin@campushire.edu` / `admin123`

## How to Run the Project

### 1. Install Python Dependencies & Start FastAPI Backend

```powershell
cd student-job-portal\backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend API will run at `http://127.0.0.1:8000` (Swagger Docs: `http://127.0.0.1:8000/docs`).

### 2. Install React Dependencies & Start React Frontend

Open a second terminal:

```powershell
cd student-job-portal\frontend
npm install
npm run dev
```

### 3. Access the Application

Open your browser and go to:

```text
http://localhost:5173
```
