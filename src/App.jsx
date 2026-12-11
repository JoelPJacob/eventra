import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { RequireAdmin, RequirePermission } from './store/AuthContext';

import SiteLayout from './layouts/SiteLayout';
import Home from './pages/site/Home';
import Events from './pages/site/Events';
import EventDetail from './pages/site/EventDetail';
import Checkout from './pages/site/Checkout';
import BookingSuccess from './pages/site/BookingSuccess';
import MyBookings from './pages/site/MyBookings';
import NotFound from './pages/site/NotFound';
import Legal from './pages/site/Legal';
import { LEGAL_DOCS } from './data/legal';
import { ADMIN_PATH } from './config';

// Admin panel is lazy-loaded so public visitors never download it.
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminLogin = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminEvents = lazy(() => import('./pages/admin/Events'));
const EventForm = lazy(() => import('./pages/admin/EventForm'));
const AdminBookings = lazy(() => import('./pages/admin/Bookings'));
const AdminCategories = lazy(() => import('./pages/admin/Categories'));
const AdminVenues = lazy(() => import('./pages/admin/Venues'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const AdminTeam = lazy(() => import('./pages/admin/Team'));
const AdminPayments = lazy(() => import('./pages/admin/Payments'));
const AdminPolicies = lazy(() => import('./pages/admin/Policies'));
const AdminAccount = lazy(() => import('./pages/admin/Account'));
const AdminHome = lazy(() => import('./pages/admin/Home'));

// Wraps an admin page in its permission check (see lib/permissions.js).
const guard = (perm, el) => <RequirePermission perm={perm}>{el}</RequirePermission>;

const Loader = () => (
  <div className="grid min-h-[60vh] place-items-center">
    <span className="size-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
  </div>
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:slug" element={<EventDetail />} />
          <Route path="checkout/:slug" element={<Checkout />} />
          <Route path="booking/:id" element={<BookingSuccess />} />
          <Route path="my-bookings" element={<MyBookings />} />
          {LEGAL_DOCS.map((d) => (
            <Route key={d.id} path={d.path.slice(1)} element={<Legal doc={d.id} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path={`${ADMIN_PATH}/login`} element={<AdminLogin />} />
        <Route
          path={ADMIN_PATH}
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminHome dashboard={<Dashboard />} />} />
          <Route path="events" element={guard('events', <AdminEvents />)} />
          <Route path="events/new" element={guard('events', <EventForm />)} />
          <Route path="events/:id/edit" element={guard('events', <EventForm />)} />
          <Route path="bookings" element={guard('bookings', <AdminBookings />)} />
          <Route path="categories" element={guard('categories', <AdminCategories />)} />
          <Route path="venues" element={guard('venues', <AdminVenues />)} />
          {/* Super Admin only */}
          <Route path="team" element={guard('team', <AdminTeam />)} />
          <Route path="payments" element={guard('payments', <AdminPayments />)} />
          <Route path="policies" element={guard('policies', <AdminPolicies />)} />
          <Route path="settings" element={guard('settings', <AdminSettings />)} />
          {/* Everyone */}
          <Route path="account" element={<AdminAccount />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}
