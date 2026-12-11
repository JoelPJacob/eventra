import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import StatusBadge from '../../components/StatusBadge';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { cn, fmtDate, fmtDateTime, fmtTime, inrPlain } from '../../lib/utils';

const STATUSES = ['all', 'confirmed', 'pending', 'cancelled'];

function exportCsv(rows, getEvent) {
  const data = [
    ['Booking ID', 'Event', 'Name', 'Email', 'Phone', 'Tickets', 'Subtotal', 'Discount', 'Fee', 'Total', 'Payment', 'Gateway', 'Payment ref', 'Status', 'Booked at'],
    ...rows.map((b) => [
      b.id, getEvent(b.eventId)?.title, b.name, b.email, b.phone,
      b.items.map((i) => `${i.name} x${i.qty}`).join('; '),
      b.subtotal, b.discount, b.fee, b.total, b.paymentMethod, b.payment?.gateway, b.payment?.paymentId, b.status, b.createdAt,
    ]),
  ];
  // Quote every cell, and prefix values that start with = + - @ (or tab/CR) with '
  // so spreadsheet apps don't run customer-entered text as a formula (CSV injection).
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = data.map((r) => r.map(cell).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `eventra-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function AdminBookings() {
  const { state, dispatch, getEvent, getVenue } = useStore();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [eventId, setEventId] = useState('');
  const [openId, setOpenId] = useState(null);

  const list = state.bookings.filter((b) => {
    if (status !== 'all' && b.status !== status) return false;
    if (eventId && b.eventId !== eventId) return false;
    return !q || `${b.id} ${b.name} ${b.email} ${b.phone}`.toLowerCase().includes(q.toLowerCase());
  });
  const revenue = list.filter((b) => b.status !== 'cancelled').reduce((a, b) => a + b.total, 0);
  const open = openId && state.bookings.find((b) => b.id === openId);
  const openEvent = open && getEvent(open.eventId);

  const setBookingStatus = (id, s) => dispatch({ type: 'booking/status', id, status: s });

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle={`${list.length} bookings · ${inrPlain(revenue)} revenue (excluding cancelled)`}
        actions={<button onClick={() => exportCsv(list, getEvent)} className="btn btn-outline"><Download className="size-4" /> Export CSV</button>}
      />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
          <div className="relative md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ID, name, email, phone…" className="input pl-9" />
          </div>
          <Select
            aria-label="Filter by event"
            value={eventId}
            onChange={setEventId}
            options={[{ value: '', label: 'All events' }, ...state.events.map((e) => ({ value: e.id, label: e.title }))]}
            className="md:w-64"
          />
          <div className="flex rounded-xl bg-zinc-100 p-1 md:ml-auto">
            {STATUSES.map((s) => (
              <button key={s} onClick={() => setStatus(s)} className={cn('rounded-lg px-3 py-1.5 text-sm font-medium capitalize', status === s ? 'bg-white shadow-sm' : 'text-zinc-500')}>{s}</button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Booking ID</th><th>Customer</th><th>Event</th><th>Tickets</th><th>Amount</th><th>Booked</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} onClick={() => setOpenId(b.id)} className="cursor-pointer hover:bg-zinc-50/80">
                  <td className="font-mono text-xs font-semibold">{b.id}</td>
                  <td><p className="font-medium">{b.name}</p><p className="text-xs text-zinc-500">{b.email}</p></td>
                  <td className="max-w-56 truncate">{getEvent(b.eventId)?.title || '—'}</td>
                  <td className="text-zinc-600">{b.items.reduce((a, i) => a + i.qty, 0)}</td>
                  <td className="font-semibold">{inrPlain(b.total)}</td>
                  <td className="whitespace-nowrap text-zinc-500">{fmtDateTime(b.createdAt)}</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={7} className="py-14 text-center text-zinc-500">No bookings found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open ? `Booking ${open.id}` : ''}
        footer={
          open && (
            <>
              {open.status !== 'cancelled' && <button onClick={() => setBookingStatus(open.id, 'cancelled')} className="btn btn-outline text-rose-600">Cancel booking</button>}
              {open.status !== 'confirmed' && <button onClick={() => setBookingStatus(open.id, 'confirmed')} className="btn btn-primary">Mark confirmed</button>}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge status={open.status} />
              <span className="text-zinc-500">{fmtDateTime(open.createdAt)}</span>
            </div>
            <div className="rounded-xl bg-zinc-50 p-4">
              <p className="font-semibold">{openEvent?.title}</p>
              {openEvent && <p className="text-zinc-500">{fmtDate(openEvent.date)} · {fmtTime(openEvent.time)} · {getVenue(openEvent.venueId)?.name}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-xs text-zinc-400">Customer</p><p className="font-medium">{open.name}</p></div>
              <div><p className="text-xs text-zinc-400">Phone</p><p className="font-medium">{open.phone}</p></div>
              <div className="col-span-2"><p className="text-xs text-zinc-400">Email</p><p className="font-medium">{open.email}</p></div>
            </div>
            <div className="space-y-2 border-t pt-4">
              {open.items.map((i) => (
                <div key={i.ticketId} className="flex justify-between"><span>{i.name} × {i.qty}</span><span>{inrPlain(i.price * i.qty)}</span></div>
              ))}
              {open.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount ({open.coupon})</span><span>−{inrPlain(open.discount)}</span></div>}
              <div className="flex justify-between text-zinc-500"><span>Convenience fee</span><span>{inrPlain(open.fee)}</span></div>
              <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total ({open.paymentMethod})</span><span>{inrPlain(open.total)}</span></div>
              {open.payment?.gateway && open.payment.gateway !== 'none' && (
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Gateway: {{ razorpay: 'Razorpay', stripe: 'Stripe' }[open.payment.gateway] || 'Demo'}{open.payment.simulated && ' · simulated'}{open.payment.mode && ` (${open.payment.mode})`}</span>
                  <span className="font-mono">{open.payment.paymentId || '—'}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
