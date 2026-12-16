import { Link } from "react-router";
import { FiArrowUp, FiArrowUpRight } from "react-icons/fi";
import Brand from "./Brand";

const groups = [
  ["Popular services", ["House Cleaning", "Plumbing", "Electrical Work", "Painting"].map(
    name => [name, "/services?category=" + encodeURIComponent(name)]
  )],
  ["Explore", [["All services", "/services"], ["About us", "/about"], ["Home care blog", "/blog"], ["Contact us", "/contact"]]],
  ["Your account", [["Dashboard", "/dashboard"], ["My bookings", "/dashboard/my-bookings"], ["Profile", "/dashboard/profile"]]],
];

export default function Footer() {
  return (
    <footer className="hh-footer">
      <div className="hh-wrap">
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:py-16">
          <div className="col-span-full lg:col-span-1">
            <Brand />
            <p className="my-5 max-w-xs leading-7">Find local professionals for everyday repairs, cleaning and home care.</p>
            <Link to="/services" className="hh-accent inline-flex items-center gap-2 font-bold">
              Browse services <FiArrowUpRight />
            </Link>
          </div>
          {groups.map(([heading, items]) => (
            <nav key={heading} aria-label={heading}>
              <h2 className="mb-3 text-base font-bold text-white">{heading}</h2>
              {items.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}
            </nav>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-white/15 py-5 text-xs sm:text-sm">
          <span>&copy; {new Date().getFullYear()} HomeHero</span>
          <a href="#root" className="flex items-center gap-2 py-3">Back to top <FiArrowUp /></a>
        </div>
      </div>
    </footer>
  );
}
