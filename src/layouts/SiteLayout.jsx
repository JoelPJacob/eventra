import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Globe, LogOut, Mail, MapPin, Menu, Phone, Search, Send, Ticket, User, X } from 'lucide-react';
import Logo from '../components/Logo';
import CategoryIcon from '../components/CategoryIcon';
import { useStore } from '../store/StoreContext';
import { useUser } from '../store/UserContext';
import { CITIES } from '../data/seed';
import { cn } from '../lib/utils';
import { ADMIN } from '../config';
import { LEGAL_DOCS } from '../data/legal';

function CityPicker() {
  const { state, dispatch } = useStore();
  const [open, setOpen] = useState(false);
  const pick = (city) => {
    dispatch({ type: 'city/set', city });
    setOpen(false);
  };
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-zinc-100">
        <MapPin className="size-4 text-brand-600" />
        <span className="max-w-24 truncate">{state.city}</span>
        <ChevronDown className="size-4 text-zinc-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border bg-white p-2 shadow-xl animate-fade-up">
            <p className="px-3 pb-1 pt-2 text-xs font-semibold tracking-wider text-zinc-400 uppercase">Select your city</p>
            {['All Cities', ...CITIES].map((c) => (
              <button
                key={c}
                onClick={() => pick(c)}
                className={cn('flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-100', state.city === c && 'font-semibold text-brand-700')}
              >
                {c}
                {state.city === c && <Check className="size-4" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

function AccountMenu() {
  const { user, openLogin, logout } = useUser();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <button onClick={() => openLogin()} className="ml-1 hidden items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold hover:border-zinc-400 hover:bg-zinc-50 sm:flex">
        <User className="size-4" /> Login
      </button>
    );
  }
  return (
    <div className="relative ml-1 hidden sm:block">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full p-0.5 pr-2 hover:bg-zinc-100" aria-label="Account menu">
        <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-brand-600 to-pink-500 text-sm font-bold text-white">
          {initials(user.name || '') || <User className="size-4" />}
        </span>
        <ChevronDown className="size-4 text-zinc-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border bg-white p-2 shadow-xl animate-fade-up">
            <div className="px-3 pb-2 pt-2">
              <p className="truncate font-semibold">{user.name || 'Welcome'}</p>
              <p className="text-xs text-zinc-500">+91 {user.phone}</p>
            </div>
            <div className="my-1 border-t" />
            <Link onClick={() => setOpen(false)} to="/my-bookings" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-zinc-100">
              <Ticket className="size-4 text-zinc-500" /> My bookings
            </Link>
            <button onClick={() => { logout(); setOpen(false); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-100">
              <LogOut className="size-4 text-zinc-500" /> Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Navbar() {
  const { state } = useStore();
  const { user, openLogin, logout } = useUser();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/events?q=${encodeURIComponent(q.trim())}` : '/events');
    setMenu(false);
  };
  const linkCls = ({ isActive }) =>
    cn('flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium hover:bg-zinc-100', isActive && 'text-brand-700');

  const search = (
    <form onSubmit={submit} className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search events, artists, venues…"
        className="w-full rounded-full border border-zinc-200 bg-zinc-100/70 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/85 backdrop-blur-xl print:hidden">
      <div className="container-x flex h-16 items-center gap-3 md:gap-6">
        <Logo />
        <div className="hidden flex-1 md:block md:max-w-lg">{search}</div>
        <nav className="ml-auto flex items-center gap-1">
          <CityPicker />
          <NavLink to="/events" end className={(p) => cn(linkCls(p), 'hidden lg:flex')}>Explore</NavLink>
          {user && (
            <NavLink to="/my-bookings" className={(p) => cn(linkCls(p), 'hidden lg:flex')}>
              <Ticket className="size-4" /> My Bookings
            </NavLink>
          )}
          <AccountMenu />
          <button className="rounded-full p-2 hover:bg-zinc-100 md:hidden" onClick={() => setMenu((m) => !m)} aria-label="Menu">
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>
      </div>

      <div className="hidden border-t border-zinc-100 md:block">
        <div className="container-x no-scrollbar flex items-center gap-1 overflow-x-auto py-1.5 text-sm">
          {state.categories.map((c) => (
            <Link key={c.id} to={`/events?category=${c.id}`} className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
              <CategoryIcon name={c.icon} className="size-4" style={{ color: c.color }} />
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {menu && (
        <div className="border-t bg-white p-4 md:hidden animate-fade-up">
          {search}
          <div className="mt-3 grid gap-1">
            <Link onClick={() => setMenu(false)} to="/events" className="rounded-xl px-3 py-2.5 font-medium hover:bg-zinc-100">Explore events</Link>
            {user ? (
              <>
                <Link onClick={() => setMenu(false)} to="/my-bookings" className="rounded-xl px-3 py-2.5 font-medium hover:bg-zinc-100">My bookings</Link>
                <button onClick={() => { logout(); setMenu(false); }} className="rounded-xl px-3 py-2.5 text-left font-medium hover:bg-zinc-100">
                  Log out <span className="font-normal text-zinc-500">(+91 {user.phone})</span>
                </button>
              </>
            ) : (
              <button onClick={() => { setMenu(false); openLogin(); }} className="btn btn-primary mt-1 py-3">Login / Sign up</button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

const COMPANY_LINKS = [
  { label: 'About us' }, { label: 'Careers' }, { label: 'Help centre' },
  ...LEGAL_DOCS.map((d) => ({ label: d.label, to: d.path })),
];

function Footer() {
  const { state, settings } = useStore();
  const { company } = settings;
  const contacts = [
    { I: Globe, href: company.website, label: 'Website' },
    { I: Mail, href: `mailto:${company.supportEmail}`, label: `Email ${company.supportEmail}` },
    { I: Phone, href: `tel:${company.supportPhone.replace(/[^\d+]/g, '')}`, label: `Call ${company.supportPhone}` },
  ];
  const [sent, setSent] = useState(false);
  return (
    <footer className="mt-20 bg-zinc-950 text-zinc-400 print:hidden">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Discover concerts, comedy, nightlife, workshops and more. Book in seconds, show your QR at the gate.
          </p>
          <div className="mt-5 flex gap-2">
            {contacts.map(({ I, href, label }) => (
              <a key={label} href={href} title={label} aria-label={label} className="grid size-9 place-items-center rounded-full bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white">
                <I className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {state.categories.slice(0, 6).map((c) => (
              <li key={c.id}><Link to={`/events?category=${c.id}`} className="hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Company</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {COMPANY_LINKS.map((x) => (
              <li key={x.label}>{x.to ? <Link to={x.to} className="hover:text-white">{x.label}</Link> : <a href="#" className="hover:text-white">{x.label}</a>}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Never miss a show</h4>
          <p className="mt-4 text-sm">Weekly picks of the best events in your city. No spam.</p>
          {sent ? (
            <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">You're on the list! 🎉</p>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="mt-4 flex gap-2">
              <input required type="email" placeholder="you@email.com" className="w-full rounded-xl border-0 bg-white/5 px-4 py-2.5 text-sm text-white outline-none ring-1 ring-white/10 placeholder:text-zinc-500 focus:ring-brand-500" />
              <button className="btn btn-primary px-3" aria-label="Subscribe"><Send className="size-4" /></button>
            </form>
          )}
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="container-x flex flex-col gap-2 py-6 text-xs sm:flex-row sm:justify-between">
          {/* The company name doubles as the (unmarked) staff entry point to /admin/login. Keep it visually plain. */}
          <p>
            © {new Date().getFullYear()}{' '}
            <Link to={`${ADMIN}/login`} className="cursor-text">{company.legalName}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
