/*
 * Admin roles and permissions.
 *
 *   super  Super Admin: full access, including the SUPER_ONLY areas below.
 *   admin  Admin: only the sections ticked in their `permissions` list.
 *
 * The owner account from .env (VITE_ADMIN_EMAIL) is always a Super Admin.
 * When the backend exists, enforce the same rules on the server: these checks
 * only decide what the browser shows.
 */
export const ROLES = {
  super: { label: 'Super Admin', desc: 'Full access, including team, payments, policies and settings' },
  admin: { label: 'Admin', desc: 'Only the sections you allow below' },
};

/** Sections a Super Admin can grant to an Admin. */
export const PERMISSIONS = [
  { id: 'dashboard', label: 'Dashboard', desc: 'Revenue, ticket sales and KPIs' },
  { id: 'events', label: 'Events', desc: 'Create, edit, publish and delete events' },
  { id: 'bookings', label: 'Bookings', desc: 'View, confirm, cancel and export bookings' },
  { id: 'categories', label: 'Categories', desc: 'Manage event categories' },
  { id: 'venues', label: 'Venues', desc: 'Manage venues' },
];

/** Sections only a Super Admin can open. */
export const SUPER_ONLY = ['team', 'payments', 'policies', 'settings'];

export const ALL_PERMISSIONS = PERMISSIONS.map((p) => p.id);

export function hasPermission(admin, perm) {
  if (!admin) return false;
  if (admin.role === 'super') return true;
  if (SUPER_ONLY.includes(perm)) return false;
  return (admin.permissions || []).includes(perm);
}
