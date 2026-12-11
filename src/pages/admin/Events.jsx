import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import Img from '../../components/Img';
import Select from '../../components/Select';
import StatusBadge from '../../components/StatusBadge';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { cn, fmtDate, fmtTime, inrPlain, isUpcoming, totalCapacity, totalSold } from '../../lib/utils';
import { ADMIN } from '../../config';

export default function AdminEvents() {
  const { state, dispatch, getCategory } = useStore();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [cat, setCat] = useState('');

  const list = state.events
    .filter((e) => {
      if (status === 'past') { if (isUpcoming(e.date)) return false; }
      else if (status !== 'all' && e.status !== status) return false;
      if (cat && e.categoryId !== cat) return false;
      return !q || `${e.title} ${e.city}`.toLowerCase().includes(q.toLowerCase());
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const remove = (e) => {
    const hasBookings = state.bookings.some((b) => b.eventId === e.id);
    if (hasBookings) return alert('This event has bookings. Set it to Draft instead of deleting it.');
    if (window.confirm(`Delete "${e.title}"? This cannot be undone.`)) dispatch({ type: 'event/delete', id: e.id });
  };
  const toggle = (e, patch) => dispatch({ type: 'event/save', event: { ...e, ...patch } });

  return (
    <>
      <PageHeader
        title="Events"
        subtitle={`${state.events.length} events · ${state.events.filter((e) => e.status === 'published').length} published`}
        actions={<Link to={`${ADMIN}/events/new`} className="btn btn-primary"><Plus className="size-4" /> New event</Link>}
      />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
          <div className="relative md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events…" className="input pl-9" />
          </div>
          <Select
            aria-label="Filter by category"
            value={cat}
            onChange={setCat}
            options={[{ value: '', label: 'All categories' }, ...state.categories.map((c) => ({ value: c.id, label: c.name }))]}
            className="md:w-48"
          />
          <div className="flex rounded-xl bg-zinc-100 p-1 md:ml-auto">
            {['all', 'published', 'draft', 'past'].map((s) => (
              <button key={s} onClick={() => setStatus(s)} className={cn('rounded-lg px-3 py-1.5 text-sm font-medium capitalize', status === s ? 'bg-white shadow-sm' : 'text-zinc-500')}>{s}</button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Event</th><th>Date</th><th>Sales</th><th>Revenue</th><th>Status</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {list.map((e) => {
                const sold = totalSold(e), cap = totalCapacity(e);
                const revenue = e.tickets.reduce((a, t) => a + t.sold * t.price, 0);
                const c = getCategory(e.categoryId);
                return (
                  <tr key={e.id} className="hover:bg-zinc-50/60">
                    <td>
                      <div className="flex items-center gap-3">
                        <Img src={e.image} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-semibold">
                            <span className="max-w-64 truncate">{e.title}</span>
                            {e.featured && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />}
                          </p>
                          <p className="text-xs text-zinc-500">
                            <span style={{ color: c?.color }}>{c?.name}</span> · {e.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">
                      <p>{fmtDate(e.date)}</p>
                      <p className="text-xs text-zinc-500">{fmtTime(e.time)}</p>
                    </td>
                    <td className="min-w-36">
                      <p className="text-xs text-zinc-500">{sold.toLocaleString('en-IN')} / {cap.toLocaleString('en-IN')}</p>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${cap ? (sold / cap) * 100 : 0}%` }} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap font-semibold">{inrPlain(revenue)}</td>
                    <td>
                      <button onClick={() => toggle(e, { status: e.status === 'published' ? 'draft' : 'published' })} title="Toggle publish">
                        <StatusBadge status={isUpcoming(e.date) ? e.status : 'past'} />
                      </button>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button onClick={() => toggle(e, { featured: !e.featured })} title={e.featured ? 'Unfeature' : 'Feature on home'} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100">
                          <Star className={cn('size-4', e.featured && 'fill-amber-400 text-amber-400')} />
                        </button>
                        <Link to={`/events/${e.slug}`} target="_blank" title="View" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"><Eye className="size-4" /></Link>
                        <Link to={`${ADMIN}/events/${e.id}/edit`} title="Edit" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"><Pencil className="size-4" /></Link>
                        <button onClick={() => remove(e)} title="Delete" className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!list.length && (
                <tr><td colSpan={6} className="py-14 text-center text-zinc-500">No events found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
