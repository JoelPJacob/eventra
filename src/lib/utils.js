export const cn = (...c) => c.filter(Boolean).join(' ');

export const inr = (n) => (n === 0 ? 'Free' : '₹' + Math.round(n).toLocaleString('en-IN'));
export const inrPlain = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

const pad = (n) => String(n).padStart(2, '0');
export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const daysFromToday = (s) => Math.round((parseDate(s) - startOfDay()) / 864e5);
export const isUpcoming = (s) => daysFromToday(s) >= 0;

export const fmtDate = (s, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parseDate(s).toLocaleDateString('en-IN', opts);
export const fmtLongDate = (s) =>
  fmtDate(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const fmtTime = (t = '00:00') => {
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};
export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
export const relativeDay = (s) => {
  const d = daysFromToday(s);
  return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : fmtDate(s);
};

export const DATE_FILTERS = [
  { id: 'all', label: 'All dates' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'weekend', label: 'This Weekend' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'month', label: 'Next 30 days' },
];

export function matchesDate(s, f) {
  const diff = daysFromToday(s);
  const dow = new Date().getDay();
  switch (f) {
    case 'today': return diff === 0;
    case 'tomorrow': return diff === 1;
    case 'weekend': {
      if (dow === 0) return diff === 0;
      const sat = 6 - dow;
      return diff === sat || diff === sat + 1;
    }
    case 'week': return diff >= 0 && diff < 7;
    case 'month': return diff >= 0 && diff < 30;
    default: return true;
  }
}

export const minPrice = (e) => (e.tickets.length ? Math.min(...e.tickets.map((t) => t.price)) : 0);
export const totalCapacity = (e) => e.tickets.reduce((a, t) => a + t.total, 0);
export const totalSold = (e) => e.tickets.reduce((a, t) => a + t.sold, 0);
export const ticketsLeft = (e) => totalCapacity(e) - totalSold(e);
export const soldPct = (e) => (totalCapacity(e) ? totalSold(e) / totalCapacity(e) : 0);

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
export const newBookingId = () => 'EVT' + Math.floor(100000 + Math.random() * 900000);
export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const initials = (name = '') => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

/* ---------- Pricing ---------- */
// Convenience fee (incl. GST) and per-booking ticket cap come from .env (see src/config.js).
export { FEE_RATE, MAX_PER_BOOKING } from '../config';
import { FEE_RATE } from '../config';
export const COUPONS = {
  EVENTRA20: { label: '20% off, up to ₹500', calc: (s) => Math.min(Math.round(s * 0.2), 500) },
  FIRSTSHOW: { label: 'Flat ₹100 off on orders above ₹499', calc: (s) => (s >= 499 ? 100 : 0) },
};

export function priceBreakdown(items, coupon) {
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const discount = coupon && COUPONS[coupon] ? Math.min(COUPONS[coupon].calc(subtotal), subtotal) : 0;
  const fee = Math.round((subtotal - discount) * FEE_RATE);
  return { subtotal, discount, fee, total: subtotal - discount + fee, count };
}
