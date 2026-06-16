import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const refresh = useCallback(async () => {
    const token = localStorage.getItem('mlvpn_token');
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const u = await authApi.me();
      setUser(u);
    } catch (_) {
      localStorage.removeItem('mlvpn_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    localStorage.setItem('mlvpn_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    localStorage.setItem('mlvpn_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('mlvpn_token');
    setUser(null);
  };

  const openAuth = (mode = 'login') => { setAuthMode(mode); setAuthOpen(true); };
  const closeAuth = () => setAuthOpen(false);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh, authOpen, authMode, openAuth, closeAuth, setAuthMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
