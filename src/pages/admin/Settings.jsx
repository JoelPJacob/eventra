import { RotateCcw, ShieldCheck, TicketPercent } from 'lucide-react';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { useAuth } from '../../store/AuthContext';
import { COUPONS, FEE_RATE, MAX_PER_BOOKING, initials } from '../../lib/utils';

export default function AdminSettings() {
  const { dispatch } = useStore();
  const { admin } = useAuth();

  const reset = () => {
    if (window.confirm('Reset all events, bookings, venues and categories to the original demo data?')) dispatch({ type: 'reset' });
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Account, pricing rules and demo data" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-brand-600" /> Admin profile</h3>
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-full bg-linear-to-br from-brand-500 to-pink-500 text-lg font-bold text-white">{initials(admin?.name)}</span>
            <div>
              <p className="font-semibold">{admin?.name}</p>
              <p className="text-sm text-zinc-500">{admin?.email}</p>
              <p className="text-xs font-medium text-brand-700">{admin?.role}</p>
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 font-semibold"><TicketPercent className="size-5 text-brand-600" /> Pricing rules</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-zinc-500">Convenience fee</dt><dd className="font-medium">{FEE_RATE * 100}% of order</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Max tickets per booking</dt><dd className="font-medium">{MAX_PER_BOOKING}</dd></div>
            {Object.entries(COUPONS).map(([code, c]) => (
              <div key={code} className="flex justify-between"><dt className="font-mono text-zinc-700">{code}</dt><dd className="text-zinc-500">{c.label}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-zinc-400">Configured in src/lib/utils.js. Move to the database when the backend is added.</p>
        </section>

        <section className="card border-rose-200 p-6 lg:col-span-2">
          <h3 className="mb-1 flex items-center gap-2 font-semibold"><RotateCcw className="size-5 text-rose-600" /> Reset demo data</h3>
          <p className="text-sm text-zinc-500">All data is stored in this browser (localStorage). Resetting restores the original dummy events, venues and bookings.</p>
          <button onClick={reset} className="btn btn-danger mt-4">Reset demo data</button>
        </section>
      </div>
    </>
  );
}
