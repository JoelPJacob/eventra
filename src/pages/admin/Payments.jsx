import { useState } from 'react';
import { CircleAlert, CircleCheck, CreditCard, ExternalLink, FlaskConical, Globe, KeyRound, Landmark, LoaderCircle, Server, Smartphone, Wallet, Zap } from 'lucide-react';
import Toggle from '../../components/Toggle';
import StripePaymentElement from '../../components/StripePaymentElement';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { KEY_PATTERN, loadRazorpay, payWithRazorpay } from '../../lib/razorpay';
import { STRIPE_KEY_PATTERN } from '../../lib/stripe';
import { cn } from '../../lib/utils';
import { API_URL, SITE_URL } from '../../config';

const PROVIDERS = [
  { id: 'demo', name: 'Demo gateway', desc: 'Simulates a successful payment. No money moves. For testing the flow.', icon: FlaskConical },
  { id: 'razorpay', name: 'Razorpay', desc: 'UPI, cards, net banking and wallets. Standard checkout for India.', icon: Zap },
  { id: 'stripe', name: 'Stripe', desc: 'International cards, Apple Pay / Google Pay and more, via Stripe’s secure form.', icon: Globe },
];
const SECRETS = {
  razorpay: { env: 'RAZORPAY_KEY_SECRET=…\nRAZORPAY_WEBHOOK_SECRET=…', hook: '/api/payments/razorpay/webhook', events: 'payment.captured, payment.failed, refund.processed' },
  stripe: { env: 'STRIPE_SECRET_KEY=sk_…\nSTRIPE_WEBHOOK_SECRET=whsec_…', hook: '/api/payments/stripe/webhook', events: 'payment_intent.succeeded, payment_intent.payment_failed, charge.refunded' },
};
const METHODS = [
  { key: 'upi', label: 'UPI', icon: Smartphone },
  { key: 'card', label: 'Credit / debit cards', icon: CreditCard },
  { key: 'netbanking', label: 'Net banking', icon: Landmark },
  { key: 'wallet', label: 'Wallets', icon: Wallet },
];

