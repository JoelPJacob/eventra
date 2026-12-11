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

Configuration lives in `.env` (git-ignored). `.env.example` is the documented template. All values are read in **`src/config.js`**, so import from there and don't read `import.meta.env` elsewhere. Variables: `VITE_APP_NAME`, `VITE_SITE_URL`, `VITE_DEFAULT_CITY`, `VITE_ADMIN_PATH`, `VITE_ADMIN_EMAIL`, `VITE_ADMIN_PASSWORD`, `VITE_ADMIN_NAME`, `VITE_CONVENIENCE_FEE_RATE`, `VITE_MAX_TICKETS_PER_BOOKING`, `VITE_RAZORPAY_KEY_ID`, `VITE_STRIPE_PUBLISHABLE_KEY`, `VITE_API_URL`. Fee, ticket cap and gateway keys are only **first-run defaults**: after that the Super Admin edits them in the panel (`state.settings`). Every `VITE_*` value ends up in the public JS bundle, so never put real secrets in one.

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
    AuthContext.jsx       Admin login, roles, can(perm), <RequireAdmin>, <RequirePermission>
  data/
    seed.js               Demo data (createSeed), DEFAULT_CATEGORIES, CITIES, image helper img()
    settings.js           Default platform settings + mergeSettings() migration
    legal.js              Terms / Privacy / Refund templates, LEGAL_DOCS
  lib/
    utils.js              Formatting (₹, dates), pricing (priceBreakdown, couponDiscount), ids
    permissions.js        ROLES, PERMISSIONS, SUPER_ONLY, hasPermission()
    password.js           PBKDF2 hashing for staff accounts
    razorpay.js           Razorpay checkout loader, payWithRazorpay()
    stripe.js             Stripe.js loader, appearance, createStripeIntent()
    video.js              parseVideo(): YouTube / mp4 trailer links
  components/             Logo, LoginModal, EventCard (+EventRow), FeaturedHero, CategoryArt (+CategoryTile),
                          Select, Toggle, RichText, StripePaymentElement, Modal, StatusBadge, Img, FakeQR…
  layouts/                SiteLayout (navbar, footer), AdminLayout (role-aware sidebar)
  pages/site/             Home, Events, EventDetail, Checkout, BookingSuccess, MyBookings, Legal, NotFound
  pages/admin/            Login, Home, Dashboard, Events, EventForm, Bookings, Categories, Venues,
                          Team, Payments, Policies, Settings (Super Admin) · Account (everyone)
