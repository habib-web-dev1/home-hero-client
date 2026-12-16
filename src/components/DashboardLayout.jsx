import { Suspense, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, Link, useLocation, useNavigate } from "react-router";
import { FiArrowUpRight, FiCalendar, FiClipboard, FiGrid, FiMail, FiLogOut, FiMenu, FiMoon, FiPlusCircle, FiSun, FiTool, FiUser, FiUsers, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import Brand from "./Brand";
import { useAuth } from "../context/useAuth";

function Navigation({ close }) {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const links = [
    ["", "Overview", FiGrid], ["my-bookings", "My bookings", FiCalendar],
    ["profile", "Profile", FiUser],
  ];
  const tools = [
    ["calendar", "Booking calendar", FiCalendar],
    ["requests", "Service requests", FiClipboard], ["my-services", "My services", FiTool],
    ["add-service", "Add service", FiPlusCircle],
  ];
  function renderLink([path, label, Icon]) {
    return <NavLink end key={path} to={path ? "/dashboard/" + path : "/dashboard"} onClick={close}>
      <Icon />{label}
    </NavLink>;
  }
  async function leave() {
    try {
      await logOut();
      if (user?.demo) return;
      navigate("/", { replace: true });
    } catch { toast.error("Could not sign out. Please try again."); }
  }
  return (
    <div className="db-navigation">
      <div className="flex items-center justify-between"><Brand />
        {close && <button className="hh-icon" aria-label="Close navigation" onClick={close}><FiX /></button>}
      </div>
      <nav aria-label="Dashboard">
        <h2>Account</h2>{links.map(renderLink)}
        {!user.readOnly && ["provider", "admin"].includes(user.role) && <><h2>Provider</h2>{tools.map(renderLink)}</>}
        {user.role === "admin" && <><h2>Administration</h2>{renderLink(["manage-users", "Manage users", FiUsers])}
          {renderLink(["inbox", "Contact inbox", FiMail])}</>}
      </nav>
      <div className="db-exit">
        <Link to="/planner/calendar"><FiCalendar />Home planner</Link>
        <Link to="/services"><FiArrowUpRight />Browse services</Link>
        <button onClick={leave}><FiLogOut />Sign out</button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const drawer = useRef(null);
  const [dark, setDark] = useState(document.documentElement.dataset.theme === "dark");
  useEffect(() => {
    document.title = "Dashboard | HomeHero";
    drawer.current.close();
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    const wide = matchMedia("(min-width: 1024px)");
    const dismiss = () => { if (wide.matches) drawer.current?.close(); };
    wide.addEventListener("change", dismiss);
    return () => wide.removeEventListener("change", dismiss);
  }, []);
  function toggleTheme() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try { localStorage.setItem("theme", theme); } catch { /* Session only */ }
  }
  return (
    <div className="db-shell">
      <aside className="db-side"><Navigation /></aside>
      <dialog ref={drawer} className="db-drawer" aria-label="Dashboard navigation"
        onClick={e => { if (e.target === drawer.current) drawer.current.close(); }}>
        <Navigation close={() => drawer.current.close()} />
      </dialog>
      <div className="min-w-0">
        <header className="db-header">
          <button className="lg:hidden p-2 text-xl" aria-label="Open navigation" onClick={() => drawer.current.showModal()}><FiMenu /></button>
          <span className="capitalize font-bold">{user.role === "user" ? "Customer" : user.role} dashboard</span>
          <button className="hh-icon ml-auto" aria-label={dark ? "Use light theme" : "Use dark theme"} onClick={toggleTheme}>
            {dark ? <FiSun /> : <FiMoon />}
          </button>
          <Link className="db-avatar" to="/dashboard/profile" aria-label="Open profile">
            {(user.displayName || user.email).slice(0, 1).toUpperCase()}
          </Link>
        </header>
        <main className="db-main"><Suspense fallback={<p className="hh-wrap py-12" role="status">Loading…</p>}><Outlet /></Suspense></main>
      </div>
    </div>
  );
}
