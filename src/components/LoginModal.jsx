import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, LoaderCircle, MessageSquare, X } from 'lucide-react';
import { LogoMark } from './Logo';
import { useUser } from '../store/UserContext';
import { cn } from '../lib/utils';

const OTP_LEN = 6;
const RESEND_AFTER = 30;

const IndiaFlag = () => (
  <svg viewBox="0 0 30 20" className="h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-black/10" aria-hidden="true">
    <rect width="30" height="20" fill="#fff" />
    <rect width="30" height="6.67" fill="#FF9933" />
    <rect y="13.33" width="30" height="6.67" fill="#138808" />
    <circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" strokeWidth=".6" />
  </svg>
);

const WhatsAppIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" />
    <path fill="#fff" d="M17.3 14.6c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1a7 7 0 0 1-3.5-3c-.3-.5.3-.4.8-1.4.1-.2 0-.3 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3Z" />
  </svg>
);

const fmtPhone = (p) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

export default function LoginModal({ onClose, onDone }) {
  const { signIn, saveProfile } = useUser();
  const [step, setStep] = useState('phone'); // phone → otp → profile
  const [phone, setPhone] = useState('');
  const [via, setVia] = useState('SMS');
  const [code, setCode] = useState(''); // demo OTP we "sent"
  const [otp, setOtp] = useState(Array(OTP_LEN).fill(''));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [timer, setTimer] = useState(0);
  const [profile, setProfile] = useState({ name: '', email: '' });
  const boxes = useRef([]);

  const phoneOk = /^[6-9]\d{9}$/.test(phone);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const sendOtp = () => {
    setBusy(true);
    setError('');
    setTimeout(() => {
      setCode(String(Math.floor(100000 + Math.random() * 900000)));
      setOtp(Array(OTP_LEN).fill(''));
      setTimer(RESEND_AFTER);
      setStep('otp');
      setBusy(false);
      setTimeout(() => boxes.current[0]?.focus(), 50);
    }, 700);
  };

  const verify = (digits = otp) => {
    const entered = digits.join('');
    if (entered.length < OTP_LEN) return;
    if (entered !== code) {
      setError('Incorrect OTP. Please try again.');
      return;
    }
    setBusy(true);
    setTimeout(() => {
      const { isNew } = signIn(phone);
      setBusy(false);
      if (isNew) setStep('profile');
      else onDone();
    }, 500);
  };

  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '');
    if (!d) return;
    const next = [...otp];
    // supports typing one digit or pasting the whole code
    d.slice(0, OTP_LEN - i).split('').forEach((c, k) => (next[i + k] = c));
    setOtp(next);
    setError('');
    const focus = Math.min(i + d.length, OTP_LEN - 1);
    boxes.current[focus]?.focus();
    if (next.every(Boolean)) verify(next);
  };

  const onBoxKey = (i, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...otp];
      if (next[i]) next[i] = '';
      else if (i > 0) {
        next[i - 1] = '';
        boxes.current[i - 1]?.focus();
      }
      setOtp(next);
    } else if (e.key === 'ArrowLeft' && i > 0) boxes.current[i - 1]?.focus();
    else if (e.key === 'ArrowRight' && i < OTP_LEN - 1) boxes.current[i + 1]?.focus();
  };

  const profileOk = profile.name.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(profile.email);
  const finishProfile = (e) => {
    e.preventDefault();
    if (!profileOk) return;
    saveProfile({ name: profile.name.trim(), email: profile.email.trim() });
    onDone();
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-end sm:place-items-center sm:p-4">
      <div className="absolute inset-0 bg-zinc-950/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      {/* Demo stand-in for the SMS / WhatsApp message */}
      {step === 'otp' && code && (
        <div className="fixed left-1/2 top-4 z-[70] w-[min(92vw,360px)] -translate-x-1/2 animate-fade-up rounded-2xl bg-white/95 p-3.5 shadow-2xl ring-1 ring-zinc-200 backdrop-blur sm:left-auto sm:right-4 sm:translate-x-0">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            {via === 'SMS' ? <MessageSquare className="size-4 text-emerald-600" /> : <WhatsAppIcon className="size-4" />}
            <span className="font-medium">{via === 'SMS' ? 'Messages' : 'WhatsApp'}</span> · now
            <span className="ml-auto rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-amber-700 uppercase">Demo</span>
          </div>
          <p className="mt-1.5 text-sm">
            <b>{code}</b> is your Eventra login code. Do not share it with anyone.
          </p>
        </div>
      )}

      <div role="dialog" aria-modal="true" aria-labelledby="login-title" className="relative w-full rounded-t-3xl bg-white p-6 shadow-2xl animate-fade-up sm:max-w-md sm:rounded-3xl sm:p-7">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {step === 'otp' && (
              <button onClick={() => setStep('phone')} className="-ml-1.5 rounded-full p-1.5 hover:bg-zinc-100" aria-label="Back">
                <ArrowLeft className="size-5" />
              </button>
            )}
            <h2 id="login-title" className="text-xl font-bold sm:text-2xl">
              {step === 'phone' ? 'Log in or sign up' : step === 'otp' ? 'Enter OTP' : 'Complete your profile'}
            </h2>
          </div>
          {step !== 'profile' && (
            <button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-zinc-100 hover:bg-zinc-200" aria-label="Close">
              <X className="size-4" />
            </button>
          )}
        </div>

        {step === 'phone' && (
          <form onSubmit={(e) => { e.preventDefault(); if (phoneOk && !busy) sendOtp(); }}>
            <div className="flex gap-2.5">
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-zinc-300 px-3.5 text-sm font-semibold">
                <IndiaFlag /> +91
              </div>
              <input
                autoFocus
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Enter mobile number"
                aria-label="Mobile number"
                className="input py-3.5 text-base tracking-wide"
              />
            </div>

            <p className="mt-5 text-xs font-medium text-zinc-600">Send OTP via</p>
            <div className="mt-2 flex gap-2.5">
              {['SMS', 'WhatsApp'].map((v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setVia(v)}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition',
                    via === v ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-300 hover:border-zinc-400',
                  )}
                >
                  {v === 'SMS' ? <MessageSquare className="size-4" /> : <WhatsAppIcon className="size-4" />} {v}
                </button>
              ))}
            </div>

            <button disabled={!phoneOk || busy} className="btn btn-primary mt-8 w-full py-3.5 text-base disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none">
              {busy ? <LoaderCircle className="size-5 animate-spin" /> : 'Continue'}
            </button>
            <p className="mt-5 text-center text-xs text-zinc-500">
              By continuing, you agree to our <a href="/terms" target="_blank" rel="noreferrer" className="underline">Terms of Service</a> &amp; <a href="/privacy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a>
            </p>
          </form>
        )}

        {step === 'otp' && (
          <div>
            <p className="text-sm text-zinc-600">
              We've sent a {OTP_LEN}-digit code via {via} to <b className="text-zinc-900">{fmtPhone(phone)}</b>{' '}
              <button onClick={() => setStep('phone')} className="font-semibold text-brand-700 hover:underline">Edit</button>
            </p>
            <div className="mt-6 flex justify-between gap-2" onPaste={(e) => { e.preventDefault(); setDigit(0, e.clipboardData.getData('text')); }}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (boxes.current[i] = el)}
                  value={d}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  aria-label={`Digit ${i + 1}`}
                  onChange={(e) => setDigit(i, e.target.value.slice(-1))}
                  onKeyDown={(e) => onBoxKey(i, e)}
                  className={cn(
                    'size-12 rounded-xl border text-center text-xl font-bold outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 sm:size-13',
                    error ? 'border-rose-400' : 'border-zinc-300',
                  )}
                />
              ))}
            </div>
            {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
            <p className="mt-5 text-sm text-zinc-500">
              {timer > 0 ? (
                <>Resend OTP in <b className="text-zinc-800">0:{String(timer).padStart(2, '0')}</b></>
              ) : (
                <>Didn't get it? <button onClick={sendOtp} className="font-semibold text-brand-700 hover:underline">Resend OTP</button></>
              )}
            </p>
            <button onClick={() => verify()} disabled={otp.some((d) => !d) || busy} className="btn btn-primary mt-7 w-full py-3.5 text-base disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none">
              {busy ? <LoaderCircle className="size-5 animate-spin" /> : 'Verify'}
            </button>
          </div>
        )}

        {step === 'profile' && (
          <form onSubmit={finishProfile}>
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-brand-50 p-3.5 text-sm text-brand-900">
              <LogoMark className="size-8 shrink-0" />
              Welcome to Eventra! Tell us a little about yourself so we can send your tickets.
            </div>
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="pf-name">Full name</label>
                <input id="pf-name" autoFocus autoComplete="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input py-3" placeholder="e.g. Meera Pillai" />
              </div>
              <div>
                <label className="label" htmlFor="pf-email">Email</label>
                <input id="pf-email" type="email" autoComplete="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="input py-3" placeholder="you@email.com" />
              </div>
            </div>
            <button disabled={!profileOk} className="btn btn-primary mt-7 w-full py-3.5 text-base disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none">
              Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
