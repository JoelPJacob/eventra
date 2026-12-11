/*
 * Admin authentication and roles (Phase 1: runs in the browser).
 *
 * Accounts:
 *   - Owner: the built-in Super Admin from .env (VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD).
 *   - Staff: created by a Super Admin in Admin → Team (state.admins), with a role
 *     ('super' | 'admin') and, for Admins, a list of permitted sections.
 *
 * The session (sessionStorage) holds only the account id. The signed-in admin is looked up
 * from the accounts on every render, so a deleted or deactivated account is signed out at
 * once, permission changes apply immediately, and a hand-made session is rejected.
 *
 * Swap for real server-side auth (JWT / Supabase / Firebase) in Phase 2: anything
 * checked in the browser can be bypassed by someone with dev tools.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { ADMIN, ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } from '../config';
import { hasPermission } from '../lib/permissions';
import { hashPassword, safeEqual } from '../lib/password';
import { useStore } from './StoreContext';

export const OWNER_ID = 'owner';
export const OWNER = { id: OWNER_ID, email: ADMIN_EMAIL.toLowerCase(), name: ADMIN_NAME, role: 'super', permissions: [], active: true, owner: true };

const KEY = 'eventra:admin';
const AuthCtx = createContext(null);

const readSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY))?.id || null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const { state, dispatch } = useStore();
  const [sessionId, setSessionId] = useState(readSession);

  const admin = useMemo(() => {
    if (!sessionId) return null;
    if (sessionId === OWNER_ID) return OWNER;
    const a = state.admins.find((x) => x.id === sessionId);
    return a && a.active ? a : null;
  }, [sessionId, state.admins]);

  // Drop a session that no longer matches an active account.
  useEffect(() => {
    if (sessionId && !admin) {
      sessionStorage.removeItem(KEY);
      setSessionId(null);
    }
  }, [sessionId, admin]);

  const start = (id) => {
    sessionStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() }));
    setSessionId(id);
  };

  /** Resolves to '' on success or an error message. */
  const login = async (email, password) => {
    const e = email.trim().toLowerCase();
    if (e === OWNER.email) {
      if (password !== ADMIN_PASSWORD) return 'Invalid email or password';
      start(OWNER_ID);
      return '';
    }
    const a = state.admins.find((x) => x.email === e);
    const ok = a && safeEqual(await hashPassword(password, a.salt), a.hash);
    if (!ok) return 'Invalid email or password';
    if (!a.active) return 'This account has been deactivated. Contact your Super Admin.';
    dispatch({ type: 'admin/touch', id: a.id });
    start(a.id);
    return '';
  };

  const logout = () => {
    sessionStorage.removeItem(KEY);
    setSessionId(null);
  };

  const can = useCallback((perm) => hasPermission(admin, perm), [admin]);
  const isSuper = admin?.role === 'super';

  return <AuthCtx.Provider value={{ admin, isSuper, can, login, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

export function RequireAdmin({ children }) {
  const { admin } = useAuth();
  const loc = useLocation();
  if (!admin) return <Navigate to={`${ADMIN}/login`} replace state={{ from: loc.pathname }} />;
  return children;
}

/** Shows the page only if the signed-in admin has `perm` (Super Admins always do). */
export function RequirePermission({ perm, children }) {
  const { can } = useAuth();
  if (can(perm)) return children;
  return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-amber-100 text-amber-600"><ShieldAlert className="size-7" /></span>
      <h2 className="mt-4 text-lg font-bold">You don't have access to this section</h2>
      <p className="mt-1 text-sm text-zinc-500">Ask a Super Admin to give your account permission.</p>
    </div>
  );
}
