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
// Fee rate, ticket cap and coupons are configured by the Super Admin (state.settings).
// Defaults come from .env via src/config.js and src/data/settings.js.

/** Discount a coupon gives on a subtotal (0 if it doesn't apply). */
export function couponDiscount(c, subtotal) {
  if (!c || !c.active || subtotal < (c.minOrder || 0)) return 0;
  if (c.expiresOn && daysFromToday(c.expiresOn) < 0) return 0;
  const d = c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : c.value;
  return Math.min(c.type === 'percent' && c.maxDiscount ? Math.min(d, c.maxDiscount) : d, subtotal);
}

/** Human description of a coupon, e.g. "20% off, up to ₹500". */
export function couponLabel(c) {
  const main = c.type === 'percent' ? `${c.value}% off${c.maxDiscount ? `, up to ${inrPlain(c.maxDiscount)}` : ''}` : `Flat ${inrPlain(c.value)} off`;
  return main + (c.minOrder ? ` on orders above ${inrPlain(c.minOrder)}` : '');
}

export const findCoupon = (coupons, code) => coupons.find((c) => c.code === String(code || '').trim().toUpperCase());

/** items: [{ price, qty }], coupon: coupon object or null, feeRate: e.g. 0.05 */
export function priceBreakdown(items, coupon, feeRate) {
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const discount = couponDiscount(coupon, subtotal);
  const fee = Math.round((subtotal - discount) * feeRate);
  return { subtotal, discount, fee, total: subtotal - discount + fee, count };
}

/** Event start as a Date (local time). */
export const eventStart = (e) => {
  const d = parseDate(e.date);
  const [h, m] = (e.time || '00:00').split(':').map(Number);
  d.setHours(h, m);
  return d;
};
export const hoursUntil = (e) => (eventStart(e) - Date.now()) / 36e5;
