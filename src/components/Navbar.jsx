import { portraitUrl } from "../providerSettings";
import LocationPicker from "../components/LocationPicker";
import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { FiArrowUpRight, FiLogOut, FiMenu, FiMoon, FiSearch, FiSun, FiUser, FiX } from "react-icons/fi";
import { AuthContext } from "../context/AuthContext";
import Brand from "./Brand";

const links = [
  ["/", "Home"], ["/services", "Services"], ["/providers", "Providers"], ["/planner", "Planner"], ["/about", "About"],
  ["/blog", "Blog"], ["/contact", "Contact"],
];

function ServiceSearch() {
  const dialog = useRef(null);
  const navigate = useNavigate();

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) params.set(key, value.trim());
    }
    dialog.current.close();
    navigate({ pathname: "/services", search: params.toString() });
  }

  return (
    <>
      <button className="hh-icon" aria-label="Search services" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}><FiSearch /></button>
      <dialog ref={dialog} className="hh-search" aria-labelledby="search-title"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <form onSubmit={search} className="grid gap-5 p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 id="search-title" className="text-2xl font-extrabold">Find a service</h2>
            <button type="button" aria-label="Close search" className="hh-icon"
              onClick={() => dialog.current.close()}><FiX /></button>
          </div>
          <label>What do you need?
            <span><FiSearch /><input autoFocus name="search" placeholder="Cleaning, plumbing..." maxLength={160} /></span>
          </label>
          <LocationPicker />
          <button className="hh-primary">Search services <FiSearch /></button>
        </form>
      </dialog>
    </>
  );
}

export default function Navbar() {
  const { user, logOut, loading } = useContext(AuthContext);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const avatar = user?.demoPhoto || portraitUrl(user?.teamId, user?.photoVersion) || user?.photoURL;
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const toggle = useRef(null);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname, search]);
  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      } else if (event.type !== "keydown" && !menu.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open]);

  function switchTheme() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try { localStorage.setItem("theme", theme); } catch { /* Storage may be disabled. */ }
  }

  async function signOut() {
    try {
      await logOut();
      if (user?.demo) return;
      navigate("/", { replace: true });
      toast.success("Signed out");
    } catch { toast.error("Unable to sign out. Please try again."); }
  }

  const navigation = links.map(([to, label]) => (
    <NavLink key={to} to={to} className={to === "/" && pathname === "/home" ? "active" : undefined}>
      {label}
    </NavLink>
  ));

  return (
    <header className="hh-header">
      <a className="hh-skip" href="#main">Skip to content</a>
      <div className="hh-wrap flex items-center justify-between gap-2">
        <Brand />
        <nav aria-label="Main" className="hh-links hidden min-[1120px]:flex">{navigation}</nav>
        <div className="flex items-center gap-0.5 sm:gap-2">
          <ServiceSearch />
          <button className="hh-icon" onClick={switchTheme}
            aria-label={dark ? "Use light theme" : "Use dark theme"}>
            {dark ? <FiSun /> : <FiMoon />}
          </button>
          {!loading && !user && (
            <div className="hidden items-center gap-5 pl-3 sm:flex">
              <Link to="/login" className="hover:underline">Sign in</Link>
              <Link to="/register" className="hh-primary">Get started <FiArrowUpRight /></Link>
            </div>
          )}
          {user && <Link className="hidden min-[1120px]:block px-3" to="/dashboard">Dashboard</Link>}
          <div className={user ? "relative" : "relative min-[1120px]:hidden"} ref={menu}>
            <button ref={toggle} className="hh-icon" aria-label={user ? "Account menu" : "Navigation menu"}
              aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
              {open ? <FiX /> : user ? (
                avatar ? <img className="size-9 rounded-full object-cover" src={avatar} alt="" /> : <FiUser />
              ) : <FiMenu />}
            </button>
            {open && (
              <nav id="site-menu" aria-label="More links" className="hh-panel" onClick={() => setOpen(false)}>
                <div className="grid min-[1120px]:hidden">{navigation}</div>
                {user ? (
                  <>
                    <p className="truncate px-3 py-2 opacity-75">{user.displayName || user.email}</p>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/dashboard/profile">My profile</Link>
                    <Link to="/dashboard/my-bookings">My bookings</Link>
                    <button onClick={signOut}><FiLogOut /> Sign out</button>
                  </>
                ) : (
                  <div className="grid border-t border-current/10 sm:hidden">
                    <Link to="/login">Sign in</Link><Link to="/register">Get started</Link>
                  </div>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
