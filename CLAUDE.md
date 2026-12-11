# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**Eventra** is an event discovery and ticket-booking site (concerts, comedy, nightlife, workshops…) for Indian cities, plus an admin panel. It works like district.in. Phase 1 is a **frontend-only prototype**: all data is dummy data kept in the browser's `localStorage`. See [PLAN.md](PLAN.md) for the roadmap (backend, Razorpay, launch).

## Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve the build
```

Configuration lives in `.env` (git-ignored). `.env.example` is the documented template. All values are read in **`src/config.js`**, so import from there and don't read `import.meta.env` elsewhere. Variables: `VITE_APP_NAME`, `VITE_SITE_URL`, `VITE_DEFAULT_CITY`, `VITE_ADMIN_PATH`, `VITE_ADMIN_EMAIL`, `VITE_ADMIN_PASSWORD`, `VITE_ADMIN_NAME`, `VITE_CONVENIENCE_FEE_RATE`, `VITE_MAX_TICKETS_PER_BOOKING`. Every `VITE_*` value ends up in the public JS bundle, so never put real secrets in one.

There are no tests or linter. To check a change, run `npm run build`, then load the page in a browser and check the console.

## Stack

Vite 8 · React 19 · React Router 7 · Tailwind CSS v4 (configured in CSS, no `tailwind.config.js`) · lucide-react icons · Recharts (admin dashboard only). Plain JavaScript (`.jsx`), no TypeScript.

## Layout

```
src/
  config.js               App config from .env (admin path and credentials, fees, default city…)
  main.jsx                Providers: BrowserRouter > StoreProvider > UserProvider > AuthProvider > App
  App.jsx                 Routes. Admin pages are lazy-loaded so visitors never download them
  index.css               Tailwind @theme (brand colours, fonts) + component classes (.btn, .card, .input…)
  store/
    StoreContext.jsx      All app data (useReducer, persisted to localStorage key 'eventra:data:v1')
    UserContext.jsx       Customer login (phone + OTP), openLogin(), login dialog host
    AuthContext.jsx       Admin login (email/password, sessionStorage) + <RequireAdmin>
  data/seed.js            Demo data generator (createSeed), CITIES, image helper img()
  lib/utils.js            Formatting (₹, dates), pricing (fees, COUPONS), ids
  components/             Logo, LoginModal, EventCard, Modal, StatusBadge, Img, FakeQR…
  layouts/                SiteLayout (navbar, footer), AdminLayout (sidebar)
  pages/site/             Home, Events, EventDetail, Checkout, BookingSuccess, MyBookings, NotFound
  pages/admin/            Login, Dashboard, Events, EventForm, Bookings, Categories, Venues, Settings
brand/                    Brand kit (logos SVG/PNG/PDF, icons, social, theme tokens, guidelines PDF). Not bundled
public/                   Favicons, web manifest, og-image.png (copied from brand/icons and brand/social)
```

## Data and state

- One reducer in `StoreContext.jsx` holds `{ city, categories, venues, events, bookings, users }`. Change data only through `dispatch` actions (`event/save`, `booking/create`, `booking/status`, `user/save`, `reset`…). Sold-seat counts are adjusted in the reducer when bookings are created or cancelled.
- Saved data from older versions is migrated in `load()`, for example `users` defaults to `[]`. Any new top-level key needs the same fallback there, or existing browsers will crash.
- Selectors come from `useStore()`: `publicEvents` (published, upcoming, filtered by city), `getEvent`, `getEventBySlug`, `getVenue`, `getCategory`, `getBooking`, `getUser`.
- **Admin → Settings → Reset demo data** restores the seed. This also deletes customer accounts.

## Two separate logins (keep them separate)

1. **Customers**, in `UserContext.jsx` and `components/LoginModal.jsx`. Like district.in: +91 mobile number, OTP by SMS or WhatsApp, 6-digit code, then a name/email step for new users. Accounts are `state.users` (`id = 'u_<phone>'`). The session is stored in localStorage key `eventra:user`.
   - Call `openLogin(onSuccess?)` from `useUser()` to show the dialog anywhere.
   - Checkout requires login ("Proceed" opens the dialog), pre-fills contact details and stores `booking.userId`. **My Bookings** lists `bookings` where `userId === user.id`.
   - The OTP is **demo only**: it is generated in the browser and shown as a notification marked "Demo". Replace this with a real OTP provider (MSG91, Twilio, Gupshup…) when the backend exists.
2. **Admin**, in `AuthContext.jsx`. Credentials come from `.env` (`VITE_ADMIN_EMAIL` / `VITE_ADMIN_PASSWORD`, default `admin@eventra.in` / `admin123`), and the session is stored in sessionStorage. Admin routes live under `/${VITE_ADMIN_PATH}` (default `admin`) and are wrapped in `<RequireAdmin>`. **Never hardcode `/admin`.** Build links with `ADMIN` (for example `` `${ADMIN}/events` ``) or `ADMIN_PATH` from `src/config.js`.

### Admin access is confidential

- **Do not link to the admin panel anywhere a visitor can see it**: not in the navbar, mobile menu, category bar, page content or CTAs. Nothing should say "Admin" on the public site.
- The **only** entry point is the company name in the footer copyright line ("Eventra Entertainment Pvt. Ltd."), which links to `/admin/login` and is styled as plain text. Keep it that way.
- The admin login page must not pre-fill or display credentials.

## Conventions

- Style with Tailwind utility classes plus the shared classes in `index.css` (`btn btn-primary`, `card`, `input`, `label`, `container-x`). Brand colours are `brand-50…950` (violet `#7C3AED`). The accent is `pink-500`. Headings use `font-display` (Sora) and body text Plus Jakarta Sans.
- Use the `cn()` helper from `lib/utils.js` for conditional classes.
- Prices are INR and shown with `inr()` / `inrPlain()`. Dates are `YYYY-MM-DD` strings handled with the `lib/utils.js` helpers.
- The logo lives in `components/Logo.jsx` (`<Logo>`, `<LogoMark>`). Its path data must match `brand/logo/svg/eventra-mark.svg`. Don't redraw it ad hoc.
- `useEffect` callbacks must not implicitly return values. For example, write `useEffect(() => { window.scrollTo(0, 0); }, …)` with braces: in current Chromium `scrollTo` returns a Promise, and returning it crashes React.
