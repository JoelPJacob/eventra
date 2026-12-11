/*
 * Razorpay Standard Checkout (https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/).
 *
 * Phase 1 (no backend): checkout opens with the public key id and the amount only.
 * The payment id Razorpay returns is saved on the booking, but nothing verifies it.
 * Before taking real money (live mode), Phase 2 must:
 *   1. create an order on the server (POST /v1/orders, with the key SECRET) and pass order_id here;
 *   2. verify razorpay_signature on the server (HMAC-SHA256 of order_id|payment_id);
 *   3. confirm bookings from the payment.captured webhook (RAZORPAY_WEBHOOK_SECRET).
 */
const SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loading;

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('Razorpay failed to load')));
    s.onerror = () => {
      loading = undefined;
      s.remove();
      reject(new Error('Could not reach Razorpay. Check your internet connection.'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export const KEY_PATTERN = /^rzp_(test|live)_[A-Za-z0-9]{6,}$/;

/** Our method ids → Razorpay `prefill.method` values. */
export const RZP_METHOD = { UPI: 'upi', Card: 'card', 'Net Banking': 'netbanking', Wallet: 'wallet' };

/**
 * Opens Razorpay checkout. Resolves with { paymentId } on success. When the customer closes
 * the window it rejects with the last failure reason, or Error('dismissed') if nothing failed.
 * (After a failed attempt Razorpay stays open so the customer can retry.)
 */
export async function payWithRazorpay({ keyId, amount, name, description, prefill, notes, method }) {
  const Razorpay = await loadRazorpay();
  return new Promise((resolve, reject) => {
    let lastError = '';
    const rzp = new Razorpay({
      key: keyId,
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      name,
      description,
      image: `${window.location.origin}/android-chrome-192x192.png`,
      prefill: { ...prefill, method: RZP_METHOD[method] },
      notes,
      theme: { color: '#7C3AED' },
      handler: (res) => resolve({ paymentId: res.razorpay_payment_id, orderId: res.razorpay_order_id || '', signature: res.razorpay_signature || '' }),
      modal: { ondismiss: () => reject(new Error(lastError || 'dismissed')), confirm_close: true },
    });
    rzp.on('payment.failed', (r) => { lastError = r.error?.description || 'Payment failed. Please try again.'; });
    rzp.open();
  });
}
