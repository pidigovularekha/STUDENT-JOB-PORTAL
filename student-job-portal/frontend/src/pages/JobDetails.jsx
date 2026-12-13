import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Briefcase,
  CheckCircle2,
  Send,
  Building2,
} from 'lucide-react';
import { applicationsAPI, jobsAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';
import ApplyModal from '../components/ApplyModal';
import './Jobs.css';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, notify } = useAuth();

  const [job, setJob] = useState(null);
  const [existingApp, setExistingApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDetails() {
      setLoading(true);
      setError('');
      try {
        const res = await jobsAPI.getById(id);
        if (active) setJob(res.data);

        if (user?.role === 'student') {
          const appsRes = await applicationsAPI.myApplications();
          const match = appsRes.data.find((a) => String(a.job_id) === String(id));
          if (active) setExistingApp(match || null);
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Job not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetails();
    return () => {
      active = false;
    };
  }, [id, user]);

  const handleApplyClick = () => {
    if (!user) {
      notify('Please log in as a student to apply.', 'error');
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }
    if (user.role !== 'student') {
      notify('Administrators cannot apply to student jobs.', 'error');
      return;
    }
    setShowApplyModal(true);
  };

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <span>Loading job details...</span>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h2>Job Not Found</h2>
          <p>{error || 'This job listing is unavailable or was deleted.'}</p>
          <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Job Listings
          </Link>
        </div>
      </div>
    );
  }

  const initials = job.company
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div>
      <div className="page-header" style={{ padding: '1.5rem 0' }}>
        <div className="container">
          <Link
            to="/jobs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--primary)',
            }}
          >
            <ArrowLeft size={16} />
            Back to All Jobs
          </Link>
        </div>
      </div>

      <div className="container job-details-grid">
        {/* Main Job Description */}
        <div className="card">
          <div className="job-detail-header-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                className="company-badge"
                style={{ width: 58, height: 58, fontSize: '1.15rem', backgroundColor: '#4f46e5' }}
              >
                {initials || 'CH'}
              </div>
              <div>
                <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>{job.title}</h1>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    flexWrap: 'wrap',
                    color: 'var(--text-secondary)',
                    fontSize: '0.94rem',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                    <Building2 size={15} /> {job.company}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={15} /> {job.location}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={15} /> Deadline: {job.deadline}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{job.job_type}</span>
              <span className="badge badge-info">{job.work_mode}</span>
              <span className={`badge ${job.is_active ? 'badge-success' : 'badge-danger'}`}>
                {job.is_active ? 'Open' : 'Closed'}
              </span>
            </div>
          </div>

          <div className="job-detail-section">
            <h3>Job Description</h3>
            <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
              {job.description}
            </p>
          </div>

          {job.responsibilities?.length > 0 && (
            <div className="job-detail-section">
              <h3>Responsibilities</h3>
              <ul className="detail-list">
                {job.responsibilities.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={17} color="var(--primary)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements?.length > 0 && (
            <div className="job-detail-section">
              <h3>Requirements</h3>
              <ul className="detail-list">
                {job.requirements.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={17} color="var(--success)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.skills_required?.length > 0 && (
            <div className="job-detail-section">
              <h3>Required Skills</h3>
              <div className="job-skills">
                {job.skills_required.map((skill) => (
                  <span key={skill} className="skill-chip" style={{ fontSize: '0.84rem', padding: '0.35rem 0.75rem' }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary & Apply Card */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Job Summary</h3>
            <div className="summary-row">
              <span>Compensation</span>
              <strong>{job.salary || 'Competitive'}</strong>
            </div>
            <div className="summary-row">
              <span>Category</span>
              <strong>{job.category}</strong>
            </div>
            <div className="summary-row">
              <span>Job Type</span>
              <strong>{job.job_type}</strong>
            </div>
            <div className="summary-row">
              <span>Work Mode</span>
              <strong>{job.work_mode}</strong>
            </div>
            <div className="summary-row">
              <span>Experience Level</span>
              <strong>{job.experience_level}</strong>
            </div>
            <div className="summary-row">
              <span>Applicants</span>
              <strong>{job.applications_count}</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '1.35rem' }}>
              {existingApp ? (
                <div
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--success-bg)',
                    color: 'var(--success-text)',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <CheckCircle2 size={18} />
                  Application Submitted ({existingApp.status})
                </div>
              ) : job.is_active ? (
                <button type="button" className="btn btn-primary btn-lg" onClick={handleApplyClick}>
                  <Send size={17} />
                  Apply for This Job
                </button>
              ) : (
                <button type="button" className="btn btn-secondary btn-lg" disabled>
                  <Briefcase size={17} />
                  Applications Closed
                </button>
              )}
            </div>
          </div>

          <div className="card" style={{ backgroundColor: 'var(--bg-accent-soft)', borderColor: '#c7d2fe' }}>
            <h4 style={{ marginBottom: '0.4rem' }}>Resume Tip</h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              You can upload your PDF/DOCX resume directly inside the application form or save it
              once on your{' '}
              <Link to="/profile" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                Student Profile
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>

      {showApplyModal && (
        <ApplyModal
          job={job}
          onClose={() => setShowApplyModal(false)}
          onSuccess={(newApp) => {
            setExistingApp(newApp);
            setJob((prev) =>
              prev ? { ...prev, applications_count: prev.applications_count + 1 } : prev
            );
          }}
        />
      )}
    </div>
  );
}
