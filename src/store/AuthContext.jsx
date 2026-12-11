/*
 * Demo-only admin auth. Swap for a real auth provider (JWT / Supabase / Firebase)
 * when the backend is in place.
 */
import { createContext, useContext, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ADMIN, ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } from '../config';

export const DEMO_ADMIN = { email: ADMIN_EMAIL.toLowerCase(), password: ADMIN_PASSWORD, name: ADMIN_NAME, role: 'Super Admin' };
const KEY = 'eventra:admin';
const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY));
    } catch {
      return null;
    }
  });

  const login = (email, password) => {
    if (email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      const u = { email: DEMO_ADMIN.email, name: DEMO_ADMIN.name, role: DEMO_ADMIN.role };
      sessionStorage.setItem(KEY, JSON.stringify(u));
      setAdmin(u);
      return true;
    }
    return false;
  };
  const logout = () => {
    sessionStorage.removeItem(KEY);
    setAdmin(null);
  };

  return <AuthCtx.Provider value={{ admin, login, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

export function RequireAdmin({ children }) {
  const { admin } = useAuth();
  const loc = useLocation();
  if (!admin) return <Navigate to={`${ADMIN}/login`} replace state={{ from: loc.pathname }} />;
  return children;
}
