import React, { useState } from 'react';
import { X, Send, Upload, FileText } from 'lucide-react';
import { applicationsAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';

export default function ApplyModal({ job, onClose, onSuccess }) {
  const { user, student, notify, refreshSession } = useAuth();
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (coverLetter.trim().length < 20) {
      setError('Please write a cover note of at least 20 characters.');
      return;
    }

    if (!resumeFile && !student?.has_resume) {
      setError('Please upload a resume file (PDF, DOC, or DOCX) to submit your application.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await applicationsAPI.apply({
        jobId: job.id,
        coverLetter: coverLetter.trim(),
        resumeFile,
      });
      notify('Application submitted successfully!');
      await refreshSession();
      onSuccess?.(res.data);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Apply for {job.title}</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {job.company} &bull; {job.location}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Student Name</label>
              <input type="text" className="form-control" value={user?.name || ''} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={user?.email || ''} disabled />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Resume (PDF, DOC, DOCX — Max 5MB)</label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem',
                border: '1px dashed var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-subtle)',
              }}
            >
              <FileText size={18} color="var(--primary)" />
              <span style={{ flex: 1, fontSize: '0.88rem', fontWeight: 500 }}>
                {resumeFile
                  ? `Selected: ${resumeFile.name}`
                  : student?.has_resume
                  ? `Using profile resume: ${student.resume_original_name}`
                  : 'No resume uploaded yet — please choose a file'}
              </span>
              <label className="btn btn-secondary btn-sm" style={{ margin: 0 }}>
                <Upload size={14} />
                {resumeFile || student?.has_resume ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setResumeFile(file);
                      setError('');
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cover-letter-input">
              Cover Letter / Why You Fit This Role
            </label>
            <textarea
              id="cover-letter-input"
              className="form-control"
              rows={5}
              placeholder="Describe your relevant skills, projects, and interest in this role..."
              value={coverLetter}
              onChange={(e) => {
                setCoverLetter(e.target.value);
                setError('');
              }}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} />
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
