import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <span className="brand-logo">
                <GraduationCap size={19} />
              </span>
              <span>CampusHire</span>
            </div>
            <p className="footer-desc">
              A full-stack Student Job Portal powered by React, Python FastAPI, SQLAlchemy, and SQLite.
            </p>
          </div>

          <div>
            <h4>Students</h4>
            <div className="footer-links">
              <Link to="/jobs">Available Jobs</Link>
              <Link to="/register">Student Register</Link>
              <Link to="/dashboard">Student Dashboard</Link>
              <Link to="/profile">Update Profile</Link>
            </div>
          </div>

          <div>
            <h4>Explore</h4>
            <div className="footer-links">
              <a href="/#about">About Us</a>
              <a href="/#jobs">Featured Roles</a>
              <a href="/#contact">Contact Support</a>
            </div>
          </div>

          <div>
            <h4>Administration</h4>
            <div className="footer-links">
              <Link to="/login">Admin Login</Link>
              <Link to="/admin">Manage Jobs &amp; Students</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} CampusHire Student Job Portal.</span>
          <span>React + FastAPI + SQLite</span>
        </div>
      </div>
    </footer>
  );
}
