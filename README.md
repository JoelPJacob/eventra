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
- **Admin panel:** `/admin/login` by default. The path and login are set in `.env` (`VITE_ADMIN_PATH`, `VITE_ADMIN_EMAIL`, `VITE_ADMIN_PASSWORD`). It is deliberately not linked on the public site. The only entry point is the company name in the footer copyright line.

## Notes

- All data is dummy data stored in your browser (localStorage). Admin changes appear on the public site immediately.
- To restore the original data, go to **Admin → Settings → Reset demo data**.
- Test coupons: `EVENTRA20` and `FIRSTSHOW`. Payment is simulated.

See [PLAN.md](PLAN.md) for the full feature plan, data model and roadmap (backend, payments, launch).
