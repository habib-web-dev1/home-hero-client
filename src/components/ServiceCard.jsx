import TeamPortrait from "./TeamPortrait";
import { serviceFeedback } from "../demoReviews";
import { Link, useLocation } from "react-router";
import { FiArrowUpRight, FiMapPin, FiStar } from "react-icons/fi";
import { areaOf, priceOf } from "../catalog";
import PlanActions from "./PlanActions";
import ServiceImage from "./ServiceImage";

export default function ServiceCard({ service, viewMode }) {
  const location = useLocation();
  const { _id, name, category, provider, example } = service;
  const { demo, averageRating, reviewCount, reviews } = serviceFeedback(service);
  const team = service.teamId || (example && provider?.id);
  return (
    <div className="plan-card">
    <article className={"market-card " + (viewMode === "list" ? "horizontal" : "")}>
      <ServiceImage service={service} />
      <div className="market-copy">
        <div className="flex items-center justify-between flex-wrap gap-2 text-sm font-semibold">
          <span className="hh-accent">{category}</span>
          {reviewCount > 0 && (
            <span className="inline-flex items-center gap-1"><FiStar fill="#fbbf24" stroke="#b45309" />
              {demo && <span className="demo-badge">Demo</span>}{Number(averageRating).toFixed(1)} ({reviewCount})</span>
          )}
        </div>
        <h3><Link className="listing-link" state={{ catalog: location.pathname === "/services" ? location.pathname + location.search : null }}
          to={"/services/" + _id}>{name}</Link></h3>
        {!example && service.bookable === false && <p className="font-bold">Booking unavailable</p>}
        {service.unit && <p>{service.unit}</p>}
        {team ? <Link className="team-link" to={"/providers/" + team} state={{ catalog: location.pathname + location.search }}>
          <TeamPortrait teamId={team} photoVersion={service.photoVersion} name={provider.name} />
          <span>{provider.name}</span> <FiArrowUpRight aria-hidden="true" /></Link> : provider?.name && <p>{provider.name}</p>}
        {areaOf(service) && <p className="inline-flex items-center gap-1"><FiMapPin /> {areaOf(service)}</p>}
        {demo && <blockquote className="demo-excerpt">
          <strong>Demo review</strong>
          <span className="line-clamp-3">{reviews.at(-1).comment}</span>
        </blockquote>}
        <div className="mt-auto flex items-center justify-between pt-5 text-lg font-extrabold">
          {priceOf(service)} <FiArrowUpRight className="hh-accent" />
        </div>
      </div>
    </article>
    <PlanActions service={service} />
    </div>
  );
}
