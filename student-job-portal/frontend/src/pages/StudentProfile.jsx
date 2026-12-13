import React, { useState, useEffect } from 'react';
import { Save, Plus, X, FileText, Upload, Download } from 'lucide-react';
import { studentAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';
import './Dashboard.css';

export default function StudentProfile() {
  const { user, student, notify, updateSessionProfile } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    university: student?.university || '',
    major: student?.major || '',
    graduation_year: student?.graduation_year || '2027',
    gpa: student?.gpa || '',
    location: student?.location || '',
    bio: student?.bio || '',
    portfolio_url: student?.portfolio_url || '',
    linkedin_url: student?.linkedin_url || '',
    skills: student?.skills || [],
  });
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && student) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        university: student.university || '',
        major: student.major || '',
        graduation_year: student.graduation_year || '2027',
        gpa: student.gpa || '',
        location: student.location || '',
        bio: student.bio || '',
        portfolio_url: student.portfolio_url || '',
        linkedin_url: student.linkedin_url || '',
        skills: student.skills || [],
      });
    }
  }, [user, student]);

  const initials = (form.name || 'ST')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!form.skills.includes(trimmed)) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await studentAPI.updateProfile(form);
      updateSessionProfile(res.data.user, res.data.student);
      notify('Student profile updated successfully!');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save profile changes.'));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingResume(true);
    try {
      const res = await studentAPI.uploadResume(file);
      updateSessionProfile(user, res.data);
      notify('Resume uploaded successfully!');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload resume.'));
    } finally {
      setUploadingResume(false);
    }
  };

  const handleDownloadResume = async () => {
    try {
      const res = await studentAPI.downloadOwnResume();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', student?.resume_original_name || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to download resume.'), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Student Profile &amp; Resume</h1>
          <p>Update your personal details, academic background, skills, and resume document.</p>
        </div>
      </div>

      <div className="container dashboard-wrap profile-layout">
        <aside className="card" style={{ textAlign: 'center' }}>
          <div className="profile-avatar-lg">{initials}</div>
          <h2 style={{ fontSize: '1.25rem' }}>{form.name}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {form.major || 'Student'}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            {form.university} &bull; Class of {form.graduation_year}
          </p>

          <div
            style={{
              textAlign: 'left',
              padding: '0.9rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.45rem' }}>
              Resume Status
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.86rem', marginBottom: '0.75rem' }}>
              <FileText size={16} color="var(--primary)" />
              <span style={{ wordBreak: 'break-word' }}>
                {student?.has_resume ? student.resume_original_name : 'Not uploaded yet'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                <Upload size={14} />
                {uploadingResume ? 'Uploading...' : student?.has_resume ? 'Replace Resume' : 'Upload Resume'}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                  style={{ display: 'none' }}
                />
              </label>

              {student?.has_resume && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleDownloadResume}
                >
                  <Download size={14} />
                  Download Resume
                </button>
              )}
            </div>
          </div>
        </aside>

        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.25rem' }}>Edit Profile Information</h2>

          {error && <div className="form-error">{error}</div>}

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={user?.email || ''} disabled />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="p-phone">Phone Number</label>
              <input
                id="p-phone"
                type="tel"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-location">Location</label>
              <input
                id="p-location"
                type="text"
                className="form-control"
                placeholder="Austin, TX"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="p-uni">University</label>
              <input
                id="p-uni"
                type="text"
                className="form-control"
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-major">Major / Program</label>
              <input
                id="p-major"
                type="text"
                className="form-control"
                value={form.major}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="p-grad">Graduation Year</label>
              <select
                id="p-grad"
                className="form-control"
                value={form.graduation_year}
                onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
              >
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
                <option value="2030">2030</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-gpa">GPA</label>
              <input
                id="p-gpa"
                type="text"
                className="form-control"
                placeholder="3.8"
                value={form.gpa}
                onChange={(e) => setForm({ ...form, gpa: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-bio">Bio</label>
            <textarea
              id="p-bio"
              className="form-control"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="p-port">Portfolio / GitHub URL</label>
              <input
                id="p-port"
                type="url"
                className="form-control"
                value={form.portfolio_url}
                onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-li">LinkedIn URL</label>
              <input
                id="p-li"
                type="url"
                className="form-control"
                value={form.linkedin_url}
                onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-skill">Skills</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                id="p-skill"
                type="text"
                className="form-control"
                placeholder="Add a skill (e.g. React, Python, SQL)"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
              />
              <button type="button" className="btn btn-secondary" onClick={handleAddSkill}>
                <Plus size={16} /> Add
              </button>
            </div>

            <div className="skills-editor-tags">
              {form.skills.map((skill) => (
                <span key={skill} className="skill-tag-removable">
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <Save size={17} />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
