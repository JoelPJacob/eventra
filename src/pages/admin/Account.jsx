import { useState } from 'react';
import { CircleCheck, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { useAuth } from '../../store/AuthContext';
import { PERMISSIONS, ROLES } from '../../lib/permissions';
import { hashPassword, newSalt, passwordProblem, safeEqual } from '../../lib/password';
import { initials } from '../../lib/utils';

/** Every admin's own profile and password. */
export default function AdminAccount() {
  const { dispatch } = useStore();
  const { admin } = useAuth();
  const [name, setName] = useState(admin.name);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState(false);

  const saveName = () => {
    if (name.trim().length < 2) return setMsg({ name: { ok: false, text: 'Enter your name' } });
    dispatch({ type: 'admin/save', admin: { ...admin, name: name.trim() } });
    setMsg({ name: { ok: true, text: 'Name updated' } });
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (!safeEqual(await hashPassword(pw.current, admin.salt), admin.hash)) return setMsg({ pw: { ok: false, text: 'Current password is incorrect' } });
    const p = passwordProblem(pw.next);
    if (p) return setMsg({ pw: { ok: false, text: p } });
    if (pw.next !== pw.confirm) return setMsg({ pw: { ok: false, text: 'New passwords do not match' } });
    setBusy(true);
    const salt = newSalt();
    dispatch({ type: 'admin/save', admin: { ...admin, salt, hash: await hashPassword(pw.next, salt) } });
    setBusy(false);
    setPw({ current: '', next: '', confirm: '' });
    setMsg({ pw: { ok: true, text: 'Password changed' } });
  };

  const Note = ({ m }) => m ? <p className={m.ok ? 'flex items-center gap-1.5 text-sm text-emerald-600' : 'rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600'}>{m.ok && <CircleCheck className="size-4" />}{m.text}</p> : null;

  return (
    <>
      <PageHeader title="My account" subtitle="Your profile, role and password" />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-full bg-linear-to-br from-brand-500 to-pink-500 text-lg font-bold text-white">{initials(admin.name)}</span>
            <div>
              <p className="font-semibold">{admin.name}</p>
              <p className="text-sm text-zinc-500">{admin.email}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-brand-700"><ShieldCheck className="size-3.5" /> {ROLES[admin.role].label}{admin.owner && ' · Owner'}</p>
            </div>
          </div>
          <div className="mt-6">
            <p className="label">Your access</p>
            <div className="flex flex-wrap gap-1.5">
              {admin.role === 'super' ? (
                <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm text-brand-800">Everything, including team, payments, policies and settings</span>
              ) : (
                admin.permissions.map((p) => <span key={p} className="rounded-lg bg-zinc-100 px-2.5 py-1 text-sm text-zinc-700">{PERMISSIONS.find((x) => x.id === p)?.label}</span>)
              )}
            </div>
          </div>
          {!admin.owner && (
            <div className="mt-6">
              <label className="label">Display name</label>
              <div className="flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
                <button onClick={saveName} disabled={name === admin.name} className="btn btn-outline">Save</button>
              </div>
              <div className="mt-2"><Note m={msg.name} /></div>
            </div>
          )}
        </section>

        <section className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 font-semibold"><KeyRound className="size-5 text-brand-600" /> Password</h3>
          {admin.owner ? (
            <p className="flex gap-2 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600">
              <Lock className="mt-0.5 size-4 shrink-0" />
              The owner account's email and password are set in the server environment (<code>VITE_ADMIN_EMAIL</code> / <code>VITE_ADMIN_PASSWORD</code>, or your host's environment variables). Change them there and redeploy.
            </p>
          ) : (
            <form onSubmit={changePassword} className="space-y-4">
              <div><label className="label">Current password</label><input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className="input" required /></div>
              <div><label className="label">New password</label><input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className="input" placeholder="At least 8 characters, with a number" required /></div>
              <div><label className="label">Confirm new password</label><input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} className="input" required /></div>
              <Note m={msg.pw} />
              <button disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Change password'}</button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
