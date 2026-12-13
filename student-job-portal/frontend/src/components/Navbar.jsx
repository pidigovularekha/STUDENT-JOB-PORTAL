import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { GraduationCap, Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-logo">
            <GraduationCap size={20} />
          </span>
          <span>CampusHire</span>
        </Link>

        <nav className="navbar-links" aria-label="Main Navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <a href="/#about" className="nav-link">
            About
          </a>
          <NavLink to="/jobs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Jobs
          </NavLink>
          <a href="/#contact" className="nav-link">
            Contact
          </a>
          {user?.role === 'student' && (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Profile
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Admin Dashboard
            </NavLink>
          )}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link
                to={user.role === 'admin' ? '/admin' : '/profile'}
                className="user-pill"
              >
                <span className="user-avatar">{initials}</span>
                <span>{user.name.split(' ')[0]}</span>
                {user.role === 'admin' && <span className="badge badge-primary">Admin</span>}
              </Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end onClick={closeMenu} className="nav-link">
            Home
          </NavLink>
          <a href="/#about" onClick={closeMenu} className="nav-link">
            About
          </a>
          <NavLink to="/jobs" onClick={closeMenu} className="nav-link">
            Jobs
          </NavLink>
          <a href="/#contact" onClick={closeMenu} className="nav-link">
            Contact
          </a>
          {user?.role === 'student' && (
            <>
              <NavLink to="/dashboard" onClick={closeMenu} className="nav-link">
                Student Dashboard
              </NavLink>
              <NavLink to="/profile" onClick={closeMenu} className="nav-link">
                My Profile
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={closeMenu} className="nav-link">
              Admin Dashboard
            </NavLink>
          )}

          <div className="mobile-drawer-actions">
            {user ? (
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                <LogOut size={16} />
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary" onClick={closeMenu}>
                  Register as Student
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
