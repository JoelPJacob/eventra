import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Building2, CalendarRange, CreditCard, ExternalLink, FileText, LayoutDashboard, LogOut, Menu, Receipt, Settings, Tags, UserCog, Users, X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../store/AuthContext';
import { cn, initials } from '../lib/utils';
import { ADMIN } from '../config';
import { ROLES } from '../lib/permissions';

// `perm` decides who sees each link (see lib/permissions.js). Super Admins see everything.
export const LINKS = [
  { to: ADMIN, label: 'Dashboard', icon: LayoutDashboard, end: true, perm: 'dashboard' },
  { to: `${ADMIN}/events`, label: 'Events', icon: CalendarRange, perm: 'events' },
  { to: `${ADMIN}/bookings`, label: 'Bookings', icon: Receipt, perm: 'bookings' },
  { to: `${ADMIN}/categories`, label: 'Categories', icon: Tags, perm: 'categories' },
  { to: `${ADMIN}/venues`, label: 'Venues', icon: Building2, perm: 'venues' },
];
const SUPER_LINKS = [
  { to: `${ADMIN}/team`, label: 'Team & roles', icon: Users, perm: 'team' },
  { to: `${ADMIN}/payments`, label: 'Payments', icon: CreditCard, perm: 'payments' },
  { to: `${ADMIN}/policies`, label: 'Policies', icon: FileText, perm: 'policies' },
  { to: `${ADMIN}/settings`, label: 'Settings', icon: Settings, perm: 'settings' },
];

function NavItem({ l, onNavigate }) {
  return (
    <NavLink
      to={l.to}
      end={l.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/40' : 'hover:bg-white/5 hover:text-white')
      }
    >
      <l.icon className="size-[18px]" /> {l.label}
    </NavLink>
  );
}

function Sidebar({ onNavigate }) {
  const { admin, isSuper, can, logout } = useAuth();
  const links = LINKS.filter((l) => can(l.perm));
  return (
    <div className="flex h-full flex-col bg-zinc-950 text-zinc-400">
      <div className="flex h-16 items-center gap-2 px-5">
        <Logo to={ADMIN} light />
        <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-300 uppercase">Admin</span>
      </div>
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
        {links.map((l) => <NavItem key={l.to} l={l} onNavigate={onNavigate} />)}
        {isSuper && (
          <>
            <p className="px-3 pb-1 pt-5 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">Super Admin</p>
            {SUPER_LINKS.map((l) => <NavItem key={l.to} l={l} onNavigate={onNavigate} />)}
          </>
        )}
        <p className="px-3 pb-1 pt-5 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">You</p>
        <NavItem l={{ to: `${ADMIN}/account`, label: 'My account', icon: UserCog }} onNavigate={onNavigate} />
      </nav>
      <div className="m-3 rounded-2xl bg-white/5 p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-brand-500 to-pink-500 text-sm font-bold text-white">{initials(admin?.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{admin?.name}</p>
            <p className="truncate text-xs">{ROLES[admin?.role]?.label}</p>
          </div>
          <button onClick={logout} title="Log out" className="rounded-lg p-2 hover:bg-white/10 hover:text-white"><LogOut className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-zinc-100/70">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64 animate-fade-up">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button onClick={() => setOpen(false)} className="absolute -right-12 top-4 rounded-full bg-white p-2"><X className="size-5" /></button>
          </div>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-zinc-100 lg:hidden"><Menu className="size-5" /></button>
          <p className="text-sm text-zinc-500">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <Link to="/" target="_blank" className="btn btn-outline btn-sm ml-auto"><ExternalLink className="size-3.5" /> View site</Link>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