brand/                    Brand kit (logos SVG/PNG/PDF, icons, social, theme tokens, guidelines PDF). Not bundled
docs/                     Architecture, Design System and Brand Book PDFs
public/                   Favicons, web manifest, og-image.png, categories/*.webp (3D illustrations, MIT)
netlify.toml              Build, SPA fallback, security headers (CSP allows Razorpay, Stripe, YouTube)
```

## Data and state

- One reducer in `StoreContext.jsx` holds `{ city, categories, venues, events, bookings, users, admins, settings }`. Change data only through `dispatch` actions (`event/save`, `booking/create`, `booking/status`, `user/save`, `admin/save`, `admin/delete`, `settings/save`, `reset`…). Sold-seat counts are adjusted in the reducer when bookings are created or cancelled.
- Saved data from older versions is migrated in `load()`: `users`/`admins` default to `[]`, `settings` goes through `mergeSettings()`, categories get an `art` key. Any new key needs the same fallback there, or existing browsers will crash. New setting fields go in `defaultSettings()` (`data/settings.js`).
- Selectors come from `useStore()`: `settings`, `publicEvents` (published, upcoming, filtered by city), `getEvent`, `getEventBySlug`, `getVenue`, `getCategory`, `getBooking`, `getUser`.
- Business rules read **settings**, not constants: `settings.booking` (bookingsOpen, feeRate, maxPerBooking, cancellationHours), `settings.coupons`, `settings.payments`, `settings.company`, `settings.legal`. Use `priceBreakdown(items, coupon, feeRate)` and `findCoupon()`.
- **Admin → Settings → Reset demo data** restores the seed and deletes customer accounts. It keeps admins and settings.

## Two separate logins (keep them separate)

1. **Customers**, in `UserContext.jsx` and `components/LoginModal.jsx`. Like district.in: +91 mobile number, OTP by SMS or WhatsApp, 6-digit code, then a name/email step for new users. Accounts are `state.users` (`id = 'u_<phone>'`). The session is stored in localStorage key `eventra:user`.
   - Call `openLogin(onSuccess?)` from `useUser()` to show the dialog anywhere.
   - Checkout requires login ("Proceed" opens the dialog), pre-fills contact details and stores `booking.userId`. **My Bookings** lists `bookings` where `userId === user.id`.
   - The OTP is **demo only**: it is generated in the browser and shown as a notification marked "Demo". Replace this with a real OTP provider (MSG91, Twilio, Gupshup…) when the backend exists.
2. **Admin**, in `AuthContext.jsx`. The **owner** account comes from `.env` (`VITE_ADMIN_EMAIL` / `VITE_ADMIN_PASSWORD`, default `admin@eventra.in` / `admin123`) and is always a Super Admin. Other staff are created in **Admin → Team** (`state.admins`, passwords PBKDF2-hashed). The sessionStorage session holds only the account id; the admin is looked up from the accounts on each render, so unknown, deleted or deactivated ids are signed out. Admin routes live under `/${VITE_ADMIN_PATH}` (default `admin`) and are wrapped in `<RequireAdmin>`. **Never hardcode `/admin`.** Build links with `ADMIN` (for example `` `${ADMIN}/events` ``) or `ADMIN_PATH` from `src/config.js`.

### Roles and permissions

- Two roles in `lib/permissions.js`: **Super Admin** (`super`, full access) and **Admin** (`admin`, only the sections in `permissions[]`: dashboard, events, bookings, categories, venues).
- Super Admin only (`SUPER_ONLY`): **Team**, **Payments**, **Policies**, **Settings**. Everyone has **My account**.
- Every admin route is wrapped in `guard(perm, …)` → `<RequirePermission>` in `App.jsx`, and every sidebar link has a `perm`. When you add an admin page, add both. Use `const { can, isSuper } = useAuth()` inside pages.
- The owner account can't be edited or deleted in the panel; a Super Admin can't deactivate or delete themselves.

### Payments

- Gateway is chosen in **Admin → Payments** (`settings.payments.provider`): `demo` (simulated), `razorpay` (Standard Checkout, key id `rzp_…`) or `stripe` (Payment Element, publishable key `pk_…`). Only public keys go in the panel or `VITE_*`; secret keys belong on the server.
- Phase 1 has no server, so payments are **not verified**. Razorpay returns a payment id; Stripe needs a PaymentIntent from `POST {VITE_API_URL}/payments/stripe/intent`. Without `VITE_API_URL`, Stripe test mode records a *simulated* payment and live mode refuses. Bookings store `payment { gateway, mode, paymentId, simulated? }`.
- If you load another third-party script, frame or API, add its origin to the CSP in `netlify.toml`.

### Policies

- `/terms`, `/privacy`, `/refund-policy` render `settings.legal` through `components/RichText.jsx` (a tiny markdown subset rendered as React elements, never `innerHTML`). `{{company}}`, `{{email}}`, `{{cancellationHours}}`… are filled from settings. Templates live in `data/legal.js`.

### Admin access is confidential

- **Do not link to the admin panel anywhere a visitor can see it**: not in the navbar, mobile menu, category bar, page content or CTAs. Nothing should say "Admin" on the public site.
- The **only** entry point is the company name in the footer copyright line (`settings.company.legalName`, default "Eventra Entertainment Pvt. Ltd."), which links to the admin login and is styled as plain text. Keep it that way.
- The admin login page must not pre-fill or display credentials.

## Conventions

- Style with Tailwind utility classes plus the shared classes in `index.css` (`btn btn-primary`, `card`, `input`, `label`, `container-x`). Brand colours are `brand-50…950` (violet `#7C3AED`). The accent is `pink-500`. Headings use `font-display` (Sora) and body text Plus Jakarta Sans.
- For dropdowns use `<Select>` from `components/Select.jsx`, never a native `<select>`: its open list is drawn by the OS and can't be styled. `onChange` receives the value, not an event.
- Use the `cn()` helper from `lib/utils.js` for conditional classes.
- On/off settings use `<Toggle>` (`components/Toggle.jsx`), not a checkbox.
- Event cards: one design everywhere, `<EventCard>` (4:5 poster, chips, date on the image, then title, venue, price). Don't add variants. Horizontal lists use `<EventRow>` (snap scrolling, no arrow buttons; first card lines up with the heading). The only carousel is `<FeaturedHero>` (dark, top of Home): it auto-advances and has no arrows or dots. Home order matches the live site: hero, Explore by category, Trending, promo, Upcoming, venues.
- Category visuals: `category.icon` = lucide line icon in the category colour, used on the public site (category bar, chips, Home "Explore by category" tiles; keep that original design). `category.art` = 3D illustration key from `ART` in `components/CategoryArt.jsx` (files in `public/categories/`, Fluent Emoji 3D, MIT), currently shown only in Admin → Categories; render with `<CategoryArt>`.
- Event trailers: optional `event.video` (YouTube or https .mp4/.webm). Always go through `parseVideo()`; never embed a raw URL.
- Prices are INR and shown with `inr()` / `inrPlain()`. Dates are `YYYY-MM-DD` strings handled with the `lib/utils.js` helpers.
- The logo lives in `components/Logo.jsx` (`<Logo>`, `<LogoMark>`). Its path data must match `brand/logo/svg/eventra-mark.svg`. Don't redraw it ad hoc.
- `useEffect` callbacks must not implicitly return values. For example, write `useEffect(() => { window.scrollTo(0, 0); }, …)` with braces: in current Chromium `scrollTo` returns a Promise, and returning it crashes React.
