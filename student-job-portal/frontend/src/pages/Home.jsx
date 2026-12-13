import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  ArrowRight,
  Briefcase,
  ShieldCheck,
  GraduationCap,
  FileCheck2,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { jobsAPI, systemAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';
import JobCard from '../components/JobCard';
import './Home.css';

export default function Home() {
  const { user, notify } = useAuth();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState('');
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ active_jobs: 0, total_students: 0, total_applications: 0 });
  const [loadingJobs, setLoadingJobs] = useState(true);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [jobsRes, statsRes] = await Promise.all([
          jobsAPI.list(),
          jobsAPI.getStats(),
        ]);
        if (active) {
          setJobs(jobsRes.data.slice(0, 6));
          setStats(statsRes.data);
        }
      } catch {
        // Handled gracefully with empty fallback
      } finally {
        if (active) setLoadingJobs(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(keyword.trim() ? `/jobs?q=${encodeURIComponent(keyword.trim())}` : '/jobs');
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ type: '', text: '' });
    setSendingContact(true);
    try {
      const res = await systemAPI.contact(contactForm);
      setContactStatus({ type: 'success', text: res.data.message });
      notify('Message sent to the Career Services team!');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setContactStatus({
        type: 'error',
        text: extractErrorMessage(err, 'Unable to send message. Please check all fields.'),
      });
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <div>
      {/* Hero / Home Section */}
      <section id="home" className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={15} />
              <span>University Student Career &amp; Internship Platform</span>
            </div>
            <h1 className="hero-title">
              Find Student Jobs &amp; Internships <span>Built for Your Future</span>
            </h1>
            <p className="hero-subtitle">
              CampusHire connects students directly with verified employers offering internships,
              flexible part-time campus roles, and new-grad careers.
            </p>

            <form className="hero-search" onSubmit={handleHeroSearch}>
              <div className="hero-search-input-wrap">
                <Search size={19} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search jobs by title, company, or skill..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search Jobs
              </button>
            </form>

            <div className="hero-cta-row">
              {user ? (
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="btn btn-primary"
                >
                  Go to {user.role === 'admin' ? 'Admin' : 'Student'} Dashboard{' '}
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary">
                    Register as Student
                  </Link>
                  <Link to="/login" className="btn btn-secondary">
                    Login to Portal
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hero-visual-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge badge-success">Live Database Metrics</span>
                <h3 style={{ marginTop: '0.45rem', fontSize: '1.15rem' }}>CampusHire Overview</h3>
              </div>
              <div className="about-icon" style={{ marginBottom: 0 }}>
                <Briefcase size={22} />
              </div>
            </div>

            <div className="hero-stat-grid">
              <div className="hero-stat-box">
                <strong>{stats.active_jobs}</strong>
                <span>Active Job Openings</span>
              </div>
              <div className="hero-stat-box">
                <strong>{stats.total_students}</strong>
                <span>Registered Students</span>
              </div>
              <div className="hero-stat-box">
                <strong>{stats.total_applications}</strong>
                <span>Applications Submitted</span>
              </div>
              <div className="hero-stat-box">
                <strong>100%</strong>
                <span>Verified Employers</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
                paddingTop: '0.6rem',
                borderTop: '1px solid var(--border)',
              }}
            >
              <CheckCircle2 size={16} color="var(--success)" />
              <span>Secure resume uploads &amp; real-time application status tracking</span>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>About CampusHire</h2>
              <p>Designed to simplify campus recruiting for students and university career teams.</p>
            </div>
          </div>

          <div className="about-grid">
            <div className="card">
              <div className="about-icon">
                <GraduationCap size={22} />
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>Student-First Experience</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                Build your academic profile once, upload your PDF/DOCX resume securely, and apply to
                internships or part-time roles in seconds.
              </p>
            </div>

            <div className="card">
              <div className="about-icon">
                <FileCheck2 size={22} />
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>Live Application Tracking</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                Monitor whether your applications are Pending, Accepted, or Rejected directly from
                your personal Student Dashboard.
              </p>
            </div>

            <div className="card">
              <div className="about-icon">
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>Admin Governance</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                Administrators can post new opportunities, edit listings, review uploaded student
                resumes, and manage student accounts from one hub.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Available Jobs Section */}
      <section id="jobs" className="section" style={{ backgroundColor: 'var(--bg-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Available Job Opportunities</h2>
              <p>Explore the latest open positions curated for students and recent graduates.</p>
            </div>
            <Link to="/jobs" className="btn btn-primary">
              View &amp; Filter All Jobs <ArrowRight size={16} />
            </Link>
          </div>

          {loadingJobs ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <span>Loading available jobs...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <Briefcase size={34} color="var(--text-muted)" />
              <h3>No active jobs available right now</h3>
              <p>Check back soon or sign in as an admin to post new opportunities.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="section">
        <div className="container contact-grid">
          <div>
            <h2 style={{ fontSize: '1.85rem', marginBottom: '0.6rem' }}>Contact Career Support</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Have questions about an internship listing, student verification, or employer
              partnerships? Reach out to our university career team.
            </p>

            <div className="contact-info-list">
              <div className="contact-info-item">
                <Mail size={18} color="var(--primary)" />
                <span>careers@campushire.edu</span>
              </div>
              <div className="contact-info-item">
                <Phone size={18} color="var(--primary)" />
                <span>+1 (555) 100-2000</span>
              </div>
              <div className="contact-info-item">
                <MapPin size={18} color="var(--primary)" />
                <span>Student Union Building, Suite 210</span>
              </div>
            </div>
          </div>

          <form className="card" onSubmit={handleContactSubmit}>
            <h3 style={{ marginBottom: '1rem' }}>Send Us a Message</h3>
            {contactStatus.text && (
              <div className={contactStatus.type === 'success' ? 'form-success' : 'form-error'}>
                {contactStatus.text}
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-control"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-control"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                className="form-control"
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                className="form-control"
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={sendingContact}>
              <Send size={16} />
              {sendingContact ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
