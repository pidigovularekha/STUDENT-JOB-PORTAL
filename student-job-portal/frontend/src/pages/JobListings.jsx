import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Briefcase } from 'lucide-react';
import { applicationsAPI, jobsAPI, extractErrorMessage } from '../services/api';
import { useAuth } from '../services/AuthContext';
import JobCard from '../components/JobCard';
import './Jobs.css';

const JOB_TYPES = ['All', 'Internship', 'Part-Time', 'Full-Time'];
const CATEGORIES = ['All', 'Engineering', 'Design', 'Data & AI', 'IT & Support', 'Marketing'];
const WORK_MODES = ['All', 'Remote', 'Hybrid', 'On-Site'];

export default function JobListings() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('job_type') || 'All');
  const [modeFilter, setModeFilter] = useState(searchParams.get('work_mode') || 'All');

  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (query.trim()) params.q = query.trim();
      if (locationFilter.trim()) params.location = locationFilter.trim();
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (typeFilter !== 'All') params.job_type = typeFilter;
      if (modeFilter !== 'All') params.work_mode = modeFilter;

      const res = await jobsAPI.list(params);
      setJobs(res.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch jobs from server.'));
    } finally {
      setLoading(false);
    }
  }, [query, locationFilter, categoryFilter, typeFilter, modeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

  useEffect(() => {
    async function loadAppliedJobs() {
      if (user?.role === 'student') {
        try {
          const res = await applicationsAPI.myApplications();
          setAppliedJobIds(new Set(res.data.map((a) => a.job_id)));
        } catch {
          // Ignore silently
        }
      } else {
        setAppliedJobIds(new Set());
      }
    }
    loadAppliedJobs();
  }, [user]);

  const resetFilters = () => {
    setQuery('');
    setLocationFilter('');
    setCategoryFilter('All');
    setTypeFilter('All');
    setModeFilter('All');
    setSearchParams({});
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Available Student Jobs &amp; Internships</h1>
          <p>
            Search by job title or company, and filter by location, category, and job type.
          </p>
        </div>
      </div>

      <div className="container jobs-layout">
        {/* Filter Sidebar */}
        <aside className="card filter-sidebar">
          <div className="filter-header">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
              <SlidersHorizontal size={17} />
              Filter Jobs
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <RotateCcw size={14} />
              Reset
            </button>
          </div>

          <div className="filter-section">
            <label className="filter-section-title" htmlFor="filter-location" style={{ display: 'block' }}>
              Location
            </label>
            <input
              id="filter-location"
              type="text"
              className="form-control"
              placeholder="e.g. Remote, Austin, New York"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
          </div>

          <div className="filter-section">
            <label className="filter-section-title" htmlFor="filter-category" style={{ display: 'block' }}>
              Category
            </label>
            <select
              id="filter-category"
              className="form-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <label className="filter-section-title" htmlFor="filter-type" style={{ display: 'block' }}>
              Job Type
            </label>
            <select
              id="filter-type"
              className="form-control"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-section" style={{ marginBottom: 0 }}>
            <label className="filter-section-title" htmlFor="filter-mode" style={{ display: 'block' }}>
              Work Mode
            </label>
            <select
              id="filter-mode"
              className="form-control"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
            >
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Job Results */}
        <div>
          <div className="jobs-toolbar">
            <div className="jobs-search-bar">
              <Search size={18} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search by job title, company, or skill..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'} found
            </span>
          </div>

          {error && <div className="form-error">{error}</div>}

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <span>Searching jobs...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <Briefcase size={36} color="var(--text-muted)" />
              <h3>No matching jobs found</h3>
              <p>Try adjusting your search keywords or resetting filters.</p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
                onClick={resetFilters}
              >
                Show All Available Jobs
              </button>
            </div>
          ) : (
            <div className="jobs-list-grid">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} hasApplied={appliedJobIds.has(job.id)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
