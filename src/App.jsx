import { Suspense, lazy, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchLiveEvents } from "./store/slices";
import { Layout, ProtectedRoute, ScrollToTop } from "./components/layout/Routing";
import { Spinner } from "./components/ui";

import { useAuth } from "./context/AuthContext";
import { useToast } from "./context/ToastContext";
import { useCalendarReminders } from "./hooks";

/* Route-level code splitting */
const HomePage = lazy(() => import("./pages/HomePage"));
const BrowsePage = lazy(() => import("./pages/BrowsePage"));
const ItemDetailPage = lazy(() => import("./pages/ItemDetailPage"));
const BookingPage = lazy(() => import("./pages/BookingPage"));
const ConfirmationPage = lazy(() => import("./pages/ConfirmationPage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const FavoritesPage = lazy(() => import("./pages/FavoritesPage"));
const LiveEventsPage = lazy(() => import("./pages/LiveEventsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const CartPage = lazy(() => import("./pages/CartPage").then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import("./pages/CartPage").then((m) => ({ default: m.CheckoutPage })));
const AboutPage = lazy(() => import("./pages/InfoPages").then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./pages/InfoPages").then((m) => ({ default: m.ContactPage })));
const dash = (name) => lazy(() => import("./pages/DashboardPage").then((m) => ({ default: m[name] })));
const DashboardLayout = dash("DashboardLayout");
const ProfileTab = dash("ProfileTab");
const BookingsTab = dash("BookingsTab");
const ReviewsTab = dash("ReviewsTab");
const SettingsTab = dash("SettingsTab");

export default function App() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const toast = useToast();

  /* Listen for upcoming calendar event reminders in-website */
  useCalendarReminders(user?.email, toast);

  /* fetch live events on mount, then refresh every 5 minutes */
  useEffect(() => {
    dispatch(fetchLiveEvents());
    const t = setInterval(() => dispatch(fetchLiveEvents()), 5 * 60 * 1000);
    return () => clearInterval(t);
  }, [dispatch]);

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<Spinner label="Loading Memento…" />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="explore" element={<BrowsePage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="category/:slug" element={<BrowsePage />} />
            <Route path="item/:id" element={<ItemDetailPage />} />
            <Route path="live" element={<LiveEventsPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="login" element={<AuthPage mode="login" />} />
            <Route path="signup" element={<AuthPage mode="signup" />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="book/:id" element={<BookingPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="confirmation/:bookingId" element={<ConfirmationPage />} />
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="dashboard/favorites" element={<FavoritesPage />} />
              <Route path="dashboard" element={<DashboardLayout />}>
                <Route index element={<ProfileTab />} />
                <Route path="bookings" element={<BookingsTab />} />
                <Route path="reviews" element={<ReviewsTab />} />
                <Route path="settings" element={<SettingsTab />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
