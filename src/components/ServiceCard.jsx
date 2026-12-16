import { Link, useLocation } from "react-router";
import { FiArrowUpRight, FiMapPin, FiStar } from "react-icons/fi";
import { areaOf, priceOf } from "../catalog";
import PlanActions from "./PlanActions";
import ServiceImage from "./ServiceImage";

export default function ServiceCard({ service, viewMode }) {
  const location = useLocation();
  const { _id, name, category, provider, averageRating, reviewCount, example } = service;
  return (
    <div className="plan-card">
    <Link state={{ catalog: location.pathname === "/services" ? location.pathname + location.search : null }} to={"/services/" + _id} className={"market-card " + (viewMode === "list" ? "horizontal" : "")}>
      <ServiceImage service={service} />
      <div className="market-copy">
        <div className="flex items-center justify-between gap-2 text-sm font-semibold">
          <span className="hh-accent">{category}</span>
          {example ? <small>Example</small> : reviewCount > 0 && (
            <span className="inline-flex items-center gap-1"><FiStar fill="#fbbf24" stroke="#b45309" />
              {Number(averageRating).toFixed(1)} ({reviewCount})</span>
          )}
        </div>
        <h3>{name}</h3>
        {!example && service.bookable === false && <p className="font-bold">Booking unavailable</p>}
        {service.unit && <p>{service.unit}</p>}
        {provider?.name && <p>{provider.name}</p>}
        {areaOf(service) && <p className="inline-flex items-center gap-1"><FiMapPin /> {areaOf(service)}</p>}
        <div className="mt-auto flex items-center justify-between pt-5 text-lg font-extrabold">
          {priceOf(service)} <FiArrowUpRight className="hh-accent" />
        </div>
      </div>
    </Link>
    <PlanActions service={service} />
    </div>
  );
}
