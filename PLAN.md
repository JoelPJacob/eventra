# Eventra – Event Booking Platform: Project Plan

An event discovery and ticket booking platform (concerts, comedy, nightlife, workshops, conferences, sports, food festivals) with a full **admin panel** to manage events, venues, categories and bookings.

**Status:** Phase 1 (frontend prototype) is built and runs on dummy data stored in the browser. Phases 2–4 below cover the backend, payments and launch.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Build tool | **Vite** | Fast dev server, instant HMR |
| UI | **React 19** + **React Router 7** | Component model, nested layouts for site and admin |
| Styling | **Tailwind CSS v4** | Utility-first, theme tokens in `src/index.css` |
| Fonts | **Sora** (headings) + **Plus Jakarta Sans** (body) | Modern geometric display font with a highly readable text font |
| Icons | **lucide-react** | Consistent stroke icon set |
| Charts | **Recharts** | Admin dashboard revenue and category charts |
| State (Phase 1) | React Context + `useReducer`, persisted to `localStorage` | No backend needed for the demo |
| Backend (Phase 2) | Node.js + Express **or** Supabase (Postgres, Auth, Storage) | See section 6 |
| Payments | **Razorpay** (UPI, cards, net banking, wallets) and **Stripe** (international cards); demo gateway for testing | Checkout wired in Phase 1 (test mode); server verification in Phase 2–3 |

---

## 2. Sitemap

### Public booking site
| Route | Page | Key features |
|---|---|---|
| `/` | Home | Dark featured hero (auto-advancing, no arrows), "Explore by category" icon tiles, trending row, promo (first active coupon), upcoming with date tabs, venues, trust badges |
| `/events` | Explore / listing | Featured carousel for the current category, search, filters (date, category, price), sort, mobile filter sheet, URL-synced filters |
| `/events/:slug` | Event detail | Poster or **trailer video** (optional per event; `?play=1` autoplays), facts, about, highlights, artists, venue map, terms, ticket tiers, similar events |
| `/checkout/:slug` | Checkout | Step 1: choose ticket tiers and quantity (respects stock, max 10). Step 2: contact details, coupon, payment method, price breakdown |
| `/booking/:id` | Booking confirmation | E-ticket with QR code, booking ID, print / save as PDF |
| `/my-bookings` | My bookings | Upcoming / past / cancelled tabs, view ticket, self-service cancellation (window set by the Super Admin, default 48 h) |
| `/terms`, `/privacy`, `/refund-policy` | Policies | Text edited in Admin → Policies; contact placeholders filled from company settings |

Global: sticky navbar with search, **city picker** (Kochi, Bengaluru, Mumbai, Delhi NCR, Chennai, Hyderabad, All Cities), category bar, footer with newsletter signup.

### Admin panel (`/admin`)
| Route | Page | Key features |
|---|---|---|
| `/admin/login` | Login | Email + password (owner from `.env`, staff from Team). No credentials shown |
| `/admin` | Dashboard | KPIs (revenue, bookings, tickets, active events), 14-day revenue chart, tickets by category, recent bookings, top events by revenue |
| `/admin/events` | Events | Search, filter by category and status (published / draft / past), sales progress, revenue, one-click publish and feature toggles, edit, delete (blocked if it has bookings) |
| `/admin/events/new`, `/:id/edit` | Event form | Basic info, date and details, **multiple ticket tiers** (price, capacity, description), artists, highlights, tags, cover image (URL or sample picker), publish status, feature on home |
| `/admin/bookings` | Bookings | Search by ID, name, email or phone; filter by event and status; booking detail modal; confirm or cancel (seats are released automatically); **CSV export** |
| `/admin/categories` | Categories | CRUD with icon and colour picker (drives the site navigation) |
| `/admin/venues` | Venues | CRUD with city, address, capacity, image |
| `/admin/team` | Team & roles (**Super Admin**) | Create / edit / deactivate / delete admins; role Super Admin or Admin; per-section permissions |
| `/admin/payments` | Payments (**Super Admin**) | Gateway Demo / Razorpay / Stripe, test / live mode, public keys, checkout name, payment methods, Razorpay test checkout, Stripe form preview |
| `/admin/policies` | Policies (**Super Admin**) | Edit / preview / publish Terms, Privacy, Refund policy; restore template |
| `/admin/settings` | Settings (**Super Admin**) | Company & contact, booking rules (accept bookings, fee, max tickets, cancellation window), coupons CRUD, reset demo data |
| `/admin/account` | My account (everyone) | Profile, role and access, change password |

Every admin route checks a permission. **Admins** only see the sections a Super Admin granted (dashboard, events, bookings, categories, venues); Team, Payments, Policies and Settings are Super Admin only.

---

## 3. Data model

These are the shapes used now; they map directly to database tables in Phase 2.

```
Category { id, name, icon, art, color }          // art = 3D illustration key
Venue    { id, name, city, address, capacity, image }
Event    { id, slug, title, categoryId, venueId, city, date, time, duration,
           language, ageLimit, image, description, highlights[], tags[],
           artists[{ name, role, image }], organizer,
           tickets[{ id, name, price, total, sold, description }],
           featured, status: 'published' | 'draft', video?, createdAt }   // video = YouTube / mp4 trailer
Booking  { id, eventId, name, email, phone,
           items[{ ticketId, name, price, qty }],
           subtotal, discount, fee, total, count, coupon, paymentMethod,
           payment { gateway: 'demo'|'razorpay'|'stripe', mode, paymentId, simulated? },
           status: 'confirmed' | 'pending' | 'cancelled', createdAt }
User     { id: 'u_<phone>', phone, name, email, createdAt }
Admin    { id, name, email, role: 'super' | 'admin', permissions[], active,
           salt, hash, createdAt, createdBy, lastLoginAt }
Settings { company { legalName, supportEmail, supportPhone, address, website, gstin, grievanceOfficer },
           booking { bookingsOpen, feeRate, maxPerBooking, cancellationHours },
           coupons [{ code, type: 'percent'|'flat', value, maxDiscount, minOrder, expiresOn, active }],
           payments { provider, mode, keyId, stripeKey, merchantName, methods { upi, card, netbanking, wallet } },
           legal { terms, privacy, refund: { title, body, updatedAt } } }
```

