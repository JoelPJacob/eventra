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

export const ADMIN_EMAIL = env.VITE_ADMIN_EMAIL || 'admin@eventra.in';
export const ADMIN_PASSWORD = env.VITE_ADMIN_PASSWORD || 'admin123';
export const ADMIN_NAME = env.VITE_ADMIN_NAME || 'Asha Varghese';

export const FEE_RATE = num(env.VITE_CONVENIENCE_FEE_RATE, 0.05);
export const MAX_PER_BOOKING = num(env.VITE_MAX_TICKETS_PER_BOOKING, 10);
