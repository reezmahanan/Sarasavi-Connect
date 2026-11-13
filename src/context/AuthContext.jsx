import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const DEMO_PERSONAS = [
  {
    role: 'STUDENT',
    email: 'student@sarasavi.lk',
    name: 'Kasun Perera',
    desc: 'BSc IT Undergrad at University of Moratuwa'
  },
  {
    role: 'COORDINATOR',
    email: 'coordinator@sarasavi.lk',
    name: 'Dr. Sunethra Silva',
    desc: 'Industrial Training Division Liaison'
  },
  {
    role: 'COMPANY_SUPERVISOR',
    email: 'supervisor@lankatech.lk',
    name: 'Rohan Jayasuriya',
    desc: 'Lead Engineer at Lanka Cloud Innovations'
  },
  {
    role: 'ADMIN',
    email: 'admin@sarasavi.lk',
    name: 'System Admin',
    desc: 'Platform Compliance Administrator'
  }
];

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('sarasavi_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load current user profile if token exists
  useEffect(() => {
    async function loadUser() {
      const isLoggedOut = localStorage.getItem('sarasavi_logged_out') === 'true';

      if (token) {
        try {
          const user = await api.getCurrentUser();
          setCurrentUser(user);
        } catch (err) {
          console.warn('Session expired or invalid, clearing token');
          api.logout();
          setToken(null);
          setCurrentUser(null);
        }
      } else if (!isLoggedOut) {
        // Automatically sign in as demo student on very first visit if user hasn't explicitly logged out
        try {
          const res = await api.login('student@sarasavi.lk', 'Password123!');
          setToken(res.token);
          setCurrentUser({
            id: res.id,
            email: res.email,
            fullName: res.fullName,
            role: res.role,
            companyId: res.companyId
          });
        } catch {
          // Backend offline or mock fallback
        }
      }
      setLoading(false);
    }

    loadUser();

    // Listen to session expiry events from api client
    const handleExpired = () => {
      setToken(null);
      setCurrentUser(null);
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      localStorage.removeItem('sarasavi_logged_out');
      const res = await api.login(email, password);
      setToken(res.token);
      setCurrentUser({
        id: res.id,
        email: res.email,
        fullName: res.fullName,
        role: res.role,
        companyId: res.companyId
      });
      return res;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    setError(null);
    try {
      localStorage.removeItem('sarasavi_logged_out');
      const res = await api.register(data);
      setToken(res.token);
      setCurrentUser({
        id: res.id,
        email: res.email,
        fullName: res.fullName,
        role: res.role,
        companyId: res.companyId
      });
      return res;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const switchPersona = async (email) => {
    return await login(email, 'Password123!');
  };

  const logout = () => {
    localStorage.setItem('sarasavi_logged_out', 'true');
    api.logout();
    setToken(null);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      token,
      role: currentUser?.role || null,
      isAuthenticated: !!currentUser,
      loading,
      error,
      login,
      register,
      logout,
      switchPersona
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
