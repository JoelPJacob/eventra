import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, BadgePercent, CalendarDays, Check, CircleAlert, CreditCard, Landmark, LoaderCircle, Lock, MapPin, Minus, Plus, ShieldCheck, Smartphone, Wallet, X,
} from 'lucide-react';
import Img from '../../components/Img';
import { useStore } from '../../store/StoreContext';
import { useUser } from '../../store/UserContext';
import { cn, couponDiscount, findCoupon, fmtDate, fmtTime, inr, inrPlain, newBookingId, priceBreakdown, uid } from '../../lib/utils';
import { payWithRazorpay } from '../../lib/razorpay';
import { createStripeIntent } from '../../lib/stripe';
import StripePaymentElement from '../../components/StripePaymentElement';
import NotFound from './NotFound';

// `key` matches settings.payments.methods (Admin → Payments decides which are offered).
const METHODS = [
  { id: 'UPI', key: 'upi', label: 'UPI', sub: 'GPay, PhonePe, Paytm', icon: Smartphone },
  { id: 'Card', key: 'card', label: 'Credit / Debit card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'Net Banking', key: 'netbanking', label: 'Net banking', sub: 'All major banks', icon: Landmark },
  { id: 'Wallet', key: 'wallet', label: 'Wallets', sub: 'Paytm, PhonePe, Amazon Pay', icon: Wallet },
];

export default function Checkout() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { settings, dispatch, getEventBySlug, getVenue } = useStore();
  const { feeRate, maxPerBooking, bookingsOpen } = settings.booking;
  const pay$ = settings.payments;
  const gateway =
    pay$.provider === 'razorpay' && pay$.keyId ? 'razorpay' : pay$.provider === 'stripe' && pay$.stripeKey ? 'stripe' : 'demo';
  const methods = METHODS.filter((m) => pay$.methods[m.key]);
  const { user, openLogin } = useUser();
  const e = getEventBySlug(slug);

  const [step, setStep] = useState(1);
  const [qty, setQty] = useState({});
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [method, setMethod] = useState('UPI');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const stripeCtl = useRef(null); // { stripe, elements } from <StripePaymentElement>
  const [stripeReady, setStripeReady] = useState(false);

  // Prefill contact details from the logged-in account; fall back to step 1 if they log out.
  useEffect(() => {
    if (user) setForm((f) => ({ name: f.name || user.name, email: f.email || user.email, phone: f.phone || user.phone }));
    else setStep(1);
  }, [user]);

  if (!e || e.status !== 'published') return <NotFound />;
  const venue = getVenue(e.venueId);

  const items = e.tickets.filter((t) => qty[t.id] > 0).map((t) => ({ ticketId: t.id, name: t.name, price: t.price, qty: qty[t.id] }));
  const couponObj = coupon ? findCoupon(settings.coupons, coupon) : null;
  const price = priceBreakdown(items, couponObj, feeRate);
  const chosen = methods.find((m) => m.id === method) ? method : methods[0]?.id;

  const change = (t, d) => {
    setQty((q) => {
      const cur = q[t.id] || 0;
      const totalOthers = price.count - cur;
      const next = Math.max(0, Math.min(cur + d, t.total - t.sold, maxPerBooking - totalOthers));
      return { ...q, [t.id]: next };
    });
  };

  const applyCoupon = () => {
    const c = findCoupon(settings.coupons, couponInput);
    if (!c || !c.active) return setCouponMsg('Invalid coupon code');
    if (couponDiscount(c, price.subtotal) === 0) return setCouponMsg('Coupon not applicable on this order');
    setCoupon(c.code);
    setCouponMsg('');
  };

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = 'Please enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = 'Enter a valid email address';
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) er.phone = 'Enter a valid 10-digit mobile number';
    setErrors(er);
    return !Object.keys(er).length;
  };

  // Booking requires an account (phone OTP login), like district.in.
  const proceed = () => (user ? setStep(2) : openLogin(() => setStep(2)));

  const confirmBooking = (payment) => {
    const booking = {
      id: newBookingId(),
      eventId: e.id,
      userId: user.id,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.replace(/\D/g, '').slice(-10),
      items,
      coupon: couponObj ? coupon : '',
      paymentMethod: price.total === 0 ? 'Free' : gateway === 'stripe' ? 'Stripe' : chosen,
      payment,
      ...price,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'booking/create', booking });
    navigate(`/booking/${booking.id}`, { replace: true });
  };

  const pay = async () => {
    if (!user) return openLogin();
    if (!validate()) return;
    setPayError('');
    setPaying(true);

    // Free orders skip the gateway.
    if (price.total === 0) return confirmBooking({ gateway: 'none', mode: '', paymentId: '' });

    if (gateway === 'razorpay') {
      try {
        const res = await payWithRazorpay({
          keyId: pay$.keyId,
          amount: price.total,
          name: pay$.merchantName || 'Eventra',
          description: `${e.title} · ${price.count} ticket${price.count > 1 ? 's' : ''}`,
          prefill: { name: form.name.trim(), email: form.email.trim(), contact: '+91' + form.phone.replace(/\D/g, '').slice(-10) },
          notes: { eventId: e.id, userId: user.id },
          method: chosen,
        });
        // Phase 2: send res to the server to verify the signature before confirming.
        confirmBooking({ gateway: 'razorpay', mode: pay$.mode, ...res });
      } catch (err) {
        setPaying(false);
        if (err.message !== 'dismissed') setPayError(err.message);
      }
      return;
    }

    if (gateway === 'stripe') {
      const ctl = stripeCtl.current;
      if (!ctl) { setPaying(false); return setPayError('The payment form is still loading. Please wait a moment.'); }
      try {
        const { error: formError } = await ctl.elements.submit(); // Stripe validates the details
        if (formError) throw new Error(formError.message);
        const clientSecret = await createStripeIntent({ amount: price.total, metadata: { eventId: e.id, userId: user.id } });
        if (clientSecret) {
          const { error, paymentIntent } = await ctl.stripe.confirmPayment({
            elements: ctl.elements,
            clientSecret,
            confirmParams: { return_url: `${window.location.origin}/my-bookings` },
            redirect: 'if_required',
          });
          if (error) throw new Error(error.message);
          return confirmBooking({ gateway: 'stripe', mode: pay$.mode, paymentId: paymentIntent.id });
        }
        // No backend yet (Phase 1): test mode records a simulated payment; live mode can't charge.
        if (pay$.mode !== 'test') throw new Error('Card payments are not available right now. Please try again later.');
        return confirmBooking({ gateway: 'stripe', mode: 'test', paymentId: uid('pi_simulated_'), simulated: true });
      } catch (err) {
        setPaying(false);
        setPayError(err.message);
      }
      return;
    }

    // Demo gateway: simulate a successful payment.
    setTimeout(() => confirmBooking({ gateway: 'demo', mode: 'test', paymentId: uid('pay_demo_') }), 1400);
  };

  const field = (k, label, props) => (
    <div>
      <label className="label">{label}</label>
      <input value={form[k]} onChange={(ev) => setForm({ ...form, [k]: ev.target.value })} className={cn('input', errors[k] && 'border-rose-400')} {...props} />
      {errors[k] && <p className="mt-1 text-xs text-rose-600">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="container-x py-8 md:py-12">
      <button onClick={() => (step === 2 ? setStep(1) : navigate(`/events/${e.slug}`))} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900">
        <ArrowLeft className="size-4" /> Back
      </button>

      {/* Steps */}
      <div className="mb-8 flex items-center gap-3 text-sm font-medium">
        {['Select tickets', 'Details & payment'].map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            {i > 0 && <div className={cn('h-px w-10 sm:w-20', step > i ? 'bg-brand-600' : 'bg-zinc-300')} />}
            <span className={cn('flex items-center gap-2', step >= i + 1 ? 'text-zinc-900' : 'text-zinc-400')}>
              <span className={cn('grid size-7 place-items-center rounded-full text-xs', step > i + 1 ? 'bg-brand-600 text-white' : step === i + 1 ? 'bg-zinc-900 text-white' : 'bg-zinc-200')}>
                {step > i + 1 ? <Check className="size-4" /> : i + 1}
              </span>
              {s}
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          {step === 1 ? (
            <div className="card p-6">
              <h2 className="text-xl font-bold">Choose your tickets</h2>
              <p className="text-sm text-zinc-500">Max {maxPerBooking} tickets per booking</p>
              <div className="mt-6 divide-y">
                {e.tickets.map((t) => {
                  const left = t.total - t.sold;
                  const n = qty[t.id] || 0;
                  return (
                    <div key={t.id} className="flex items-center justify-between gap-4 py-5">
                      <div className="min-w-0">
                        <p className="font-semibold">{t.name}</p>
                        {t.description && <p className="text-sm text-zinc-500">{t.description}</p>}
                        <p className="mt-1 font-display font-semibold">{inr(t.price)}</p>
                        {left > 0 && left < 30 && <p className="text-xs font-medium text-amber-600">Only {left} left</p>}
                      </div>
                      {left === 0 ? (
                        <span className="rounded-lg bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-500">Sold out</span>
                      ) : n === 0 ? (
                        <button onClick={() => change(t, 1)} className="btn btn-outline border-brand-600 px-6 text-brand-700 hover:bg-brand-50">Add</button>
                      ) : (
                        <div className="flex items-center gap-1 rounded-xl bg-brand-600 p-1 text-white">
                          <button onClick={() => change(t, -1)} className="grid size-8 place-items-center rounded-lg hover:bg-white/15" aria-label="Decrease"><Minus className="size-4" /></button>
                          <span className="w-7 text-center font-semibold">{n}</span>
                          <button onClick={() => change(t, 1)} className="grid size-8 place-items-center rounded-lg hover:bg-white/15" aria-label="Increase"><Plus className="size-4" /></button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="card p-6">
                <h2 className="text-xl font-bold">Contact details</h2>
                <p className="text-sm text-zinc-500">Your e-ticket will be sent here</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">{field('name', 'Full name', { placeholder: 'e.g. Meera Pillai', autoComplete: 'name' })}</div>
                  {field('email', 'Email', { type: 'email', placeholder: 'you@email.com', autoComplete: 'email' })}
                  {field('phone', 'Mobile number', { type: 'tel', placeholder: '98765 43210', autoComplete: 'tel' })}
                </div>
              </div>
              <div className="card p-6">
                <h2 className="text-xl font-bold">Payment method</h2>
                <p className="flex items-center gap-1.5 text-sm text-zinc-500">
                  {gateway === 'razorpay' || gateway === 'stripe' ? (
                    <><ShieldCheck className="size-4 text-emerald-600" /> Secured by {gateway === 'stripe' ? 'Stripe' : 'Razorpay'}{pay$.mode === 'test' && ' · test mode'}</>
                  ) : (
                    'Demo mode – no real payment is taken'
                  )}
                </p>
                {gateway === 'stripe' ? (
                  <div className="mt-5">
                    <StripePaymentElement publishableKey={pay$.stripeKey} amount={price.total} controller={stripeCtl} onReadyChange={setStripeReady} />
                  </div>
                ) : (
                <div className="mt-5 grid gap-3">
                  {methods.map((m) => (
                    <label key={m.id} className={cn('flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition', chosen === m.id ? 'border-brand-600 bg-brand-50/60 ring-1 ring-brand-600' : 'hover:border-zinc-400')}>
                      <input type="radio" name="method" checked={chosen === m.id} onChange={() => setMethod(m.id)} className="size-4 accent-brand-600" />
                      <m.icon className="size-5 text-zinc-600" />
                      <div>
                        <p className="text-sm font-semibold">{m.label}</p>
                        <p className="text-xs text-zinc-500">{m.sub}</p>
                      </div>
                    </label>
                  ))}
                </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <aside>
          <div className="sticky top-32 card overflow-hidden">
            <div className="flex gap-4 border-b p-5">
              <Img src={e.image} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="line-clamp-2 font-semibold leading-snug">{e.title}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500"><CalendarDays className="size-3.5" /> {fmtDate(e.date)} · {fmtTime(e.time)}</p>
                <p className="flex items-center gap-1 truncate text-xs text-zinc-500"><MapPin className="size-3.5" /> {venue?.name}</p>
              </div>
            </div>
            <div className="space-y-2.5 p-5 text-sm">
              {items.length === 0 && <p className="py-4 text-center text-zinc-400">No tickets selected yet</p>}
              {items.map((i) => (
                <div key={i.ticketId} className="flex justify-between">
                  <span className="text-zinc-600">{i.name} × {i.qty}</span>
                  <span>{inrPlain(i.price * i.qty)}</span>
                </div>
              ))}
              {items.length > 0 && (
                <>
                  <div className="flex justify-between border-t pt-2.5"><span className="text-zinc-600">Subtotal</span><span>{inrPlain(price.subtotal)}</span></div>
                  {price.discount > 0 && (
                    <div className="flex justify-between text-emerald-600"><span>Discount ({coupon})</span><span>−{inrPlain(price.discount)}</span></div>
                  )}
                  <div className="flex justify-between"><span className="text-zinc-600">Convenience fee</span><span>{inrPlain(price.fee)}</span></div>
                  <div className="flex justify-between border-t pt-3 text-base font-bold"><span>Total</span><span>{inrPlain(price.total)}</span></div>
                </>
              )}
            </div>

            {step === 2 && items.length > 0 && (
              <div className="border-t px-5 py-4">
                {coupon ? (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
                    <span className="flex items-center gap-2"><BadgePercent className="size-4" /> <b>{coupon}</b> applied</span>
                    <button onClick={() => setCoupon('')} aria-label="Remove coupon"><X className="size-4" /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input value={couponInput} onChange={(ev) => setCouponInput(ev.target.value)} placeholder="Coupon code" className="input py-2 uppercase" />
                      <button onClick={applyCoupon} className="btn btn-outline py-2">Apply</button>
                    </div>
                    {couponMsg && <p className="mt-1.5 text-xs text-rose-600">{couponMsg}</p>}
                    {settings.coupons.some((c) => c.active) && (
                      <p className="mt-2 text-xs text-zinc-400">Try {settings.coupons.filter((c) => c.active).slice(0, 2).map((c) => c.code).join(' or ')}</p>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="border-t p-5">
              {payError && (
                <p className="mb-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700"><CircleAlert className="mt-0.5 size-4 shrink-0" /> {payError}</p>
              )}
              {!bookingsOpen ? (
                <p className="rounded-xl bg-amber-50 px-3 py-3 text-center text-sm font-medium text-amber-800">Bookings are paused right now. Please check back soon.</p>
              ) : step === 1 ? (
                <button disabled={!items.length} onClick={proceed} className="btn btn-primary w-full py-3 text-base">
                  {items.length ? `Proceed · ${inrPlain(price.total)}` : 'Select tickets'}
                </button>
              ) : (
                <button disabled={paying || !items.length || (gateway === 'stripe' && price.total > 0 && !stripeReady)} onClick={pay} className="btn btn-primary w-full py-3 text-base">
                  {paying ? <><LoaderCircle className="size-5 animate-spin" /> Processing…</> : <><Lock className="size-4" /> Pay {inrPlain(price.total)}</>}
                </button>
              )}
              <p className="mt-3 text-center text-xs text-zinc-400">
                By continuing you agree to our <Link to="/terms" className="underline">terms</Link> and{' '}
                <Link to="/refund-policy" className="underline">refund policy</Link>.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
