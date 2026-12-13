import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  CheckCircle2,
  Clock,
  Briefcase,
  ArrowRight,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { applicationsAPI, jobsAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';
import './Dashboard.css';

const STATUS_BADGE = {
  Pending: 'badge-warning',
  Accepted: 'badge-success',
  Rejected: 'badge-danger',
};

export default function StudentDashboard() {
  const { user, student, notify } = useAuth();
  const [applications, setApplications] = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [appsRes, jobsRes] = await Promise.all([
          applicationsAPI.myApplications(),
          jobsAPI.list(),
        ]);
        if (active) {
          setApplications(appsRes.data);
          setAvailableJobs(jobsRes.data);
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const handleWithdraw = async (appId) => {
    try {
      await applicationsAPI.withdraw(appId);
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      notify('Application withdrawn.');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not withdraw application.'), 'error');
    }
  };

  const pendingCount = applications.filter((a) => a.status === 'Pending').length;
  const acceptedCount = applications.filter((a) => a.status === 'Accepted').length;
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;

  const appliedJobIds = new Set(applications.map((a) => a.job_id));
  const openRecommendations = availableJobs
    .filter((j) => !appliedJobIds.has(j.id))
    .slice(0, 3);

  return (
    <div>
      <div className="page-header">
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1>Welcome back, {user?.name?.split(' ')[0]}</h1>
            <p>
              {student?.major || 'Student'} &bull; {student?.university || 'University'} (Class of{' '}
              {student?.graduation_year || '2027'})
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/profile" className="btn btn-secondary">
              <UserCheck size={16} />
              Update Profile
            </Link>
            <Link to="/jobs" className="btn btn-primary">
              Browse Jobs <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      <div className="container dashboard-wrap">
        {error && <div className="form-error">{error}</div>}

        <div className="stats-grid">
          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Send size={22} />
            </div>
            <div>
              <div className="stat-value">{applications.length}</div>
              <div className="stat-label">Total Applications</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <Clock size={22} />
            </div>
            <div>
              <div className="stat-value">{pendingCount}</div>
              <div className="stat-label">Pending Review</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div className="stat-value">{acceptedCount}</div>
              <div className="stat-label">Accepted</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
              <XCircle size={22} />
            </div>
            <div>
              <div className="stat-value">{rejectedCount}</div>
              <div className="stat-label">Rejected</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <span>Loading your applications...</span>
          </div>
        ) : (
          <div className="dashboard-split">
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <h2>My Job Applications</h2>
                <Link to="/jobs" className="btn btn-ghost btn-sm">
                  Explore More Jobs
                </Link>
              </div>

              {applications.length === 0 ? (
                <div className="empty-state">
                  <Briefcase size={34} color="var(--text-muted)" />
                  <h3>No applications yet</h3>
                  <p>Browse available internships and jobs to submit your first application.</p>
                  <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                    View Available Jobs
                  </Link>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Job Title &amp; Company</th>
                        <th>Resume Used</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <Link
                              to={`/jobs/${app.job_id}`}
                              style={{ fontWeight: 700, color: 'var(--primary)' }}
                            >
                              {app.job_title}
                            </Link>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                              {app.company} &bull; {app.location}
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-neutral">{app.resume_original_name}</span>
                          </td>
                          <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                          <td>
                            <span className={`badge ${STATUS_BADGE[app.status] || 'badge-neutral'}`}>
                              {app.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleWithdraw(app.id)}
                            >
                              <Trash2 size={14} />
                              Withdraw
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card">
                <h3 style={{ marginBottom: '0.65rem' }}>Resume &amp; Profile</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                  Current Resume:{' '}
                  <strong>
                    {student?.has_resume ? student.resume_original_name : 'No resume uploaded'}
                  </strong>
                </p>
                <Link to="/profile" className="btn btn-secondary" style={{ width: '100%' }}>
                  Manage Profile &amp; Resume
                </Link>
              </div>

              <div className="card">
                <h3 style={{ marginBottom: '0.85rem' }}>Open Roles to Explore</h3>
                {openRecommendations.length === 0 ? (
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    You have applied to all currently open roles!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {openRecommendations.map((job) => (
                      <div
                        key={job.id}
                        style={{
                          padding: '0.85rem',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <Link
                          to={`/jobs/${job.id}`}
                          style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}
                        >
                          {job.title}
                        </Link>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0.5rem' }}>
                          {job.company} &bull; {job.location}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="badge badge-primary">{job.job_type}</span>
                          <Link
                            to={`/jobs/${job.id}`}
                            style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--primary)' }}
                          >
                            Apply &rarr;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
