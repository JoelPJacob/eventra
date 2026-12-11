import { useEffect, useRef, useState } from 'react';
import { CircleAlert, LoaderCircle } from 'lucide-react';
import { STRIPE_APPEARANCE, STRIPE_FONTS, getStripe } from '../lib/stripe';

/*
 * Stripe Payment Element (deferred intent). Renders Stripe's secure payment form.
 *   controller: a ref; receives { stripe, elements } once the form is ready (used to submit / confirm).
 *   amount: in rupees; the form updates when it changes.
 */
export default function StripePaymentElement({ publishableKey, amount, currency = 'inr', controller, onReadyChange }) {
  const mount = useRef(null);
  const els = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let element;
    setStatus('loading');
    setError('');
    (async () => {
      try {
        const stripe = await getStripe(publishableKey);
        if (cancelled) return;
        const elements = stripe.elements({
          mode: 'payment',
          amount: Math.max(50, Math.round(amount * 100)),
          currency,
          appearance: STRIPE_APPEARANCE,
          fonts: STRIPE_FONTS,
        });
        element = elements.create('payment', { layout: { type: 'accordion', defaultCollapsed: false, radios: true } });
        element.on('ready', () => {
          if (cancelled) return;
          setStatus('ready');
          if (controller) controller.current = { stripe, elements };
          onReadyChange?.(true);
        });
        element.on('loaderror', (ev) => {
          if (cancelled) return;
          setStatus('error');
          setError(ev.error?.message || 'Stripe could not load the payment form. Check the publishable key.');
          onReadyChange?.(false);
        });
        element.mount(mount.current);
        els.current = elements;
      } catch (e) {
        if (!cancelled) { setStatus('error'); setError(e.message); }
      }
    })();
    return () => {
      cancelled = true;
      if (controller) controller.current = null;
      onReadyChange?.(false);
      element?.destroy();
      els.current = null;
    };
    // Re-create only when the key or currency changes; amount is updated below.
  }, [publishableKey, currency]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    els.current?.update({ amount: Math.max(50, Math.round(amount * 100)) });
  }, [amount]);

  return (
    <div>
      {status === 'loading' && (
        <p className="flex items-center gap-2 py-6 text-sm text-zinc-500"><LoaderCircle className="size-4 animate-spin" /> Loading secure payment form…</p>
      )}
      {status === 'error' && (
        <p className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700"><CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}</p>
      )}
      <div ref={mount} className={status === 'error' ? 'hidden' : ''} />
    </div>
  );
}
