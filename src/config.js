/*
 * Central app configuration, read from Vite env vars (.env / .env.local).
 * See .env.example for every variable. Only VITE_* vars reach the browser.
 *
 * NOTE: everything here is compiled into the public JS bundle, so nothing
 * here is truly secret. Real admin auth must move server-side (PLAN.md Phase 2).
 */
const env = import.meta.env;

const num = (v, fallback) => {
  const n = Number(v);
  return v === undefined || v === '' || Number.isNaN(n) ? fallback : n;
};
const slug = (v, fallback) => (v || fallback).replace(/^\/+|\/+$/g, '');

export const APP_NAME = env.VITE_APP_NAME || 'Eventra';
export const SITE_URL = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
export const DEFAULT_CITY = env.VITE_DEFAULT_CITY || 'Kochi';

/** URL segment of the admin panel, e.g. "admin" → /admin. Change it to keep the panel's address private. */
export const ADMIN_PATH = slug(env.VITE_ADMIN_PATH, 'admin');
export const ADMIN = `/${ADMIN_PATH}`;

/**
 * Owner account: the built-in Super Admin. It always has full access and can't be
 * deleted or demoted from the panel. Other staff accounts are created in Admin → Team.
 */
export const ADMIN_EMAIL = env.VITE_ADMIN_EMAIL || 'admin@eventra.in';
export const ADMIN_PASSWORD = env.VITE_ADMIN_PASSWORD || 'admin123';
export const ADMIN_NAME = env.VITE_ADMIN_NAME || 'Asha Varghese';

/*
 * The values below are only the first-run DEFAULTS. After that, the Super Admin edits
 * them in Admin → Settings / Payments, and the saved values live in the store.
 */
export const FEE_RATE = num(env.VITE_CONVENIENCE_FEE_RATE, 0.05);
export const MAX_PER_BOOKING = num(env.VITE_MAX_TICKETS_PER_BOOKING, 10);

/** Razorpay public key id (rzp_test_… / rzp_live_…). Never put the key SECRET in a VITE_ variable. */
export const RAZORPAY_KEY_ID = (env.VITE_RAZORPAY_KEY_ID || '').trim();

/** Stripe publishable key (pk_test_… / pk_live_…). The SECRET key (sk_…) belongs on the server only. */
export const STRIPE_PUBLISHABLE_KEY = (env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();

/** Backend base URL (Phase 2), e.g. https://api.eventra.in. Empty = no backend (prototype mode). */
export const API_URL = (env.VITE_API_URL || '').replace(/\/+$/, '');
