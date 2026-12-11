/*
 * Stripe (https://docs.stripe.com/payments/accept-a-payment-deferred).
 *
 * Checkout uses the Payment Element in "deferred intent" mode: Stripe's own secure form is shown
 * with only the publishable key, and card details are validated by Stripe in the browser.
 * Charging needs a PaymentIntent, which can only be created with the SECRET key on a server:
 *
 *   POST {VITE_API_URL}/payments/stripe/intent  { amount, currency, metadata } → { clientSecret }
 *
 * With no backend (Phase 1), test mode records a simulated payment after Stripe validates the
 * form; live mode refuses to pay. Bookings must be confirmed from the payment_intent.succeeded
 * webhook (STRIPE_WEBHOOK_SECRET) once the backend exists.
 */
import { API_URL } from '../config';

const SRC = 'https://js.stripe.com/v3/';
let loading;
const instances = {};

export const STRIPE_KEY_PATTERN = /^pk_(test|live)_[A-Za-z0-9]{10,}$/;

function loadScript() {
  if (window.Stripe) return Promise.resolve(window.Stripe);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = () => (window.Stripe ? resolve(window.Stripe) : reject(new Error('Stripe failed to load')));
    s.onerror = () => {
      loading = undefined;
      s.remove();
      reject(new Error('Could not reach Stripe. Check your internet connection.'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** Stripe instance for a publishable key (cached). */
export async function getStripe(publishableKey) {
  const Stripe = await loadScript();
  instances[publishableKey] ??= Stripe(publishableKey);
  return instances[publishableKey];
}

/** Brand styling for Stripe Elements. */
export const STRIPE_APPEARANCE = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#7c3aed',
    colorText: '#18181b',
    colorDanger: '#e11d48',
    borderRadius: '12px',
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    spacingUnit: '4px',
  },
  rules: { '.Input': { boxShadow: 'none', borderColor: '#d4d4d8' }, '.Input:focus': { borderColor: '#8b5cf6', boxShadow: '0 0 0 4px rgba(124,58,237,.15)' } },
};
export const STRIPE_FONTS = [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&display=swap' }];

/** Asks the backend for a PaymentIntent. Returns null when there is no backend (Phase 1). */
export async function createStripeIntent({ amount, currency = 'inr', metadata }) {
  if (!API_URL) return null;
  const res = await fetch(`${API_URL}/payments/stripe/intent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ amount: Math.round(amount * 100), currency, metadata }),
  });
  if (!res.ok) throw new Error('Could not start the payment. Please try again.');
  const { clientSecret } = await res.json();
  return clientSecret;
}
