import { Suspense, useEffect } from "react";
import PlannerProvider from "./PlannerProvider";
import Navbar from "./Navbar";
import { Outlet, useLocation } from "react-router";
import Footer from "./Footer";

const Layout = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const section = pathname.split("/")[1];
    const titles = { services: "Services", planner: "Home planner", about: "About", contact: "Contact",
      blog: "Home care guides", login: "Sign in", register: "Create an account" };
    document.title = (titles[section] || "Local home services") + " | HomeHero";
  }, [pathname]);

  return (
    <PlannerProvider>
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<p className="hh-wrap py-12" role="status">Loading…</p>}><Outlet /></Suspense>
      </main>
      <Footer />
    </div>
    </PlannerProvider>
  );
};

export default Layout;
