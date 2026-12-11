import { useState } from 'react';
import { Crown, KeyRound, Lock, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import Toggle from '../../components/Toggle';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { OWNER, useAuth } from '../../store/AuthContext';
import { ALL_PERMISSIONS, PERMISSIONS, ROLES } from '../../lib/permissions';
import { hashPassword, newSalt, passwordProblem } from '../../lib/password';
import { cn, fmtDateTime, initials, uid } from '../../lib/utils';

const EMPTY = { id: '', name: '', email: '', role: 'admin', permissions: ['dashboard', 'events', 'bookings'], active: true, password: '' };

function RoleBadge({ role, owner }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold', role === 'super' ? 'bg-brand-100 text-brand-700' : 'bg-zinc-100 text-zinc-700')}>
      {role === 'super' && <Crown className="size-3" />}
      {ROLES[role].label}{owner && ' · Owner'}
    </span>
  );
}

export default function AdminTeam() {
  const { state, dispatch } = useStore();
  const { admin: me } = useAuth();
  const [edit, setEdit] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const team = [OWNER, ...state.admins];
  const isMe = (a) => a.id === me.id;

  const open = (a) => {
    setError('');
    setEdit(a ? { ...a, password: '' } : { ...EMPTY });
  };

  const save = async () => {
    const f = edit;
    const email = f.email.trim().toLowerCase();
    if (f.name.trim().length < 2) return setError('Enter a name');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email');
    if (team.some((a) => a.email === email && a.id !== f.id)) return setError('Another account already uses this email');
    if (!f.id || f.password) {
      const p = passwordProblem(f.password);
      if (p) return setError(p);
    }
    if (f.role === 'admin' && !f.permissions.length) return setError('Give this admin access to at least one section');

    setSaving(true);
    const prev = state.admins.find((a) => a.id === f.id);
    const salt = f.password ? newSalt() : prev.salt;
    const hash = f.password ? await hashPassword(f.password, salt) : prev.hash;
    dispatch({
      type: 'admin/save',
      admin: {
        id: f.id || uid('adm_'),
        name: f.name.trim(),
        email,
        role: f.role,
        permissions: f.role === 'super' ? ALL_PERMISSIONS : f.permissions,
        active: f.active,
        salt,
        hash,
        createdAt: prev?.createdAt || new Date().toISOString(),
        createdBy: prev?.createdBy || me.email,
        lastLoginAt: prev?.lastLoginAt || '',
      },
    });
    setSaving(false);
    setEdit(null);
  };

  const remove = (a) => {
    if (window.confirm(`Delete ${a.name}'s account? They will be signed out immediately.`)) dispatch({ type: 'admin/delete', id: a.id });
  };

  const togglePerm = (p) =>
    setEdit((f) => ({ ...f, permissions: f.permissions.includes(p) ? f.permissions.filter((x) => x !== p) : [...f.permissions, p] }));

  return (
    <>
      <PageHeader
        title="Team & roles"
        subtitle="Create admin accounts and choose what each person can access"
        actions={<button onClick={() => open(null)} className="btn btn-primary"><Plus className="size-4" /> Add admin</button>}
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        {Object.entries(ROLES).map(([id, r]) => (
          <div key={id} className="card flex gap-4 p-5">
            <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', id === 'super' ? 'bg-brand-100 text-brand-700' : 'bg-zinc-100 text-zinc-600')}>
              {id === 'super' ? <Crown className="size-5" /> : <ShieldCheck className="size-5" />}
            </span>
            <div>
              <p className="font-semibold">{r.label}</p>
              <p className="text-sm text-zinc-500">{id === 'super' ? 'Full access to everything, including team, payment gateway, policies and platform settings.' : 'Only the sections you tick: dashboard, events, bookings, categories or venues.'}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr><th>Member</th><th>Role</th><th>Access</th><th>Status</th><th>Last login</th><th className="text-right">Actions</th></tr>
          </thead>
          <tbody>
            {team.map((a) => (
              <tr key={a.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-brand-500 to-pink-500 text-xs font-bold text-white">{initials(a.name)}</span>
                    <div className="min-w-0">
                      <p className="font-semibold">{a.name} {isMe(a) && <span className="text-xs font-normal text-zinc-400">(you)</span>}</p>
                      <p className="truncate text-xs text-zinc-500">{a.email}</p>
                    </div>
                  </div>
                </td>
                <td><RoleBadge role={a.role} owner={a.owner} /></td>
                <td className="max-w-72">
                  {a.role === 'super' ? (
                    <span className="text-xs font-medium text-zinc-500">Everything</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {a.permissions.map((p) => <span key={p} className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600">{PERMISSIONS.find((x) => x.id === p)?.label}</span>)}
                    </div>
                  )}
                </td>
                <td>
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', a.active ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500')}>{a.active ? 'Active' : 'Deactivated'}</span>
                </td>
                <td className="whitespace-nowrap text-xs text-zinc-500">{a.owner ? '—' : a.lastLoginAt ? fmtDateTime(a.lastLoginAt) : 'Never'}</td>
                <td className="text-right">
                  {a.owner ? (
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400" title="The owner account is set in the server environment (.env)"><Lock className="size-3.5" /> Managed in .env</span>
                  ) : (
                    <div className="flex justify-end gap-1">
                      <button onClick={() => open(a)} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" title="Edit"><Pencil className="size-4" /></button>
                      {!isMe(a) && <button onClick={() => remove(a)} className="rounded-lg p-2 text-zinc-500 hover:bg-rose-50 hover:text-rose-600" title="Delete"><Trash2 className="size-4" /></button>}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {state.admins.length === 0 && <p className="border-t px-4 py-6 text-center text-sm text-zinc-500">No other team members yet. Add an admin to share the workload.</p>}
      </div>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit team member' : 'Add admin'}
        footer={
          <>
            <button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button>
            <button onClick={save} disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : edit?.id ? 'Save changes' : 'Create account'}</button>
          </>
        }
      >
        {edit && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Full name</label><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="input" /></div>
              <div><label className="label">Email (login)</label><input type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} className="input" /></div>
            </div>
            <div>
              <label className="label">Role</label>
              <Select
                aria-label="Role"
                value={edit.role}
                onChange={(role) => setEdit({ ...edit, role })}
                options={Object.entries(ROLES).map(([value, r]) => ({ value, label: r.label }))}
              />
              {isMe(edit) && edit.role !== 'super' && <p className="mt-1 text-xs text-amber-600">You are removing your own Super Admin access.</p>}
            </div>

            <div>
              <label className="label">Access</label>
              {edit.role === 'super' ? (
                <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-sm text-brand-800">Super Admins have full access to every section.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {PERMISSIONS.map((p) => (
                    <label key={p.id} className={cn('flex cursor-pointer gap-3 rounded-xl border p-3 transition', edit.permissions.includes(p.id) ? 'border-brand-500 bg-brand-50/50' : 'hover:border-zinc-400')}>
                      <input type="checkbox" checked={edit.permissions.includes(p.id)} onChange={() => togglePerm(p.id)} className="mt-0.5 size-4 accent-brand-600" />
                      <span><span className="block text-sm font-semibold">{p.label}</span><span className="text-xs text-zinc-500">{p.desc}</span></span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="label flex items-center gap-1.5"><KeyRound className="size-4" /> {edit.id ? 'New password' : 'Password'}</label>
              <input type="password" autoComplete="new-password" value={edit.password} onChange={(e) => setEdit({ ...edit, password: e.target.value })} className="input" placeholder={edit.id ? 'Leave blank to keep the current password' : 'At least 8 characters, with a number'} />
              <p className="mt-1 text-xs text-zinc-400">Share it with the person privately. They can change it in My account.</p>
            </div>

            <label className="flex items-center justify-between gap-4 rounded-xl border p-3">
              <span><span className="block text-sm font-semibold">Active</span><span className="text-xs text-zinc-500">Deactivated accounts can't sign in and are signed out at once.</span></span>
              <Toggle label="Active" checked={edit.active} disabled={isMe(edit)} onChange={(active) => setEdit({ ...edit, active })} />
            </label>

            {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
