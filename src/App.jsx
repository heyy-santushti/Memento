import React, { lazy, Suspense } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { UIProvider } from "./context/ui";
import { AuthProvider, useAuth } from "./context/auth";
import { DataProvider } from "./context/data";
import Navbar from "./components/Navbar";
import { Breadcrumbs, Footer, ScrollAndTrack } from "./components/Layout";
import ErrorBoundary from "./components/ErrorBoundary";
import { Skeletons } from "./components/CardGrid";
import Home from "./pages/Home";
import Listing from "./pages/Listing";
import { CATEGORIES } from "./config/env";

/* Code splitting: these pages are downloaded only when visited. */
const Detail = lazy(() => import("./pages/Detail"));
const Booking = lazy(() => import("./pages/Booking"));
const Confirmation = lazy(() => import("./pages/Confirmation"));
const Cart = lazy(() => import("./pages/Cart"));
const Favorites = lazy(() => import("./pages/Favorites"));
const Shared = lazy(() => import("./pages/Favorites").then((m) => ({ default: m.Shared })));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Admin = lazy(() => import("./pages/Admin"));
const About = lazy(() => import("./pages/Info").then((m) => ({ default: m.About })));
const Contact = lazy(() => import("./pages/Info").then((m) => ({ default: m.Contact })));
const NotFound = lazy(() => import("./pages/Info").then((m) => ({ default: m.NotFound })));

/* Protected route. The server checks permissions again on every request. */
function Private({ admin, children }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();
  if (!ready) return <div className="container"><Skeletons count={3} /></div>;
  if (!user) return <div className="state"><h2>Please log in</h2><Link className="button" to="/login" state={{ from: pathname }}>Log in</Link></div>;
  if (admin && user.role !== "admin") return <div className="state"><h2>Admins only</h2></div>;
  return children;
}

function Pages() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<div className="container"><Skeletons count={3} /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          {CATEGORIES.map((c) => (
            <Route key={c.type} path={c.path} element={<Listing key={c.type} type={c.type} />} />
          ))}
          <Route path="/explore" element={<Listing key="explore" />} />
          <Route path="/weekend" element={<Listing key="weekend" weekend />} />
          <Route path="/item/:id" element={<Detail />} />
          <Route path="/book/:id" element={<Booking />} />
          <Route path="/confirmation/:id" element={<Confirmation />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Favorites />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/shared/:id" element={<Shared />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
          <Route path="/admin" element={<Private admin><Admin /></Private>} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <UIProvider>
      <AuthProvider>
        <DataProvider>
          <a className="skip" href="#main">Skip to content</a>
          <ScrollAndTrack />
          <Navbar />
          <main id="main">
            <Breadcrumbs />
            <Pages />
          </main>
          <Footer />
        </DataProvider>
      </AuthProvider>
    </UIProvider>
  );
}