export default function AdminPayments() {
  const { settings, dispatch } = useStore();
  const [f, setF] = useState(settings.payments);
  const [msg, setMsg] = useState(null);
  const [testing, setTesting] = useState(false);
  const [preview, setPreview] = useState(false);
  const set = (patch) => { setF((p) => ({ ...p, ...patch })); setMsg(null); };

  const keyMode = f.keyId.match(KEY_PATTERN)?.[1];
  const stripeMode = (f.stripeKey || '').trim().match(STRIPE_KEY_PATTERN)?.[1];
  const problems = [];
  if (f.provider === 'razorpay') {
    if (!f.keyId) problems.push('Enter your Razorpay key id.');
    else if (!keyMode) problems.push('The key id should look like rzp_test_XXXXXXXX or rzp_live_XXXXXXXX.');
    else if (keyMode !== f.mode) problems.push(`This is a ${keyMode} key, but ${f.mode} mode is selected.`);
  }
  if (f.provider === 'stripe') {
    if (!f.stripeKey) problems.push('Enter your Stripe publishable key.');
    else if ((f.stripeKey || '').trim().startsWith('sk_')) problems.push('That is a SECRET key. Never paste sk_ keys here: use the publishable key (pk_…).');
    else if (!stripeMode) problems.push('The publishable key should look like pk_test_… or pk_live_….');
    else if (stripeMode !== f.mode) problems.push(`This is a ${stripeMode} key, but ${f.mode} mode is selected.`);
  }
  if (f.provider !== 'stripe' && !Object.values(f.methods).some(Boolean)) problems.push('Turn on at least one payment method.');

  const dirty = JSON.stringify(f) !== JSON.stringify(settings.payments);

  const save = () => {
    if (problems.length) return setMsg({ ok: false, text: problems[0] });
    dispatch({ type: 'settings/save', section: 'payments', value: { ...f, keyId: f.keyId.trim(), stripeKey: (f.stripeKey || '').trim() } });
    setMsg({ ok: true, text: 'Payment settings saved. Checkout uses them right away.' });
  };

  const testCheckout = async () => {
    if (problems.length) return setMsg({ ok: false, text: problems[0] });
    setTesting(true);
    setMsg(null);
    try {
      await loadRazorpay();
      const res = await payWithRazorpay({ keyId: f.keyId.trim(), amount: 1, name: f.merchantName || 'Eventra', description: 'Gateway test (₹1)', prefill: {}, notes: { purpose: 'admin-test' } });
      setMsg({ ok: true, text: `Test payment succeeded: ${res.paymentId}` });
    } catch (e) {
      setMsg(e.message === 'dismissed' ? { ok: true, text: 'Razorpay checkout loaded. If it showed "Something went wrong", the key id is wrong or not active yet.' } : { ok: false, text: e.message });
    }
    setTesting(false);
  };

  return (
    <>
      <PageHeader
        title="Payments"
        subtitle="Payment gateway, mode and the methods customers can use at checkout"
        actions={<button onClick={save} disabled={!dirty} className="btn btn-primary">Save changes</button>}
      />

      {msg && (
        <p className={cn('mb-6 flex items-start gap-2 rounded-xl px-4 py-3 text-sm', msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700')}>
          {msg.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />} {msg.text}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h3 className="font-semibold">Gateway</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => set({ provider: p.id })}
                  className={cn('flex gap-4 rounded-2xl border p-4 text-left transition', f.provider === p.id ? 'border-brand-600 bg-brand-50/60 ring-1 ring-brand-600' : 'hover:border-zinc-400')}
                >
                  <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', f.provider === p.id ? 'bg-brand-600 text-white' : 'bg-zinc-100 text-zinc-600')}><p.icon className="size-5" /></span>
                  <span>
                    <span className="flex items-center gap-2 font-semibold">{p.name} {settings.payments.provider === p.id && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">Live on site</span>}</span>
                    <span className="mt-0.5 block text-sm text-zinc-500">{p.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          {f.provider === 'razorpay' && (
            <section className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold">Razorpay configuration</h3>
                <div className="flex rounded-xl bg-zinc-100 p-1 text-sm font-medium">
                  {['test', 'live'].map((m) => (
                    <button key={m} type="button" onClick={() => set({ mode: m })} className={cn('rounded-lg px-4 py-1.5 capitalize transition', f.mode === m ? (m === 'live' ? 'bg-emerald-600 text-white shadow' : 'bg-white shadow') : 'text-zinc-500')}>
                      {m} mode
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="label flex items-center gap-1.5"><KeyRound className="size-4" /> Key id</label>
                  <input value={f.keyId} onChange={(e) => set({ keyId: e.target.value })} className="input font-mono" placeholder={`rzp_${f.mode}_XXXXXXXXXXXXXX`} spellCheck={false} />
                  <p className="mt-1 text-xs text-zinc-400">
                    Razorpay Dashboard → Account &amp; Settings → API Keys. Only the public <b>key id</b> goes here.{' '}
                    <a href="https://dashboard.razorpay.com/app/website-app-settings/api-keys" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-brand-700 hover:underline">Open dashboard <ExternalLink className="size-3" /></a>
                  </p>
                </div>
                <div>
                  <label className="label">Name shown in checkout</label>
                  <input value={f.merchantName} onChange={(e) => set({ merchantName: e.target.value })} className="input" />
                </div>
                <div className="flex items-end">
                  <button type="button" onClick={testCheckout} disabled={testing} className="btn btn-outline w-full">
                    {testing ? <LoaderCircle className="size-4 animate-spin" /> : <Zap className="size-4" />} Open test checkout (₹1)
                  </button>
                </div>
              </div>

              {f.mode === 'live' && (
                <div className="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-600" />
                  <p>
                    <b>Live mode takes real money.</b> Until the backend is in place, payments are not verified on a server, so a
                    technical user could fake a booking. Use test mode until the order API and webhook below are live.
                  </p>
                </div>
              )}
            </section>
          )}

          {f.provider === 'stripe' && (
            <section className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold">Stripe configuration</h3>
                <div className="flex rounded-xl bg-zinc-100 p-1 text-sm font-medium">
                  {['test', 'live'].map((m) => (
                    <button key={m} type="button" onClick={() => set({ mode: m })} className={cn('rounded-lg px-4 py-1.5 capitalize transition', f.mode === m ? (m === 'live' ? 'bg-emerald-600 text-white shadow' : 'bg-white shadow') : 'text-zinc-500')}>
                      {m} mode
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <label className="label flex items-center gap-1.5"><KeyRound className="size-4" /> Publishable key</label>
                <input value={f.stripeKey || ''} onChange={(e) => { set({ stripeKey: e.target.value }); setPreview(false); }} className="input font-mono" placeholder={`pk_${f.mode}_XXXXXXXXXXXXXXXXXXXX`} spellCheck={false} />
                <p className="mt-1 text-xs text-zinc-400">
                  Stripe Dashboard → Developers → API keys. Only the <b>publishable</b> key (pk_…) goes here.{' '}
                  <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-brand-700 hover:underline">Open dashboard <ExternalLink className="size-3" /></a>
                </p>
              </div>
              <div className="mt-5 rounded-xl border bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">Checkout form preview</p>
                  <button type="button" disabled={!stripeMode} onClick={() => setPreview((v) => !v)} className="btn btn-outline btn-sm">{preview ? 'Hide' : 'Load preview'}</button>
                </div>
                {preview && stripeMode && <div className="mt-4"><StripePaymentElement publishableKey={f.stripeKey.trim()} amount={499} /></div>}
                <p className="mt-2 text-xs text-zinc-400">Loads Stripe’s real payment form with this key. Available methods come from your Stripe Dashboard settings.</p>
              </div>
              <div className={cn('mt-5 flex gap-3 rounded-xl border p-4 text-sm', API_URL ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900')}>
                <CircleAlert className={cn('mt-0.5 size-5 shrink-0', API_URL ? 'text-emerald-600' : 'text-amber-600')} />
                {API_URL ? (
                  <p>Backend connected (<code>{API_URL}</code>). Payments are charged through <code>POST /payments/stripe/intent</code>.</p>
                ) : (
                  <p>
                    <b>No backend yet.</b> Stripe needs a server to create the payment. Until then, in <b>test mode</b> customers fill in Stripe’s form, Stripe
                    validates it and the booking is recorded as a <b>simulated</b> payment; in <b>live mode</b> payment is refused. Set <code>VITE_API_URL</code> when the backend is ready.
                  </p>
                )}
              </div>
            </section>
          )}

          <section className={cn('card p-6', f.provider === 'stripe' && 'opacity-60')}>
            <h3 className="font-semibold">Payment methods at checkout</h3>
            <p className="text-sm text-zinc-500">{f.provider === 'stripe' ? 'With Stripe, methods are managed in your Stripe Dashboard. These switches apply to Demo and Razorpay.' : 'Customers only see the methods that are on.'}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {METHODS.map((m) => (
                <label key={m.key} className="flex cursor-pointer items-center gap-3 rounded-xl border p-3">
                  <m.icon className="size-5 text-zinc-500" />
                  <span className="flex-1 text-sm font-medium">{m.label}</span>
                  <Toggle label={m.label} checked={f.methods[m.key]} onChange={(v) => set({ methods: { ...f.methods, [m.key]: v } })} />
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <h3 className="flex items-center gap-2 font-semibold"><Server className="size-5 text-brand-600" /> Server-side secrets</h3>
            <p className="mt-2 text-sm text-zinc-500">
              The key <b>secret</b> and webhook secret are never entered in this panel. They go in the backend's environment:
            </p>
            {(f.provider === 'demo' ? ['razorpay', 'stripe'] : [f.provider]).map((g) => (
              <div key={g} className="mt-4">
                {f.provider === 'demo' && <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">{g}</p>}
                <pre className="mt-1 overflow-x-auto rounded-xl bg-zinc-950 p-3 text-xs leading-relaxed text-zinc-300">{SECRETS[g].env}</pre>
                <p className="mt-3 text-sm font-medium">Webhook URL (Phase 2)</p>
                <p className="mt-1 break-all rounded-lg bg-zinc-100 px-3 py-2 font-mono text-xs">{SITE_URL}{SECRETS[g].hook}</p>
                <p className="mt-2 text-xs text-zinc-400">Events: {SECRETS[g].events}.</p>
              </div>
            ))}
          </section>

          <section className="card p-6 text-sm">
            <h3 className="font-semibold">Go-live checklist</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-zinc-600">
              <li>Complete KYC / account activation with the gateway.</li>
              <li>Backend creates the order (Razorpay) or PaymentIntent (Stripe); the server sets the amount.</li>
              <li>Backend verifies the payment (Razorpay signature / Stripe intent status) before confirming.</li>
              <li>Webhook confirms or releases seats if the customer closes the tab.</li>
              <li>Switch to live mode and paste the live key (<span className="font-mono">rzp_live_</span> / <span className="font-mono">pk_live_</span>).</li>
            </ol>
          </section>
        </aside>
      </div>
    </>
  );
}
