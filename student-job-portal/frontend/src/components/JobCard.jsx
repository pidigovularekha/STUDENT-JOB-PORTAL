import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2 } from 'lucide-react';
import './JobCard.css';

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function JobCard({ job, hasApplied = false }) {
  const initials = job.company
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const color = COLORS[job.id % COLORS.length];

  const typeBadgeClass =
    job.job_type === 'Internship'
      ? 'badge-primary'
      : job.job_type === 'Part-Time'
      ? 'badge-info'
      : 'badge-success';

  return (
    <article className="card card-hover job-card">
      <div>
        <div className="job-card-company-row">
          <div className="company-badge" style={{ backgroundColor: color }}>
            {initials || 'CH'}
          </div>
          <div>
            <Link to={`/jobs/${job.id}`} className="job-card-title">
              {job.title}
            </Link>
            <div className="job-card-company">{job.company}</div>
          </div>
        </div>

        <div className="job-meta-row" style={{ marginTop: '0.9rem' }}>
          <span className={`badge ${typeBadgeClass}`}>{job.job_type}</span>
          <span className="badge badge-neutral">{job.work_mode}</span>
          <span className="badge badge-neutral">{job.category}</span>
        </div>

        <div className="job-meta-row" style={{ marginTop: '0.6rem' }}>
          <span className="job-meta-item">
            <MapPin size={14} />
            {job.location}
          </span>
          <span className="job-meta-item">
            <Clock size={14} />
            Due {job.deadline}
          </span>
        </div>

        {job.skills_required?.length > 0 && (
          <div className="job-skills" style={{ marginTop: '0.85rem' }}>
            {job.skills_required.slice(0, 4).map((skill) => (
              <span key={skill} className="skill-chip">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="job-card-footer">
        <span className="job-salary">{job.salary || 'Competitive'}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {hasApplied && (
            <span className="badge badge-success">
              <CheckCircle2 size={13} />
              Applied
            </span>
          )}
          <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
