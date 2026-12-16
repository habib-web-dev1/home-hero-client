import { Link, NavLink, Navigate, useParams } from "react-router";
import { useQueries } from "@tanstack/react-query";
import { FiCalendar, FiColumns, FiHeart, FiSearch } from "react-icons/fi";
import { usePlanner } from "../usePlanner";
import { readListing } from "../planner";
import { areaOf, priceOf } from "../catalog";
import ServiceCard from "../components/ServiceCard";
import ServiceImage from "../components/ServiceImage";
import Finder from "../components/Finder";
import Calendar from "../components/Calendar";

function Selections({ type }) {
  const plan = usePlanner();
  const ids = plan[type];
  const compare = type === "compare";
  const listings = useQueries({ queries: ids.map(id => ({
    queryKey: ["services", "selection", id], retry: 1, staleTime: 0,
    queryFn: ({ signal }) => readListing(id, signal),
  })) });
  return <section className="db-stack">
    <div className="db-row">
      <h2>{compare ? "Compare up to three services" : "Favorite services"}</h2>
      {compare && ids.length > 0 && <button className="db-link" disabled={plan.busy} onClick={() => plan.save({ compare: [] })}>Clear comparison</button>}
    </div>
    {!ids.length && <div className="market-steps">
      <p>Choose {compare ? "Compare" : "Save"} on a service card to add it here.</p>
      <Link className="hh-primary mt-4" to="/services">Browse services</Link>
    </div>}
    <div className={compare ? "plan-compare" : "market-grid"}>
      {listings.map(({ data, isPending, isError, refetch }, i) => {
        const id = ids[i];
        const remove = <button className="db-link" disabled={plan.busy} onClick={() => plan.toggle(type, id)}>Remove</button>;
        if (!data) return <div className="db-panel" key={id}>
          <p>{isPending ? "Loading…" : isError ? "Could not load service." : "Listing no longer available."}</p>
          {isError && <button className="db-link mr-4" onClick={() => refetch()}>Retry</button>}{!isPending && remove}</div>;
        if (!compare) return <ServiceCard key={id} service={data} />;
        return <article className="db-panel" key={id}>
          <ServiceImage service={data} />
          <h3>{data.name}</h3>
          <strong className="hh-accent">{priceOf(data)}</strong>
          <dl>
            <dt>Provider</dt><dd>{data.provider?.name || "Not listed"}</dd>
            {data.unit && <><dt>Price unit</dt><dd>{data.unit}</dd></>}
            {data.example ? <dd>Sample only</dd> : data.bookable === false && <dd>Booking unavailable</dd>}
            <dt>Area</dt><dd>{areaOf(data) || "Not listed"}</dd>
            <dt>Rating</dt><dd>{data.reviewCount ? Number(data.averageRating).toFixed(1) + " / 5 · " + data.reviewCount + " reviews" : "No reviews"}</dd>
            <dt>Scope</dt><dd>{data.description}</dd>
          </dl>
          <div className="db-row mt-auto"><Link className="hh-primary" to={"/services/" + id}>View details</Link>{remove}</div>
        </article>;
      })}
    </div>
  </section>;
}

export default function Planner() {
  const { tool } = useParams();
  const plan = usePlanner();
  if (!tool) return <Navigate replace to="/planner/finder" />;
  const tabs = [
    ["finder", "Service finder", FiSearch], ["saved", "Favorites", FiHeart],
    ["compare", "Compare", FiColumns], ["calendar", "Care calendar", FiCalendar],
  ];
  return <div className="market">
    <div className="hh-wrap db-stack py-10 md:py-14">
      <h1>Home planner</h1>
      <nav className="plan-tabs" aria-label="Home planner">
        {tabs.map(([key, label, Icon]) => <NavLink key={key} to={"/planner/" + key}>
          <Icon />{label} {plan[key]?.length > 0 && <span>{plan[key].length}</span>}
        </NavLink>)}
      </nav>
      {plan.guest && <p>Guest plans stay in this browser. <Link className="underline" to="/login">Sign in</Link> for a separate plan that syncs across devices.</p>}
      {tool === "finder" ? <Finder /> : plan.failed ?
        <button className="db-link" onClick={() => plan.retry()}>Plan unavailable. Retry</button> :
        plan.loadingPlan ? <p>Loading plan…</p> :
        tool === "calendar" ? <Calendar /> :
        ["compare", "saved"].includes(tool) ? <Selections type={tool} /> : <Link to="/planner/finder">Open service finder</Link>}
    </div>
  </div>;
}
