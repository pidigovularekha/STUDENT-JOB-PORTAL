import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, extractErrorMessage } from './api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'campushire_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await authAPI.me();
      setUser(res.data.user);
      setStudent(res.data.student || null);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setStudent(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const setSessionData = (data) => {
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setUser(data.user);
    setStudent(data.student || null);
  };

  const registerStudent = async (payload) => {
    try {
      const res = await authAPI.registerStudent(payload);
      setSessionData(res.data);
      notify('Registration successful! Welcome to CampusHire.');
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, 'Registration failed.') };
    }
  };

  const loginStudent = async (email, password) => {
    try {
      const res = await authAPI.loginStudent({ email, password });
      setSessionData(res.data);
      notify(`Welcome back, ${res.data.user.name}!`);
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, 'Invalid student credentials.') };
    }
  };

  const loginAdmin = async (email, password) => {
    try {
      const res = await authAPI.loginAdmin({ email, password });
      setSessionData(res.data);
      notify(`Signed in as Administrator (${res.data.user.name}).`);
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, 'Invalid admin credentials.') };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setStudent(null);
    notify('You have been logged out.');
  };

  const updateSessionProfile = (nextUser, nextStudent) => {
    if (nextUser) setUser(nextUser);
    if (nextStudent !== undefined) setStudent(nextStudent);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        student,
        loading,
        toasts,
        notify,
        registerStudent,
        loginStudent,
        loginAdmin,
        logout,
        refreshSession: loadSession,
        updateSessionProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
