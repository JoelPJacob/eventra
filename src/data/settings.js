/*
 * Platform configuration managed by the Super Admin (Admin → Settings, Payments, Policies).
 * Stored in the app store as `state.settings`. These are the first-run defaults; values
 * from .env (src/config.js) seed the matching fields.
 */
import { FEE_RATE, MAX_PER_BOOKING, RAZORPAY_KEY_ID, SITE_URL, STRIPE_PUBLISHABLE_KEY } from '../config';
import { LEGAL_DOCS } from './legal';

export function defaultSettings() {
  const now = new Date().toISOString();
  return {
    company: {
      legalName: 'Eventra Entertainment Pvt. Ltd.',
      supportEmail: 'support@eventra.in',
      supportPhone: '+91 484 400 1234',
      address: '4th Floor, Infopark Phase 1, Kakkanad, Kochi, Kerala 682042',
      gstin: '',
      grievanceOfficer: 'Grievance Officer',
      website: SITE_URL,
    },
    booking: {
      bookingsOpen: true,
      feeRate: FEE_RATE,
      maxPerBooking: MAX_PER_BOOKING,
      cancellationHours: 48,
    },
    coupons: [
      { id: 'cp_eventra20', code: 'EVENTRA20', type: 'percent', value: 20, maxDiscount: 500, minOrder: 0, expiresOn: '', active: true },
      { id: 'cp_firstshow', code: 'FIRSTSHOW', type: 'flat', value: 100, maxDiscount: 0, minOrder: 499, expiresOn: '', active: true },
    ],
    payments: {
      // Active gateway: 'demo' | 'razorpay' | 'stripe'
      provider: RAZORPAY_KEY_ID ? 'razorpay' : STRIPE_PUBLISHABLE_KEY ? 'stripe' : 'demo',
      mode: /_live_/.test(RAZORPAY_KEY_ID || STRIPE_PUBLISHABLE_KEY) ? 'live' : 'test',
      keyId: RAZORPAY_KEY_ID, // Razorpay key id
      stripeKey: STRIPE_PUBLISHABLE_KEY, // Stripe publishable key
      merchantName: 'Eventra',
      methods: { upi: true, card: true, netbanking: true, wallet: true },
    },
    legal: Object.fromEntries(LEGAL_DOCS.map((d) => [d.id, { title: d.title, body: d.template, updatedAt: now }])),
  };
}

/** Fills in any settings added since the data was saved (older browsers). */
export function mergeSettings(saved) {
  const def = defaultSettings();
  if (!saved) return def;
  return {
    company: { ...def.company, ...saved.company },
    booking: { ...def.booking, ...saved.booking },
    coupons: saved.coupons || def.coupons,
    payments: { ...def.payments, ...saved.payments, methods: { ...def.payments.methods, ...saved.payments?.methods } },
    legal: { ...def.legal, ...saved.legal },
  };
}
