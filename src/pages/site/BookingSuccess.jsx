import { Link, useParams } from 'react-router-dom';
import { CalendarDays, CircleCheck, Clock, MapPin, Printer, Ticket } from 'lucide-react';
import Img from '../../components/Img';
import FakeQR from '../../components/FakeQR';
import StatusBadge from '../../components/StatusBadge';
import { useStore } from '../../store/StoreContext';
import { fmtDateTime, fmtLongDate, fmtTime, inrPlain } from '../../lib/utils';
import NotFound from './NotFound';

export default function BookingSuccess() {
  const { id } = useParams();
  const { getBooking, getEvent, getVenue } = useStore();
  const b = getBooking(id);
  const e = b && getEvent(b.eventId);
  if (!b || !e) return <NotFound />;
  const venue = getVenue(e.venueId);
  const count = b.items.reduce((a, i) => a + i.qty, 0);

  return (
    <div className="container-x max-w-3xl py-10 md:py-14">
      {b.status === 'confirmed' && (
        <div className="mb-8 text-center animate-fade-up print:hidden">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CircleCheck className="size-9" />
          </span>
          <h1 className="mt-4 text-3xl font-bold">You're going! 🎉</h1>
          <p className="mt-1 text-zinc-500">Booking confirmed. A copy of your ticket has been sent to {b.email}.</p>
        </div>
      )}

      {/* Ticket */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-zinc-200">
        <div className="relative h-40 overflow-hidden">
          <Img src={e.image} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-zinc-950/90 to-zinc-950/10" />
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <p className="text-xs font-semibold tracking-widest text-white/70 uppercase">E-ticket</p>
            <h2 className="text-2xl font-bold leading-tight">{e.title}</h2>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto]">
          <div className="space-y-3 text-sm">
            <p className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-600" /> {fmtLongDate(e.date)}</p>
            <p className="flex items-center gap-2"><Clock className="size-4 text-brand-600" /> {fmtTime(e.time)} · {e.duration}</p>
            <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" /> {venue?.name}, {venue?.address}</p>
            <p className="flex items-center gap-2"><Ticket className="size-4 text-brand-600" /> {b.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <FakeQR value={b.id} />
            <p className="font-mono text-sm font-semibold tracking-wider">{b.id}</p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -left-4 -top-4 size-8 rounded-full bg-zinc-50" />
          <div className="absolute -right-4 -top-4 size-8 rounded-full bg-zinc-50" />
          <div className="mx-6 border-t-2 border-dashed" />
        </div>

        <div className="grid gap-4 p-6 text-sm sm:grid-cols-4">
          <div><p className="text-xs text-zinc-400">Name</p><p className="font-semibold">{b.name}</p></div>
          <div><p className="text-xs text-zinc-400">Tickets</p><p className="font-semibold">{count}</p></div>
          <div><p className="text-xs text-zinc-400">Amount paid</p><p className="font-semibold">{inrPlain(b.total)} <span className="font-normal text-zinc-400">via {b.paymentMethod}</span></p></div>
          <div><p className="text-xs text-zinc-400">Status</p><StatusBadge status={b.status} /></div>
          <p className="text-xs text-zinc-400 sm:col-span-4">
            Booked on {fmtDateTime(b.createdAt)}
            {b.payment?.paymentId && <> · Payment ref <span className="font-mono">{b.payment.paymentId}</span></>} · Show this QR at the entry gate.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
        <button onClick={() => window.print()} className="btn btn-outline"><Printer className="size-4" /> Print / Save PDF</button>
        <Link to="/my-bookings" className="btn btn-dark">My bookings</Link>
        <Link to="/events" className="btn btn-primary">Discover more events</Link>
      </div>
    </div>
  );
}
