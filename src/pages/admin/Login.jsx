import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import Logo from '../../components/Logo';
import Img from '../../components/Img';
import { useAuth } from '../../store/AuthContext';
import { img } from '../../data/seed';
import { ADMIN } from '../../config';

export default function AdminLogin() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to={ADMIN} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const err = await login(email, password);
    setBusy(false);
    if (!err) navigate(loc.state?.from || ADMIN, { replace: true });
    else setError(err);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-zinc-950 lg:block">
        <Img src={img('photo-1540039155733-5bb30b53aa14', 1400)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/40 to-brand-900/40" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <h2 className="text-4xl font-bold leading-tight">Run every show<br />from one place.</h2>
          <p className="mt-3 max-w-md text-zinc-300">Create events, track ticket sales in real time and manage bookings, venues and categories.</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <Logo />
          <h1 className="mt-10 text-3xl font-bold">Admin sign in</h1>
          <p className="mt-1 text-sm text-zinc-500">Welcome back! Please enter your details.</p>

          <div className="mt-8 space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="input pl-9" required />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="input pl-9" required />
              </div>
            </div>
            {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
            <button disabled={busy} className="btn btn-primary w-full py-3">{busy ? 'Signing in…' : 'Sign in'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
