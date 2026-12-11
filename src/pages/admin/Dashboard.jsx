import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, CalendarRange, IndianRupee, Plus, Receipt, Ticket } from 'lucide-react';
import Img from '../../components/Img';
import StatusBadge from '../../components/StatusBadge';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { useAuth } from '../../store/AuthContext';
import { addDays, fmtDate, inrPlain, isUpcoming, startOfDay, toISODate, totalCapacity, totalSold } from '../../lib/utils';
import { ADMIN } from '../../config';

const compact = (n) => (n >= 1e5 ? `₹${(n / 1e5).toFixed(1)}L` : n >= 1e3 ? `₹${(n / 1e3).toFixed(0)}k` : `₹${n}`);

function Kpi({ icon: Icon, label, value, sub, tone }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-500">{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${tone}`}><Icon className="size-[18px]" /></span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-zinc-500">{sub}</p>
    </div>
  );
}

export default function Dashboard() {
  const { state, getEvent, getCategory } = useStore();
  const { admin } = useAuth();

  const stats = useMemo(() => {
    const live = state.bookings.filter((b) => b.status !== 'cancelled');
    const revenue = live.reduce((a, b) => a + b.total, 0);
    const tickets = live.reduce((a, b) => a + b.items.reduce((x, i) => x + i.qty, 0), 0);
    const active = state.events.filter((e) => e.status === 'published' && isUpcoming(e.date)).length;

    const today = startOfDay();
    const days = Array.from({ length: 14 }, (_, i) => toISODate(addDays(today, i - 13)));
    const daily = days.map((d) => {
      const day = live.filter((b) => toISODate(new Date(b.createdAt)) === d);
      return { date: fmtDate(d, { day: 'numeric', month: 'short' }), revenue: day.reduce((a, b) => a + b.total, 0), bookings: day.length };
    });
    const last7 = daily.slice(7).reduce((a, x) => a + x.revenue, 0);
    const prev7 = daily.slice(0, 7).reduce((a, x) => a + x.revenue, 0);
    const growth = prev7 ? Math.round(((last7 - prev7) / prev7) * 100) : 0;

    const byCat = state.categories
      .map((c) => ({
        name: c.name.split(' ')[0],
        color: c.color,
        tickets: live.filter((b) => getEvent(b.eventId)?.categoryId === c.id).reduce((a, b) => a + b.items.reduce((x, i) => x + i.qty, 0), 0),
      }))
      .filter((x) => x.tickets > 0);

    const top = state.events
      .filter((e) => e.status === 'published')
      .map((e) => ({ e, revenue: live.filter((b) => b.eventId === e.id).reduce((a, b) => a + b.total, 0) }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return { revenue, tickets, active, count: live.length, daily, growth, byCat, top };
  }, [state, getEvent]);

  return (
    <>
      <PageHeader
        title={`Good to see you, ${admin?.name.split(' ')[0]} 👋`}
        subtitle="Here's what's happening across your events."
        actions={<Link to={`${ADMIN}/events/new`} className="btn btn-primary"><Plus className="size-4" /> Create event</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={IndianRupee} label="Total revenue" value={inrPlain(stats.revenue)} sub={`${stats.growth >= 0 ? '+' : ''}${stats.growth}% vs previous 7 days`} tone="bg-brand-50 text-brand-700" />
        <Kpi icon={Receipt} label="Bookings" value={stats.count} sub="Confirmed & pending" tone="bg-emerald-50 text-emerald-700" />
        <Kpi icon={Ticket} label="Tickets sold (online)" value={stats.tickets} sub="Across all events" tone="bg-amber-50 text-amber-700" />
        <Kpi icon={CalendarRange} label="Active events" value={stats.active} sub={`${state.events.length} events in total`} tone="bg-sky-50 text-sky-700" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Revenue</h3>
              <p className="text-xs text-zinc-500">Last 14 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={stats.daily} margin={{ left: -10, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={compact} tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => [inrPlain(v), 'Revenue']} contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2.5} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold">Tickets by category</h3>
          <p className="mb-4 text-xs text-zinc-500">Online bookings</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.byCat} layout="vertical" margin={{ left: 0, right: 12 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={84} tick={{ fontSize: 12, fill: '#3f3f46' }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f4f4f5' }} contentStyle={{ borderRadius: 12, border: '1px solid #e4e4e7', fontSize: 12 }} />
              <Bar dataKey="tickets" radius={[0, 6, 6, 0]} fill="#8b5cf6" barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-5">
            <h3 className="font-semibold">Recent bookings</h3>
            <Link to={`${ADMIN}/bookings`} className="flex items-center gap-1 text-sm font-semibold text-brand-700">View all <ArrowRight className="size-4" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Booking</th><th>Customer</th><th>Event</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {state.bookings.slice(0, 6).map((b) => (
                  <tr key={b.id}>
                    <td className="font-mono text-xs">{b.id}</td>
                    <td><p className="font-medium">{b.name}</p><p className="text-xs text-zinc-500">{fmtDate(toISODate(new Date(b.createdAt)))}</p></td>
                    <td className="max-w-48 truncate">{getEvent(b.eventId)?.title}</td>
                    <td className="font-semibold">{inrPlain(b.total)}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 font-semibold">Top events</h3>
          <div className="space-y-4">
            {stats.top.map(({ e, revenue }) => {
              const pct = Math.round((totalSold(e) / totalCapacity(e)) * 100);
              return (
                <div key={e.id} className="flex items-center gap-3">
                  <Img src={e.image} alt="" className="size-11 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{e.title}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: getCategory(e.categoryId)?.color || '#7c3aed' }} />
                      </div>
                      <span className="text-xs text-zinc-500">{pct}%</span>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">{compact(revenue)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
