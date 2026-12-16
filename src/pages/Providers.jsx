import ReviewMode from "../components/ReviewMode";
import { previewTeam } from "../demoReviews";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { FiArrowUpRight, FiClock, FiMapPin, FiSearch, FiStar } from "react-icons/fi";
import LocationPicker from "../components/LocationPicker";
import { API_BASE_URL } from "../config/api";
import { dhakaDay } from "../locations";

const times = ["09:00", "11:00", "13:00", "15:00", "17:00"];
const includes = (value, text) => (value || "").toLowerCase().includes(text.toLowerCase());

export default function Providers() {
  const [params, setParams] = useSearchParams();
  const get = key => params.get(key) || "";
  const search = get("q").trim();
  const category = get("category");
  const location = get("location");
  const rating = get("rating");
  const availability = get("availability");
  const today = dhakaDay();
  const day = /^\d{4}-\d{2}-\d{2}$/.test(get("day")) && get("day") >= today ? get("day") : today;
  const { data, isError, refetch, isPending, isPlaceholderData } = useQuery({
    queryKey: ["providers", day],
    queryFn: async ({ signal }) => {
      const response = await fetch(API_BASE_URL + "/providers?day=" + day, { signal });
      if (!response.ok) throw new Error("Directory unavailable");
      return (await response.json()).providers;
    },
    placeholderData: previous => previous, retry: 1, refetchInterval: 30000,
  });
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const demo = get("demoReviews") === "1";
  const teams = demo && data ? data.map(previewTeam) : data || [];
  const categories = [...new Set(teams.flatMap(team => team.listings.map(item => item.category)))].sort();
  const results = [];
  for (const team of teams) {
    if (rating === "new" ? team.reviewCount : rating && !(team.rating >= Number(rating))) continue;
    if (availability === "open" ? !team.slots.length : availability && !team.slots.includes(availability)) continue;
    const teamMatch = includes([team.name, team.city, team.area].join(" "), search);
    const matches = team.listings.filter(item =>
      (!category || item.category === category) &&
      (!location || includes(item.serviceArea, location)) &&
      (teamMatch || includes([item.name, item.category, item.serviceArea].join(" "), search))
    );
    if (!matches.length && (category || location || !teamMatch)) continue;
    results.push({ team, matches });
  }
  const reset = () => setParams(demo ? { demoReviews: "1" } : {}, { replace: true });
  return <div className="market">
    <div className="hh-wrap py-10">
      <h1>Find a provider</h1>
      <p className="mt-3">Explore local teams and check their open times before booking.</p>
      <ReviewMode />
      <section className="directory-filters db-panel mt-7" aria-label="Provider filters">
        <label className="directory-search">Search
          <span className="db-control flex items-center gap-2"><FiSearch />
            <input type="search" className="min-w-0 flex-1 bg-transparent" placeholder="Team, service or area"
              value={get("q")} onChange={e => update("q", e.target.value)} maxLength={160} />
          </span>
        </label>
        <label>Service category
          <select className="db-control" value={category} onChange={e => update("category", e.target.value)}>
            <option value="">All categories</option>
            {categories.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <div>Division, district &amp; area
          <LocationPicker initial={location} onChange={value => update("location", value)} />
        </div>
        <label>{demo ? "Demo rating" : "Customer rating"}
          <select className="db-control" value={rating} onChange={e => update("rating", e.target.value)}>
            <option value="">All ratings</option>
            <option value="4.5">4.5 stars &amp; up</option>
            <option value="4">4 stars &amp; up</option>
            <option value="3">3 stars &amp; up</option>
            <option value="new">No reviews yet</option>
          </select>
        </label>
        <label>Visit date
          <input className="db-control" type="date" min={today} value={day} onChange={e => update("day", e.target.value)} />
        </label>
        <label>Availability · Dhaka time
          <select className="db-control" value={availability} onChange={e => update("availability", e.target.value)}>
            <option value="">All teams</option>
            <option value="open">Any open time</option>
            {times.map(slot => <option key={slot} value={slot}>Open at {slot}</option>)}
          </select>
        </label>
        <div className="directory-days flex items-center flex-wrap gap-4">
          <button className="db-link" onClick={() => update("day", "")}>Today</button>
          <button className="db-link" onClick={() => update("day", dhakaDay(1))}>Tomorrow</button>
          <button className="db-link ml-auto" onClick={reset}>Clear filters</button>
        </div>
      </section>
      <div className="my-6 font-bold" role="status">
        {isError ? <button className="db-link" onClick={() => refetch()}>Could not load teams. Retry</button> :
          isPending || isPlaceholderData ? "Checking availability…" :
          results.length + " of " + teams.length + " teams" + (location ? " · " + location : "")}
      </div>
      {data && !isError && !isPlaceholderData && (!results.length ?
        <div className="db-panel"><h2>No matching teams</h2>
          <p className="my-3">Try another date, area or rating.</p>
          <button className="hh-primary" onClick={reset}>Show all teams</button></div> :
        <div className="directory-grid">
          {results.map(({ team, matches }) => {
            const time = times.includes(availability) ? availability : "";
            const first = matches[0];
            const place = first?.serviceArea?.split(", ").slice(0, 2).join(", ") || [team.area, team.city].filter(Boolean).join(", ");
            return <Link key={team.teamId} className="directory-card db-panel" to={"/providers/" + team.teamId + (demo ? "?demoReviews=1" : "")}
              state={{ day, time, serviceId: first?._id, filters: "?" + params }}>
              <div className="flex items-center gap-3">
                <div className="team-initials" aria-hidden="true">{team.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</div>
                <div><h3>{team.name}</h3><p className="flex items-center gap-1 text-sm"><FiMapPin />{place}</p></div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FiStar fill={team.reviewCount ? "#fbbf24" : "none"} />
                {demo && "Demo "}{team.reviewCount ? team.rating.toFixed(1) + " (" + team.reviewCount + ")" : "No reviews yet"}
                <span>·</span>{team.listings.length} {team.listings.length === 1 ? "service" : "services"}
              </div>
              <div className="flex flex-wrap gap-2">
                {[...new Set(matches.map(item => item.category))].map(name => <span key={name} className="directory-tag">{name}</span>)}
              </div>
              <div className="mt-auto pt-3 border-t border-current/10 text-sm">
                <p className="flex gap-2 items-center"><FiClock />{time ? "Open at " + time : team.slots.length ?
                  team.slots.length + (team.slots.length === 1 ? " open time" : " open times") + " from " + team.slots[0] : "No open times on this date"}</p>
                <strong className="hh-accent mt-3 flex justify-between items-center">View profile <FiArrowUpRight size={19} /></strong>
              </div>
            </Link>;
          })}
        </div>)}
    </div>
  </div>;
}
