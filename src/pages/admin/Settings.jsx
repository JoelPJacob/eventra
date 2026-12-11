import { useState } from 'react';
import { Building2, CircleCheck, Pencil, Plus, RotateCcw, Ticket, TicketPercent, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import Toggle from '../../components/Toggle';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { cn, couponLabel, fmtDate, uid } from '../../lib/utils';

const NEW_COUPON = { id: '', code: '', type: 'percent', value: 10, maxDiscount: 0, minOrder: 0, expiresOn: '', active: true };

function SaveBar({ dirty, onSave, saved }) {
  return (
    <div className="mt-5 flex items-center justify-end gap-3">
      {saved && !dirty && <span className="flex items-center gap-1.5 text-sm text-emerald-600"><CircleCheck className="size-4" /> Saved</span>}
      <button onClick={onSave} disabled={!dirty} className="btn btn-primary">Save</button>
    </div>
  );
}

export default function AdminSettings() {
  const { settings, dispatch } = useStore();
  const [company, setCompany] = useState(settings.company);
  const [booking, setBooking] = useState(settings.booking);
  const [saved, setSaved] = useState({});
  const [coupon, setCoupon] = useState(null);
  const [couponErr, setCouponErr] = useState('');
  const [bookingErr, setBookingErr] = useState('');

  const save = (section, value) => {
    dispatch({ type: 'settings/save', section, value });
    setSaved((s) => ({ ...s, [section]: true }));
  };
  const companyDirty = JSON.stringify(company) !== JSON.stringify(settings.company);
  const bookingDirty = JSON.stringify(booking) !== JSON.stringify(settings.booking);

  const saveBooking = () => {
    const b = { ...booking, feeRate: Number(booking.feeRate), maxPerBooking: Number(booking.maxPerBooking), cancellationHours: Number(booking.cancellationHours) };
    if (!(b.feeRate >= 0 && b.feeRate <= 0.3)) return setBookingErr('Convenience fee must be between 0% and 30%');
    if (!(b.maxPerBooking >= 1 && b.maxPerBooking <= 50)) return setBookingErr('Max tickets must be between 1 and 50');
    if (!(b.cancellationHours >= 0 && b.cancellationHours <= 720)) return setBookingErr('Cancellation window must be between 0 and 720 hours');
    setBookingErr('');
    setBooking(b);
    save('booking', b);
  };

  const saveCoupon = () => {
    const c = { ...coupon, code: coupon.code.trim().toUpperCase(), value: Number(coupon.value), maxDiscount: Number(coupon.maxDiscount) || 0, minOrder: Number(coupon.minOrder) || 0 };
    if (!/^[A-Z0-9]{3,20}$/.test(c.code)) return setCouponErr('Code: 3–20 letters or numbers, no spaces');
    if (settings.coupons.some((x) => x.code === c.code && x.id !== c.id)) return setCouponErr('That code already exists');
    if (!(c.value > 0) || (c.type === 'percent' && c.value > 100)) return setCouponErr(c.type === 'percent' ? 'Percentage must be 1–100' : 'Amount must be more than 0');
    const list = c.id ? settings.coupons.map((x) => (x.id === c.id ? c : x)) : [...settings.coupons, { ...c, id: uid('cp_') }];
    dispatch({ type: 'settings/save', section: 'coupons', value: list });
    setCoupon(null);
  };
  const setCouponList = (list) => dispatch({ type: 'settings/save', section: 'coupons', value: list });

  const reset = () => {
    if (window.confirm('Reset all events, bookings, venues and categories to the original demo data? Customer accounts are deleted too. Team accounts and platform settings are kept.')) dispatch({ type: 'reset' });
  };

  const cField = (k, label, { wide, ...props } = {}) => (
    <div className={wide ? 'md:col-span-2' : ''}>
      <label className="label">{label}</label>
      <input value={company[k]} onChange={(e) => { setCompany({ ...company, [k]: e.target.value }); setSaved((s) => ({ ...s, company: false })); }} className="input" {...props} />
    </div>
  );

  return (
    <>
      <PageHeader title="Settings" subtitle="Company details, booking rules, coupons and demo data" />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h3 className="mb-1 flex items-center gap-2 font-semibold"><Building2 className="size-5 text-brand-600" /> Company &amp; contact</h3>
          <p className="mb-5 text-sm text-zinc-500">Shown in the footer and filled into the policy pages.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {cField('legalName', 'Registered company name', { wide: true })}
            {cField('supportEmail', 'Support email', { type: 'email' })}
            {cField('supportPhone', 'Support phone', { type: 'tel' })}
            {cField('address', 'Registered address', { wide: true })}
            {cField('website', 'Website URL', { type: 'url' })}
            {cField('gstin', 'GSTIN', { placeholder: 'e.g. 32ABCDE1234F1Z5', maxLength: 15 })}
            {cField('grievanceOfficer', 'Grievance officer name', { wide: true })}
          </div>
          <SaveBar dirty={companyDirty} saved={saved.company} onSave={() => save('company', company)} />
        </section>

        <section className="card p-6">
          <h3 className="mb-1 flex items-center gap-2 font-semibold"><Ticket className="size-5 text-brand-600" /> Booking rules</h3>
          <p className="mb-5 text-sm text-zinc-500">Applied at checkout and in customers' My bookings.</p>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
              <div>
                <p className="text-sm font-semibold">Accept bookings</p>
                <p className="text-xs text-zinc-500">Turn off to pause all ticket sales (for maintenance or an emergency).</p>
              </div>
              <Toggle label="Accept bookings" checked={booking.bookingsOpen} onChange={(v) => setBooking({ ...booking, bookingsOpen: v })} />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="label">Convenience fee (%)</label>
                <input type="number" min={0} max={30} step={0.5} value={Math.round(booking.feeRate * 1000) / 10} onChange={(e) => setBooking({ ...booking, feeRate: Number(e.target.value) / 100 })} className="input" />
              </div>
              <div>
                <label className="label">Max tickets / booking</label>
                <input type="number" min={1} max={50} value={booking.maxPerBooking} onChange={(e) => setBooking({ ...booking, maxPerBooking: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Cancel up to (hours before)</label>
                <input type="number" min={0} max={720} value={booking.cancellationHours} onChange={(e) => setBooking({ ...booking, cancellationHours: e.target.value })} className="input" />
              </div>
            </div>
            {bookingErr && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{bookingErr}</p>}
          </div>
          <SaveBar dirty={bookingDirty} saved={saved.booking} onSave={saveBooking} />
        </section>

        <section className="card p-6 xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-semibold"><TicketPercent className="size-5 text-brand-600" /> Coupons</h3>
              <p className="text-sm text-zinc-500">Discount codes customers can apply at checkout. Changes apply immediately.</p>
            </div>
            <button onClick={() => { setCouponErr(''); setCoupon({ ...NEW_COUPON }); }} className="btn btn-outline"><Plus className="size-4" /> New coupon</button>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="table-base">
              <thead><tr><th>Code</th><th>Offer</th><th>Expires</th><th>Active</th><th className="text-right">Actions</th></tr></thead>
              <tbody>
                {settings.coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="font-mono font-semibold">{c.code}</td>
                    <td className="text-zinc-600">{couponLabel(c)}</td>
                    <td className="text-zinc-500">{c.expiresOn ? fmtDate(c.expiresOn, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never'}</td>
                    <td><Toggle label={`${c.code} active`} checked={c.active} onChange={(v) => setCouponList(settings.coupons.map((x) => (x.id === c.id ? { ...x, active: v } : x)))} /></td>
                    <td className="text-right">
                      <button onClick={() => { setCouponErr(''); setCoupon(c); }} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" title="Edit"><Pencil className="size-4" /></button>
                      <button onClick={() => window.confirm(`Delete coupon ${c.code}?`) && setCouponList(settings.coupons.filter((x) => x.id !== c.id))} className="rounded-lg p-2 text-zinc-500 hover:bg-rose-50 hover:text-rose-600" title="Delete"><Trash2 className="size-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!settings.coupons.length && <p className="px-4 py-6 text-center text-sm text-zinc-500">No coupons yet.</p>}
          </div>
        </section>

        <section className="card border-rose-200 p-6 xl:col-span-2">
          <h3 className="mb-1 flex items-center gap-2 font-semibold"><RotateCcw className="size-5 text-rose-600" /> Reset demo data</h3>
          <p className="text-sm text-zinc-500">
            Restores the original dummy events, venues, categories and bookings, and deletes customer accounts. Team accounts, payment settings, policies and these settings are kept.
          </p>
          <button onClick={reset} className="btn btn-danger mt-4">Reset demo data</button>
        </section>
      </div>

      <Modal
        open={!!coupon}
        onClose={() => setCoupon(null)}
        title={coupon?.id ? `Edit ${coupon.code}` : 'New coupon'}
        footer={<><button onClick={() => setCoupon(null)} className="btn btn-outline">Cancel</button><button onClick={saveCoupon} className="btn btn-primary">Save coupon</button></>}
      >
        {coupon && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Code</label><input value={coupon.code} onChange={(e) => setCoupon({ ...coupon, code: e.target.value.toUpperCase() })} className="input font-mono uppercase" placeholder="DIWALI25" /></div>
            <div>
              <label className="label">Type</label>
              <Select aria-label="Coupon type" value={coupon.type} onChange={(type) => setCoupon({ ...coupon, type })} options={[{ value: 'percent', label: 'Percentage off' }, { value: 'flat', label: 'Flat amount off' }]} />
            </div>
            <div><label className="label">{coupon.type === 'percent' ? 'Discount (%)' : 'Discount (₹)'}</label><input type="number" min={1} value={coupon.value} onChange={(e) => setCoupon({ ...coupon, value: e.target.value })} className="input" /></div>
            <div className={cn(coupon.type !== 'percent' && 'opacity-50')}>
              <label className="label">Max discount (₹, 0 = no cap)</label>
              <input type="number" min={0} disabled={coupon.type !== 'percent'} value={coupon.maxDiscount} onChange={(e) => setCoupon({ ...coupon, maxDiscount: e.target.value })} className="input" />
            </div>
            <div><label className="label">Minimum order (₹)</label><input type="number" min={0} value={coupon.minOrder} onChange={(e) => setCoupon({ ...coupon, minOrder: e.target.value })} className="input" /></div>
            <div><label className="label">Expires on (optional)</label><input type="date" value={coupon.expiresOn} onChange={(e) => setCoupon({ ...coupon, expiresOn: e.target.value })} className="input" /></div>
            <label className="flex items-center justify-between gap-4 rounded-xl border p-3 sm:col-span-2">
              <span className="text-sm font-semibold">Active</span>
              <Toggle label="Coupon active" checked={coupon.active} onChange={(active) => setCoupon({ ...coupon, active })} />
            </label>
            {couponErr && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 sm:col-span-2">{couponErr}</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
