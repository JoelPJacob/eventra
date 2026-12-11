/*
 * App-wide data store. Persists to localStorage so admin changes show on the
 * public site immediately. Replace the reducer actions with API calls when a
 * real backend is added (see PLAN.md).
 */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { DEFAULT_CATEGORIES, createSeed } from '../data/seed';
import { mergeSettings } from '../data/settings';
import { isUpcoming } from '../lib/utils';

const KEY = 'eventra:data:v1';
const StoreCtx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      // Older saves lack newer keys: fill them so existing browsers don't crash.
      const art = (c) => c.art || DEFAULT_CATEGORIES.find((d) => d.id === c.id)?.art || 'ticket'; // 3D tiles added later
      return {
        ...data,
        categories: data.categories.map((c) => ({ ...c, art: art(c) })),
        users: data.users || [],
        admins: data.admins || [],
        settings: mergeSettings(data.settings),
      };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return createSeed();
}

const upsert = (list, item) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];

const holdsSeats = (status) => status !== 'cancelled';

function adjustSold(events, booking, sign) {
  return events.map((e) =>
    e.id !== booking.eventId
      ? e
      : {
          ...e,
          tickets: e.tickets.map((t) => {
            const it = booking.items.find((i) => i.ticketId === t.id);
            return it ? { ...t, sold: Math.max(0, t.sold + sign * it.qty) } : t;
          }),
        },
  );
}

function reducer(state, a) {
  switch (a.type) {
    case 'city/set':
      return { ...state, city: a.city };

    case 'event/save':
      return { ...state, events: upsert(state.events, a.event) };
    case 'event/delete':
      return { ...state, events: state.events.filter((e) => e.id !== a.id) };

    case 'booking/create':
      return {
        ...state,
        bookings: [a.booking, ...state.bookings],
        events: adjustSold(state.events, a.booking, 1),
      };
    case 'booking/status': {
      const b = state.bookings.find((x) => x.id === a.id);
      if (!b || b.status === a.status) return state;
      let events = state.events;
      if (holdsSeats(b.status) && !holdsSeats(a.status)) events = adjustSold(events, b, -1);
      if (!holdsSeats(b.status) && holdsSeats(a.status)) events = adjustSold(events, b, 1);
      return { ...state, events, bookings: state.bookings.map((x) => (x.id === a.id ? { ...x, status: a.status } : x)) };
    }

    case 'category/save':
      return { ...state, categories: upsert(state.categories, a.category) };
    case 'category/delete':
      return { ...state, categories: state.categories.filter((c) => c.id !== a.id) };

    case 'venue/save': {
      const venues = upsert(state.venues, a.venue);
      // keep the denormalised city on events in sync
      const events = state.events.map((e) => (e.venueId === a.venue.id ? { ...e, city: a.venue.city } : e));
      return { ...state, venues, events };
    }
    case 'venue/delete':
      return { ...state, venues: state.venues.filter((v) => v.id !== a.id) };

    case 'user/save':
      return { ...state, users: upsert(state.users, a.user) };

    /* Staff accounts (Super Admin only, see pages/admin/Team.jsx) */
    case 'admin/save':
      return { ...state, admins: upsert(state.admins, a.admin) };
    case 'admin/delete':
      return { ...state, admins: state.admins.filter((x) => x.id !== a.id) };
    case 'admin/touch':
      return { ...state, admins: state.admins.map((x) => (x.id === a.id ? { ...x, lastLoginAt: new Date().toISOString() } : x)) };

    /* Platform settings (Super Admin only). a.section: company | booking | payments | coupons | legal */
    case 'settings/save':
      return {
        ...state,
        settings: {
          ...state.settings,
          [a.section]: Array.isArray(a.value) ? a.value : { ...state.settings[a.section], ...a.value },
        },
      };

    case 'reset':
      // Restores demo content and deletes customer accounts. Staff accounts and
      // platform settings (payments, policies…) are kept.
      return { ...createSeed(), admins: state.admins, settings: state.settings };
    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo(() => {
    const venueMap = Object.fromEntries(state.venues.map((v) => [v.id, v]));
    const catMap = Object.fromEntries(state.categories.map((c) => [c.id, c]));
    const publicEvents = state.events
      .filter((e) => e.status === 'published' && isUpcoming(e.date))
      .filter((e) => state.city === 'All Cities' || e.city === state.city)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    return {
      state,
      dispatch,
      settings: state.settings,
      publicEvents,
      getVenue: (id) => venueMap[id],
      getCategory: (id) => catMap[id],
      getEvent: (id) => state.events.find((e) => e.id === id),
      getEventBySlug: (slug) => state.events.find((e) => e.slug === slug),
      getBooking: (id) => state.bookings.find((b) => b.id === id),
      getUser: (id) => state.users.find((u) => u.id === id),
    };
  }, [state]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);
