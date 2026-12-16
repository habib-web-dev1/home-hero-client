import { days, areaSummary } from "../providerSettings";
import TeamPortrait from "../components/TeamPortrait";
import ReviewMode from "../components/ReviewMode";
import { teamFeedback } from "../demoReviews";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FiArrowLeft, FiArrowUpRight, FiCalendar, FiMapPin, FiStar } from "react-icons/fi";
import { API_BASE_URL } from "../config/api";
import { priceOf } from "../catalog";
import ServiceImage from "../components/ServiceImage";

import { dhakaDay } from "../locations";

export default function ProviderProfile() {
  const { teamId } = useParams();
  return <Team key={teamId} teamId={teamId} />;
}

function Team({ teamId }) {
  const { state } = useLocation();
  const [day, setDay] = useState(() => state?.day >= dhakaDay() ? state.day : dhakaDay());
  const [time, setTime] = useState(state?.time || "");
  const [choice, setChoice] = useState(state?.serviceId || "");
  const { data: live, isError, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["provider", teamId, day],
    queryFn: async ({ signal }) => {
      const response = await fetch(API_BASE_URL + "/providers/" + encodeURIComponent(teamId) + "?day=" + day, { signal });
      if (!response.ok) throw new Error(response.status === 404 ? "Profile not found" : "Could not load this profile");
      return response.json();
    },
    placeholderData: previous => previous, refetchInterval: 30000, retry: 1,
  });
  const data = live && teamFeedback(live);
  const demo = data?.demo;
  const selected = data?.listings.find(item => item._id === choice) || data?.listings[0];
  const available = !isPlaceholderData && !isError && data?.slots.includes(time);
  const filters = new URLSearchParams(state?.filters);
  filters.delete("demoReviews");
  const back = state?.home ? "/#top-providers" : state?.catalog?.startsWith("/services") ? state.catalog : "/providers?" + filters;
  function changeDay(next) {
    if (next && next >= dhakaDay()) { setDay(next); setTime(""); }
  }
  return <main className="market">
    <div className="hh-wrap py-9">
      <Link className="team-link mb-6" to={back}><FiArrowLeft /> Back to {state?.home ? "home" : back.startsWith("/providers") ? "providers" : "services"}</Link>
      {!data ? isError ? <div role="alert">{error.message} · <button className="db-link" onClick={() => refetch()}>Retry</button></div> :
        <p role="status">Loading provider…</p> : <>
        {demo && <ReviewMode />}
        <header className="team-hero">
          <TeamPortrait teamId={data.teamId} photoVersion={data.photoVersion} name={data.name} eager />
          <div>
            <p className="text-sm font-semibold inline-flex items-center gap-2"><FiMapPin />{areaSummary(data.areas) || [data.area, data.city].filter(Boolean).join(", ")}</p>
            <h1 className="my-2">{data.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm font-bold">
              <a className="inline-flex items-center gap-1" href="#reviews"><FiStar fill={data.rating ? "#fbbf24" : "none"} />
                {demo && <span className="demo-badge">Demo</span>}{data.rating ? data.rating.toFixed(1) + " / 5 · " + data.reviews.length + (data.reviews.length === 1 ? " review" : " reviews") : "No reviews yet"}</a>
              <span>{data.listings.length} {data.listings.length === 1 ? "service" : "services"}</span>
              <a href="#availability" className="hh-accent underline">Check availability</a>
            </div>
          </div>
        </header>
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_380px] mt-8">
          <section className="min-w-0">
            {data.bio && <div className="mb-7"><h2>About the team</h2><p className="mt-3 whitespace-pre-wrap">{data.bio}</p></div>}
            <h2>Services</h2>
            {!selected && <p>No active listings.</p>}
            {data.listings.map(item => <Link key={item._id} to={"/services/" + item._id}
              state={{ catalog: "/providers/" + teamId }} className="team-service">
              <ServiceImage service={item} />
              <div><small className="hh-accent font-bold">{item.category}</small>
                <h3>{item.name}</h3>{item.sampleRating && <p className="text-sm">Demo score {item.sampleRating.toFixed(1)}/5</p>}<strong>{priceOf(item)}</strong> {item.unit && <small> · {item.unit}</small>}
              </div>
              <FiArrowUpRight />
            </Link>)}
            <h2 className="mt-8">Service areas</h2>
            {data.areas.map(area => <p key={area} className="mt-3 flex items-center gap-2"><FiMapPin />{area}</p>)}
            {!data.areas.length && <p>No areas listed yet.</p>}
            {data.hours && <div className="mt-8">
              <h2>Working hours</h2>
              <p className="mt-1">Dhaka time (UTC+6)</p>
              <dl className="mt-3">{days.map((day, i) => <div className="db-row py-2 border-b border-current/10" key={day}>
                <dt>{day}</dt><dd>{data.hours[i]?.join(" - ") || "Closed"}</dd>
              </div>)}</dl>
            </div>}
          </section>
          <aside className="market-book db-stack min-w-0" id="availability">
            <h2>Booking availability</h2>
            {selected ? <>
              <label>Service
                <select className="db-control w-full mt-2" value={selected._id} onChange={event => setChoice(event.target.value)}>
                  {data.listings.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
                </select>
              </label>
              <label>Visit date
                <input type="date" className="db-control w-full mt-2" min={dhakaDay()} value={day} onChange={event => changeDay(event.target.value)} />
              </label>
              <div className="flex gap-4 text-sm"><button className="db-link" onClick={() => changeDay(dhakaDay())}>Today</button>
                <button className="db-link" onClick={() => changeDay(dhakaDay(1))}>Tomorrow</button></div>
              <div aria-live="polite">
                <strong className="text-sm flex items-center gap-2 mb-3"><FiCalendar />Start times · Dhaka (UTC+6)</strong>
                {isError ? <button className="db-link" onClick={() => refetch()}>Availability unavailable. Retry</button> :
                  isPlaceholderData ? <p>Checking times…</p> : !data.slots.length ? <p>No open times on this date. Choose another day.</p> :
                  <div className="flex flex-wrap gap-2">{data.slots.map(slot =>
                    <button className="visit-button" key={slot} aria-pressed={slot === time} onClick={() => setTime(slot)}>{slot}</button>)}</div>}
              </div>
              <p className="text-sm">Choose a time to carry it into your request. Availability is checked again before booking.</p>
              <Link className="hh-primary" state={{ catalog: "/providers/" + teamId }}
                to={"/services/" + selected._id + (available ? "?day=" + day + "&time=" + time : "")}>
                {available ? "Continue at " + time : "View service"} · {priceOf(selected)}</Link>
            </> : <p>No visits available.</p>}
          </aside>
          <section id="reviews" className="db-panel">
            <h2>{demo ? "Demo reviews" : "Customer reviews"}</h2>
            {!data.reviews.length && <p className="mt-3">No reviews yet. Customers can review a service after a completed visit.</p>}
            {data.reviews.map((review, i) => <article key={i} className="mt-4 border-t border-current/15 pt-4">
              <strong>{demo && "Demo "}{review.rating}/5 · {review.service}</strong>
              <p className="mt-2 whitespace-pre-wrap">{review.comment}</p>
            </article>)}
          </section>
        </div>
      </>}
    </div>
  </main>;
}
