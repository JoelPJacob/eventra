import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { RequireAdmin } from './store/AuthContext';

import SiteLayout from './layouts/SiteLayout';
import Home from './pages/site/Home';
import Events from './pages/site/Events';
import EventDetail from './pages/site/EventDetail';
import Checkout from './pages/site/Checkout';
import BookingSuccess from './pages/site/BookingSuccess';
import MyBookings from './pages/site/MyBookings';
import NotFound from './pages/site/NotFound';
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
          <Route index element={<Dashboard />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="events/new" element={<EventForm />} />
          <Route path="events/:id/edit" element={<EventForm />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="venues" element={<AdminVenues />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}
