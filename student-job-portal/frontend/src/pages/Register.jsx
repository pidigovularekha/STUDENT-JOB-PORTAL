import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import './Auth.css';

export default function Register() {
  const { registerStudent } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    university: '',
    major: '',
    graduation_year: '2027',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await registerStudent({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      university: formData.university || 'State Tech University',
      major: formData.major || 'Computer Science',
      graduation_year: formData.graduation_year,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="card auth-card auth-card-wide">
        <div className="auth-header">
          <h1>Student Registration</h1>
          <p>Create your account to browse jobs, upload your resume, and apply</p>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-control"
                placeholder="Jordan Lee"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="jordan@university.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone Number</label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                className="form-control"
                placeholder="+1 (555) 234-5678"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-grad">Graduation Year</label>
              <select
                id="reg-grad"
                name="graduation_year"
                className="form-control"
                value={formData.graduation_year}
                onChange={handleChange}
              >
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
                <option value="2030">2030</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-uni">University / College</label>
              <input
                id="reg-uni"
                name="university"
                type="text"
                className="form-control"
                placeholder="State Tech University"
                value={formData.university}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-major">Major / Program</label>
              <input
                id="reg-major"
                name="major"
                type="text"
                className="form-control"
                placeholder="B.S. Computer Science"
                value={formData.major}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-pass">Password</label>
              <input
                id="reg-pass"
                name="password"
                type="password"
                className="form-control"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                className="form-control"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={submitting}
          >
            <UserPlus size={17} />
            {submitting ? 'Creating Account...' : 'Create Student Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already registered? <Link to="/login">Login Here</Link>
        </div>
      </div>
    </div>
  );
}
