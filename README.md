# Eventra – Event Booking Platform

A modern event discovery and booking site with an admin panel, built with Vite, React, Tailwind CSS v4 and React Router.

## Run it

```bash
npm install
cp .env.example .env   # then edit values (admin path, credentials, fees…)
npm run dev
```

Open http://localhost:5173

- **Booking site:** `/`. Users log in with a mobile number and OTP. In demo mode the OTP appears as an on-screen notification.
- **Admin panel:** `/admin/login` by default. The path and the owner (Super Admin) login are set in `.env` (`VITE_ADMIN_PATH`, `VITE_ADMIN_EMAIL`, `VITE_ADMIN_PASSWORD`). It is deliberately not linked on the public site. The only entry point is the company name in the footer copyright line.
- **Roles:** the Super Admin has full access and creates other admins in **Admin → Team**, choosing which sections each Admin can open.
- **Super Admin configuration:** **Payments** (Demo, Razorpay or Stripe gateway, test/live, keys, payment methods), **Policies** (Terms, Privacy and Refund pages), **Settings** (company and contact details, booking rules, coupons).

## Notes

- All data is dummy data stored in your browser (localStorage). Admin changes appear on the public site immediately.
- To restore the original data, go to **Admin → Settings → Reset demo data**.
- Default coupons: `EVENTRA20` and `FIRSTSHOW` (edit them in Admin → Settings). The demo gateway simulates payment; Razorpay and Stripe can be switched on in Admin → Payments with **test** keys. Payments are not verified until the backend exists, so don't use live keys yet.
- Some events have a trailer video (▶ Video badge). Add one to any event with a YouTube or .mp4 link in the event form.
- 3D category illustrations: Microsoft Fluent Emoji 3D (MIT, see `public/categories/LICENSE.txt`). Sample trailers: Mixkit free stock videos.

See [PLAN.md](PLAN.md) for the full feature plan, data model and roadmap (backend, payments, launch).
