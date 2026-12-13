import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, GraduationCap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import './Auth.css';

export default function Login() {
  const { loginStudent, loginAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from;

  const [roleTab, setRoleTab] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (targetRole, targetEmail, targetPassword) => {
    setError('');
    setLoading(true);
    const result =
      targetRole === 'admin'
        ? await loginAdmin(targetEmail, targetPassword)
        : await loginStudent(targetEmail, targetPassword);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (redirectPath) {
      navigate(redirectPath, { replace: true });
    } else {
      navigate(result.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleLogin(roleTab, email, password);
  };

  const quickLoginStudent = () => {
    setRoleTab('student');
    setEmail('student@campushire.edu');
    setPassword('password123');
    handleLogin('student', 'student@campushire.edu', 'password123');
  };

  const quickLoginAdmin = () => {
    setRoleTab('admin');
    setEmail('admin@campushire.edu');
    setPassword('admin123');
    handleLogin('admin', 'admin@campushire.edu', 'admin123');
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <h1>Sign In to CampusHire</h1>
          <p>Select your portal role and enter your credentials</p>
        </div>

        <div className="role-switch" role="tablist">
          <button
            type="button"
            className={`role-switch-btn ${roleTab === 'student' ? 'active' : ''}`}
            onClick={() => {
              setRoleTab('student');
              setError('');
            }}
          >
            <GraduationCap size={16} />
            Student Login
          </button>
          <button
            type="button"
            className={`role-switch-btn ${roleTab === 'admin' ? 'active' : ''}`}
            onClick={() => {
              setRoleTab('admin');
              setError('');
            }}
          >
            <ShieldCheck size={16} />
            Admin Login
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              {roleTab === 'admin' ? 'Administrator Email' : 'Student Email'}
            </label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              placeholder={roleTab === 'admin' ? 'admin@campushire.edu' : 'student@campushire.edu'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.4rem' }}
            disabled={loading}
          >
            <LogIn size={17} />
            {loading ? 'Signing In...' : `Sign In as ${roleTab === 'admin' ? 'Admin' : 'Student'}`}
          </button>
        </form>

        <div className="demo-box">
          <div className="demo-box-title">Quick Demo Credentials</div>
          <div className="demo-btn-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={quickLoginStudent}
              disabled={loading}
            >
              <GraduationCap size={15} />
              Demo Student
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={quickLoginAdmin}
              disabled={loading}
            >
              <ShieldCheck size={15} />
              Demo Admin
            </button>
          </div>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.6rem' }}>
            Student: student@campushire.edu / password123 <br />
            Admin: admin@campushire.edu / admin123
          </p>
        </div>

        <div className="auth-footer">
          Don&apos;t have a student account? <Link to="/register">Register Now</Link>
        </div>
      </div>
    </div>
  );
}
