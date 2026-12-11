/*
 * Customer (end-user) accounts: phone number + OTP login, like district.in.
 * Accounts live in the store (state.users); the logged-in user's id is kept in
 * localStorage so they stay signed in. Admin auth is separate (AuthContext.jsx).
 *
 * Demo only: the OTP is generated in the browser and shown as an on-screen
 * notification. Replace requestOtp/verifyOtp with a real SMS/WhatsApp OTP API
 * (e.g. MSG91, Twilio, Gupshup) when the backend exists (see PLAN.md).
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useStore } from './StoreContext';
import LoginModal from '../components/LoginModal';

const SESSION_KEY = 'eventra:user';
const UserCtx = createContext(null);

export function UserProvider({ children }) {
  const { state, dispatch, getUser } = useStore();
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY));
  const [loginReq, setLoginReq] = useState(null); // { onSuccess } while the modal is open

  const user = (sessionId && getUser(sessionId)) || null;

  const signIn = useCallback(
    (phone) => {
      const id = `u_${phone}`;
      const existing = state.users.find((u) => u.id === id);
      if (!existing) dispatch({ type: 'user/save', user: { id, phone, name: '', email: '', createdAt: new Date().toISOString() } });
      localStorage.setItem(SESSION_KEY, id);
      setSessionId(id);
      return { isNew: !existing || !existing.name };
    },
    [state.users, dispatch],
  );

  const value = useMemo(
    () => ({
      user,
      signIn,
      saveProfile: (patch) => user && dispatch({ type: 'user/save', user: { ...user, ...patch } }),
      logout: () => {
        localStorage.removeItem(SESSION_KEY);
        setSessionId(null);
      },
      /** Opens the login dialog; onSuccess runs once the user is fully signed in. */
      openLogin: (onSuccess) => setLoginReq({ onSuccess }),
    }),
    [user, signIn, dispatch],
  );

  return (
    <UserCtx.Provider value={value}>
      {children}
      {loginReq && (
        <LoginModal
          onClose={() => setLoginReq(null)}
          onDone={() => {
            const cb = loginReq.onSuccess;
            setLoginReq(null);
            cb?.();
          }}
        />
      )}
    </UserCtx.Provider>
  );
}

export const useUser = () => useContext(UserCtx);
