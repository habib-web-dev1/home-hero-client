import { useState } from "react";
import { Link } from "react-router";
import { FiArrowRight, FiArrowUpRight, FiClock, FiMapPin, FiStar } from "react-icons/fi";
import { teamFeedback } from "../demoReviews";
import { dhakaDay } from "../locations";
import { useProviders } from "../useProviders";

function ProviderCard({ team, day, checking }) {
  const [failed, setFailed] = useState(false);
  const areas = [...new Set(team.listings.map(item => item.serviceArea?.split(", ").slice(0, 2).join(", ")).filter(Boolean))];
  const location = areas.join(" · ") || [team.area, team.city].filter(Boolean).join(", ");
  const categories = [...new Set(team.listings.map(item => item.category))];
  return <Link className="top-team" to={"/providers/" + team.teamId} state={{ day, home: true }}>
    <div className="top-portrait">
      {failed ? <span>{team.name[0]}</span> :
        <img src={"/teams/" + team.teamId + ".webp"} width="112" height="112" alt=""
          loading="lazy" onError={() => setFailed(true)} />}
    </div>
    <h3>{team.name}</h3>
    <div className="flex flex-wrap justify-center items-center gap-2 text-sm">
      {team.demo && <span className="demo-badge">Demo</span>}
      <strong className="inline-flex items-center gap-1"><FiStar fill="#fbbf24" stroke="#b45309" />
        {team.rating.toFixed(1)}</strong>
      <span>{team.reviewCount} {team.reviewCount === 1 ? "review" : "reviews"}</span>
    </div>
    <p className="text-sm mt-3">{categories.join(" · ")}</p>
    <p className="text-sm mb-5"><FiMapPin className="inline mr-1" />{location}</p>
    <div className="mt-auto">
      <div className="top-availability">
        <FiClock />{checking ? "Checking times…" : team.slots.length ?
          team.slots.length + " open " + (team.slots.length === 1 ? "slot" : "slots") + " from " + team.slots[0] : "No open slots"}
      </div>
      <strong className="hh-accent inline-flex items-center gap-1 mt-4 text-sm">View profile <FiArrowUpRight /></strong>
    </div>
  </Link>;
}

export default function TopProviders() {
  const [offset, setOffset] = useState(() => new Date(Date.now() + 21600000).getUTCHours() >= 17 ? 1 : 0);
  const day = dhakaDay(offset);
  const { data, isPending, isError, refetch, isPlaceholderData } = useProviders(day);
  const teams = (data || []).map(teamFeedback)
    .filter(team => team.rating > 0 && team.listings.length)
    .sort((a, b) => b.rating - a.rating || Number(Boolean(a.demo)) - Number(Boolean(b.demo)) ||
      b.reviewCount - a.reviewCount || a.name.localeCompare(b.name))
    .slice(0, 4);

  return <section className="hh-wrap market-section" id="top-providers" aria-labelledby="top-title">
    <div className="market-title">
      <h2 id="top-title">Top-rated providers</h2>
      <Link to={"/providers?day=" + day}>All providers <FiArrowRight /></Link>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <p className="text-sm">AI-generated portraits. {teams.some(team => team.demo) && "Demo ratings are fictional examples."}</p>
      <div className="flex items-center gap-2 text-sm">
        <span>Dhaka time</span>
        {["Today", "Tomorrow"].map((label, i) =>
          <button key={label} type="button" className="visit-button" aria-pressed={offset === i}
            onClick={() => setOffset(i)}>{label}</button>)}
      </div>
    </div>
    {isError ? <button className="db-link" onClick={() => refetch()}>Could not load providers. Retry</button> :
      isPending ? <p role="status">Checking availability…</p> :
      !teams.length ? <p>No rated teams available yet.</p> :
      <div className="top-grid" aria-busy={isPlaceholderData}>
        {teams.map(team => <ProviderCard key={team.teamId} team={team} day={day} checking={isPlaceholderData} />)}
      </div>}
  </section>;
}
