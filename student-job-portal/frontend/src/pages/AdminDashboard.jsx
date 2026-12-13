import React, { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Users,
  FileCheck2,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Download,
  Clock,
} from 'lucide-react';
import { adminAPI, jobsAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';
import './Dashboard.css';

const EMPTY_JOB_FORM = {
  title: '',
  company: '',
  location: '',
  work_mode: 'Remote',
  job_type: 'Internship',
  category: 'Engineering',
  salary: '',
  experience_level: 'Student / Beginner',
  deadline: '2027-02-28',
  skillsText: '',
  description: '',
  responsibilitiesText: '',
  requirementsText: '',
  is_active: true,
};

export default function AdminDashboard() {
  const { notify } = useAuth();

  const [activeTab, setActiveTab] = useState('jobs');
  const [stats, setStats] = useState({
    total_jobs: 0,
    active_jobs: 0,
    total_students: 0,
    active_students: 0,
    total_applications: 0,
    pending_applications: 0,
  });
  const [jobs, setJobs] = useState([]);
  const [students, setStudents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [savingJob, setSavingJob] = useState(false);
  const [formError, setFormError] = useState('');

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, jobsRes, studentsRes, appsRes] = await Promise.all([
        adminAPI.dashboard(),
        jobsAPI.list({ include_inactive: true }),
        adminAPI.listStudents(),
        adminAPI.listApplications(),
      ]);
      setStats(statsRes.data);
      setJobs(jobsRes.data);
      setStudents(studentsRes.data);
      setApplications(appsRes.data);
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to load admin dashboard.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setJobForm(EMPTY_JOB_FORM);
    setFormError('');
    setJobModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job.id);
    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      work_mode: job.work_mode,
      job_type: job.job_type,
      category: job.category,
      salary: job.salary,
      experience_level: job.experience_level,
      deadline: job.deadline,
      skillsText: (job.skills_required || []).join(', '),
      description: job.description,
      responsibilitiesText: (job.responsibilities || []).join('\n'),
      requirementsText: (job.requirements || []).join('\n'),
      is_active: job.is_active,
    });
    setFormError('');
    setJobModalOpen(true);
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSavingJob(true);

    const payload = {
      title: jobForm.title,
      company: jobForm.company,
      location: jobForm.location,
      work_mode: jobForm.work_mode,
      job_type: jobForm.job_type,
      category: jobForm.category,
      salary: jobForm.salary || 'Competitive',
      experience_level: jobForm.experience_level || 'Student / Beginner',
      deadline: jobForm.deadline || '2027-02-28',
      skills_required: jobForm.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: jobForm.description,
      responsibilities: jobForm.responsibilitiesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      requirements: jobForm.requirementsText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      is_active: jobForm.is_active,
    };

    try {
      if (editingJobId) {
        await jobsAPI.update(editingJobId, payload);
        notify('Job listing updated.');
      } else {
        await jobsAPI.create(payload);
        notify('New job opportunity published.');
      }
      setJobModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save job.'));
    } finally {
      setSavingJob(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await jobsAPI.remove(jobId);
      notify('Job posting deleted.');
      await loadAllAdminData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to delete job.'), 'error');
    }
  };

  const handleToggleStudentStatus = async (student) => {
    try {
      await adminAPI.toggleStudentStatus(student.id, !student.is_active);
      notify(`Student account ${!student.is_active ? 'activated' : 'deactivated'}.`);
      await loadAllAdminData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to update student status.'), 'error');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    try {
      await adminAPI.deleteStudent(studentId);
      notify('Student account removed.');
      await loadAllAdminData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to delete student.'), 'error');
    }
  };

  const handleApplicationStatusChange = async (appId, status) => {
    try {
      await adminAPI.updateApplicationStatus(appId, status);
      notify(`Application status set to ${status}.`);
      await loadAllAdminData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to update application status.'), 'error');
    }
  };

  const handleDownloadResume = async (app) => {
    try {
      const res = await adminAPI.downloadApplicantResume(app.id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', app.resume_original_name || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to download resume.'), 'error');
    }
  };

  const q = searchTerm.trim().toLowerCase();

  const filteredJobs = jobs.filter(
    (j) =>
      !q ||
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.category.toLowerCase().includes(q)
  );

  const filteredStudents = students.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.university.toLowerCase().includes(q)
  );

  const filteredApps = applications.filter(
    (a) =>
      !q ||
      a.student_name.toLowerCase().includes(q) ||
      a.job_title.toLowerCase().includes(q) ||
      a.company.toLowerCase().includes(q)
  );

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
            <h1>Admin Management Dashboard</h1>
            <p>Manage job opportunities, registered student accounts, and job applications.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} />
            Add New Job
          </button>
        </div>
      </div>

      <div className="container dashboard-wrap">
        <div className="stats-grid">
          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Briefcase size={22} />
            </div>
            <div>
              <div className="stat-value">
                {stats.active_jobs} / {stats.total_jobs}
              </div>
              <div className="stat-label">Active / Total Jobs</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--secondary-light)', color: 'var(--secondary)' }}>
              <Users size={22} />
            </div>
            <div>
              <div className="stat-value">
                {stats.active_students} / {stats.total_students}
              </div>
              <div className="stat-label">Active Students</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
              <FileCheck2 size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.total_applications}</div>
              <div className="stat-label">Total Applications</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <Clock size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.pending_applications}</div>
              <div className="stat-label">Pending Review</div>
            </div>
          </div>
        </div>

        <div className="tabs-bar">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'jobs' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('jobs');
              setSearchTerm('');
            }}
          >
            <Briefcase size={16} />
            Job Postings ({jobs.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('students');
              setSearchTerm('');
            }}
          >
            <Users size={16} />
            Registered Students ({students.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('applications');
              setSearchTerm('');
            }}
          >
            <FileCheck2 size={16} />
            Applications ({applications.length})
          </button>
        </div>

        <div className="admin-toolbar">
          <div className="jobs-search-bar" style={{ maxWidth: 420 }}>
            <Search size={17} color="var(--text-muted)" />
            <input
              type="text"
              placeholder={
                activeTab === 'jobs'
                  ? 'Search jobs...'
                  : activeTab === 'students'
                  ? 'Search students...'
                  : 'Search applications...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {activeTab === 'jobs' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
              <Plus size={15} /> Create Job Posting
            </button>
          )}
        </div>

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <span>Loading portal records...</span>
          </div>
        ) : (
          <>
            {activeTab === 'jobs' && (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job &amp; Company</th>
                      <th>Type &amp; Category</th>
                      <th>Location</th>
                      <th>Applicants</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.map((job) => (
                      <tr key={job.id}>
                        <td>
                          <strong>{job.title}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {job.company} &bull; {job.salary}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-primary" style={{ marginRight: 6 }}>
                            {job.job_type}
                          </span>
                          <span className="badge badge-neutral">{job.category}</span>
                        </td>
                        <td>{job.location}</td>
                        <td>
                          <strong>{job.applications_count}</strong>
                        </td>
                        <td>
                          <span
                            className={`badge ${job.is_active ? 'badge-success' : 'badge-danger'}`}
                          >
                            {job.is_active ? 'Active' : 'Closed'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditModal(job)}
                              title="Edit job"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteJob(job.id)}
                              title="Delete job"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'students' && (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>University &amp; Major</th>
                      <th>Phone</th>
                      <th>Applications</th>
                      <th>Status</th>
                      <th>Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.name}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {s.email}
                          </div>
                        </td>
                        <td>
                          <div>{s.university || '-'}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {s.major || '-'} (Class of {s.graduation_year})
                          </div>
                        </td>
                        <td>{s.phone || '-'}</td>
                        <td>
                          <strong>{s.applications_count}</strong>
                        </td>
                        <td>
                          <span className={`badge ${s.is_active ? 'badge-success' : 'badge-danger'}`}>
                            {s.is_active ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggleStudentStatus(s)}
                            >
                              {s.is_active ? 'Suspend' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteStudent(s.id)}
                              title="Delete student account"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Applied Position</th>
                      <th>Cover Note</th>
                      <th>Resume</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <strong>{app.student_name}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {app.student_email}
                          </div>
                        </td>
                        <td>
                          <strong>{app.job_title}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {app.company}
                          </div>
                        </td>
                        <td style={{ maxWidth: 260 }}>
                          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                            {app.cover_letter.length > 90
                              ? `${app.cover_letter.slice(0, 90)}...`
                              : app.cover_letter}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDownloadResume(app)}
                          >
                            <Download size={14} />
                            {app.resume_original_name}
                          </button>
                        </td>
                        <td>
                          <select
                            className="form-control"
                            style={{ width: 'auto', padding: '0.4rem 0.75rem', fontSize: '0.86rem' }}
                            value={app.status}
                            onChange={(e) => handleApplicationStatusChange(app.id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add / Edit Job Modal */}
      {jobModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 660 }}>
            <div className="modal-header">
              <h2>{editingJobId ? 'Edit Job Details' : 'Add New Job Opportunity'}</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setJobModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <form onSubmit={handleJobSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input
                    type="text"
                    className="form-control"
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Remote or Austin, TX"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="$25/hr or $80,000/yr"
                    value={jobForm.salary}
                    onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <select
                    className="form-control"
                    value={jobForm.job_type}
                    onChange={(e) => setJobForm({ ...jobForm, job_type: e.target.value })}
                  >
                    <option value="Internship">Internship</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Full-Time">Full-Time</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Work Mode</label>
                  <select
                    className="form-control"
                    value={jobForm.work_mode}
                    onChange={(e) => setJobForm({ ...jobForm, work_mode: e.target.value })}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-Site">On-Site</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Data & AI">Data &amp; AI</option>
                    <option value="IT & Support">IT &amp; Support</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Deadline</label>
                  <input
                    type="date"
                    className="form-control"
                    value={jobForm.deadline}
                    onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Required Skills (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="React, Python, SQL"
                    value={jobForm.skillsText}
                    onChange={(e) => setJobForm({ ...jobForm, skillsText: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-control"
                    value={jobForm.is_active ? 'active' : 'closed'}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, is_active: e.target.value === 'active' })
                    }
                  >
                    <option value="active">Active (Accepting Applications)</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Responsibilities (one per line)</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={jobForm.responsibilitiesText}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, responsibilitiesText: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Requirements (one per line)</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={jobForm.requirementsText}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, requirementsText: e.target.value })
                    }
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setJobModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingJob}>
                  {savingJob ? 'Saving...' : editingJobId ? 'Update Job' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
