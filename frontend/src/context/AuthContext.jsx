import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    const saved = localStorage.getItem('user');
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed && typeof parsed === 'object' && parsed.role) {
      return parsed;
    }
    localStorage.removeItem('user');
    return null;
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const verifyAuth = async () => {
      if (token) {
        try {
          const res = await authApi.getMe();
          if (!cancelled && res.success && res.data) {
            setUser((prev) => {
              const updated = { ...prev, ...res.data };
              localStorage.setItem('user', JSON.stringify(updated));
              return updated;
            });
          }
        } catch (err) {
          console.error('Auth check failed:', err);
          if (!cancelled && (err.status === 401 || err.status === 403 || err.status === 400)) {
            setToken(null);
            setUser(null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
      }
      if (!cancelled) {
        setLoading(false);
      }
    };

    verifyAuth();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = async (email, password, expectedRole = null) => {
    const payload = {
      email: email.trim(),
      password,
      ...(expectedRole ? { expectedRole } : {}),
    };
    const res = await authApi.login(payload);
    if (res.success && res.data) {
      const authData = res.data;
      if (expectedRole && authData.role !== expectedRole) {
        const expectedLabel = expectedRole === 'TRAINER' ? 'Trainer' : 'Client';
        throw new Error(`This portal is only for ${expectedLabel} accounts.`);
      }
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData));
      setToken(authData.token);
      setUser(authData);
      return authData;
    }
    throw new Error(res.message || 'Login failed');
  };

  const register = async (formData) => {
    const res = await authApi.register({
      ...formData,
      email: formData.email?.trim(),
      fullName: formData.fullName?.trim(),
    });
    if (res.success && res.data) {
      const authData = res.data;
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData));
      setToken(authData.token);
      setUser(authData);
      return authData;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const updateUser = (partialUser) => {
    setUser((prev) => {
      const updated = { ...prev, ...partialUser };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: !!token && !!user,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