Phase 2 additions: these become tables, plus `Payment` (order / intent id, signature, status, refunds), more roles (organiser, scanner staff), `TicketSeat` (seated venues) and `AuditLog`.

---

## 4. Business rules (implemented)

All of these are configured by the Super Admin (defaults shown):

- Convenience fee: **5%** of the order after discount.
- Coupons: `EVENTRA20` (20% off, max ₹500) and `FIRSTSHOW` (₹100 off orders of ₹499 or more). Percent or flat, min order, expiry, on/off.
- Maximum **10 tickets per booking**; quantity is capped by remaining stock per tier.
- **Accept bookings** switch pauses all checkouts.
- Booking a ticket increases `sold`; cancelling releases the seats.
- Customers can cancel up to **48 hours** (configurable) before the event starts.
- Admin access: Super Admin everything; Admin only granted sections.
- Draft and past events are hidden from the public site.
- Events with bookings cannot be deleted (unpublish them instead). Categories and venues in use cannot be deleted.

---

## 5. Folder structure

```
src/
  main.jsx, App.jsx            entry and routes (admin is lazy-loaded)
  index.css                    Tailwind v4 theme: fonts, brand colours, components
  data/seed.js                 dummy categories, venues, events, bookings
  lib/utils.js                 dates, currency, pricing, coupons
  store/StoreContext.jsx       app state and actions (swap for API calls later)
  store/AuthContext.jsx        admin auth, roles, permission guards
  lib/permissions.js           roles and permissions
  lib/razorpay.js, stripe.js   payment gateways
  data/settings.js, legal.js   platform settings defaults, policy templates
  components/                  EventCard, Img, Modal, StatusBadge, FakeQR, Logo, CategoryIcon
  layouts/                     SiteLayout (navbar and footer), AdminLayout (sidebar)
  pages/site/                  Home, Events, EventDetail, Checkout, BookingSuccess, MyBookings, NotFound
  pages/admin/                 Login, Dashboard, Events, EventForm, Bookings, Categories, Venues, Settings
```

---

## 6. Roadmap

### Phase 1: Frontend prototype ✅ (this repository)
All pages above, responsive design, dummy data, localStorage persistence, customer OTP demo, **Super Admin / Admin roles**, **Razorpay and Stripe checkout (test mode)**, editable policy pages, platform settings, 3D category tiles, carousels, event trailers.

### Phase 2: Backend and real data
- Choose **Supabase** (fastest: Postgres, Auth, Storage and row-level security) or **Node + Express + PostgreSQL / Prisma** (full control).
- REST endpoints: `GET /events`, `GET /events/:slug`, `POST /bookings`, `GET /me/bookings`, and admin CRUD under `/admin/*`.
- Replace the reducer actions in `StoreContext.jsx` with API calls (TanStack Query recommended for caching).
- Image uploads to Supabase Storage, S3 or Cloudinary in place of image URLs.
- Customer login with phone OTP or Google; move admin auth and roles to the server (same `lib/permissions.js` rules enforced on every API call), audit log, 2FA.
- Settings, coupons and policies as tables, editable only by Super Admins (`GET|PUT /settings/:section`).
- **Stock locking:** reserve seats for 10 minutes while the customer pays, inside a DB transaction, to prevent overselling.

### Phase 3: Payments and tickets
- Server-side payments: Razorpay orders + signature check, Stripe PaymentIntents (`POST /payments/stripe/intent`); confirm bookings only after the gateway **webhook** verifies payment. Secrets in server env (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`).
- Real signed QR codes, emailed PDF tickets (Resend or SES), SMS / WhatsApp confirmation.
- Refund flow for cancellations through the gateway API.
- Coupon usage limits and per-event coupons (basic coupon management already exists).

### Phase 4: Growth and operations
- Entry scanning app or page for gate staff (scan QR, mark checked-in).
- Seat-map selection for theatres and stadiums.
- Organiser self-serve portal ("List your event") with payouts.
- SEO: SSR or prerendering for event pages, Open Graph tags, sitemap.
- Analytics: funnel (view → checkout → paid), sales per channel.
- Wishlist / "Interested" saved to the account, reviews, recommendations.

---

## 7. Design system

- **Colours:** brand violet (`brand-50` to `brand-950`, defined in `src/index.css`) with pink and amber accents; neutral zinc greys; dark `zinc-950` hero sections.
- **Type:** Sora for headings (`font-display`), Plus Jakarta Sans for body text.
- **Components:** `.btn`, `.btn-primary`, `.btn-outline`, `.btn-dark`, `.input`, `.label`, `.card`, `.table-base` in `index.css`; React components `Select`, `Toggle`, `EventCard`/`EventRow`, `FeaturedHero`, `CategoryArt`, `RichText`.
- **Category art:** 3D illustrations (Microsoft Fluent Emoji 3D, MIT) in `public/categories/`.
- **Imagery:** Unsplash placeholder photos. Swap them for licensed event artwork before launch. A gradient fallback appears if an image fails to load.
- To re-brand, change the `--color-brand-*` values and the logo in `components/Logo.jsx`.
