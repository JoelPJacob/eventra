import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Ticket, User } from 'lucide-react';
import Img from '../../components/Img';
import StatusBadge from '../../components/StatusBadge';
import { useStore } from '../../store/StoreContext';
import { useUser } from '../../store/UserContext';
import { cn, fmtDate, fmtTime, hoursUntil, inrPlain, isUpcoming } from '../../lib/utils';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function MyBookings() {
  const { state, settings, dispatch, getEvent, getVenue } = useStore();
  const { cancellationHours } = settings.booking;
  const { user, openLogin } = useUser();
  const [tab, setTab] = useState('upcoming');

  if (!user) {
    return (
      <div className="container-x max-w-xl py-20 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600"><User className="size-8" /></span>
        <h1 className="mt-5 text-3xl font-bold">Log in to see your bookings</h1>
        <p className="mt-2 text-zinc-500">Your tickets are saved to your account. Log in with your mobile number to view them.</p>
        <button onClick={() => openLogin()} className="btn btn-primary mt-6 px-8 py-3 text-base">Login / Sign up</button>
      </div>
    );
  }

  const rows = state.bookings
    .filter((b) => b.userId === user.id)
    .map((b) => ({ b, e: getEvent(b.eventId) }))
    .filter((r) => r.e);

  const filtered = rows.filter(({ b, e }) => {
    if (tab === 'cancelled') return b.status === 'cancelled';
    if (b.status === 'cancelled') return false;
    return tab === 'upcoming' ? isUpcoming(e.date) : !isUpcoming(e.date);
  });

  const cancel = (b) => {
    if (window.confirm(`Cancel booking ${b.id}? The ticket amount will be refunded within 5–7 days (convenience fee is non-refundable).`)) {
      dispatch({ type: 'booking/status', id: b.id, status: 'cancelled' });
    }
  };

  return (
    <div className="container-x max-w-4xl py-10 md:py-14">
      <h1 className="text-3xl font-bold md:text-4xl">My bookings</h1>
      <p className="mt-1 text-zinc-500">Tickets booked with +91 {user.phone}</p>

      <div className="mt-6 inline-flex rounded-xl bg-zinc-100 p-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn('rounded-lg px-4 py-2 text-sm font-medium transition', tab === t.id ? 'bg-white shadow-sm' : 'text-zinc-500 hover:text-zinc-800')}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600"><Ticket className="size-7" /></span>
            <p className="mt-4 font-semibold">No {tab} bookings</p>
            <p className="text-sm text-zinc-500">When you book an event, it will show up here.</p>
            <Link to="/events" className="btn btn-primary mt-5">Find events</Link>
          </div>
        )}
        {filtered.map(({ b, e }) => {
          const venue = getVenue(e.venueId);
          const canCancel = b.status !== 'cancelled' && hoursUntil(e) >= cancellationHours;
          return (
            <div key={b.id} className="card flex flex-col overflow-hidden sm:flex-row">
              <Img src={e.image} alt="" className="h-36 w-full object-cover sm:h-auto sm:w-44" />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/events/${e.slug}`} className="font-semibold hover:text-brand-700">{e.title}</Link>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
                      <span className="flex items-center gap-1"><CalendarDays className="size-3.5" /> {fmtDate(e.date)} · {fmtTime(e.time)}</span>
                      <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {venue?.name}</span>
                    </p>
                  </div>
                  <StatusBadge status={!isUpcoming(e.date) && b.status === 'confirmed' ? 'past' : b.status} />
                </div>
                <p className="text-sm text-zinc-600">{b.items.map((i) => `${i.name} × ${i.qty}`).join(', ')} · <b>{inrPlain(b.total)}</b></p>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <Link to={`/booking/${b.id}`} className="btn btn-dark btn-sm">View ticket</Link>
                  {canCancel && <button onClick={() => cancel(b)} className="btn btn-ghost btn-sm text-rose-600 hover:bg-rose-50">Cancel booking</button>}
                  <span className="ml-auto font-mono text-xs text-zinc-400">{b.id}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
