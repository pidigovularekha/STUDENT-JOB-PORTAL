import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campushire_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
  }
  return err?.message || fallback;
}

export const authAPI = {
  registerStudent: (data) => api.post('/api/auth/student/register', data),
  loginStudent: (data) => api.post('/api/auth/student/login', data),
  loginAdmin: (data) => api.post('/api/auth/admin/login', data),
  me: () => api.get('/api/auth/me'),
};

export const studentAPI = {
  getProfile: () => api.get('/api/student/profile'),
  updateProfile: (data) => api.put('/api/student/profile', data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/api/student/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadOwnResume: () =>
    api.get('/api/student/resume/download', { responseType: 'blob' }),
};

export const jobsAPI = {
  list: (params = {}) => api.get('/api/jobs', { params }),
  getStats: () => api.get('/api/jobs/stats/summary'),
  getById: (id) => api.get(`/api/jobs/${id}`),
  create: (data) => api.post('/api/jobs', data),
  update: (id, data) => api.put(`/api/jobs/${id}`, data),
  remove: (id) => api.delete(`/api/jobs/${id}`),
};

export const applicationsAPI = {
  apply: ({ jobId, coverLetter, resumeFile }) => {
    const formData = new FormData();
    formData.append('job_id', String(jobId));
    formData.append('cover_letter', coverLetter);
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }
    return api.post('/api/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  myApplications: () => api.get('/api/applications/me'),
  withdraw: (id) => api.delete(`/api/applications/${id}`),
};

export const adminAPI = {
  dashboard: () => api.get('/api/admin/dashboard'),
  listStudents: () => api.get('/api/admin/students'),
  toggleStudentStatus: (studentId, isActive) =>
    api.patch(`/api/admin/students/${studentId}/status`, { is_active: isActive }),
  deleteStudent: (studentId) => api.delete(`/api/admin/students/${studentId}`),
  listApplications: () => api.get('/api/admin/applications'),
  updateApplicationStatus: (appId, status) =>
    api.patch(`/api/admin/applications/${appId}/status`, { status }),
  downloadApplicantResume: (appId) =>
    api.get(`/api/admin/applications/${appId}/resume`, { responseType: 'blob' }),
};

export const systemAPI = {
  contact: (data) => api.post('/api/contact', data),
};

export default api;
