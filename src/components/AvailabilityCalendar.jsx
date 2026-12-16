import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { API_BASE_URL } from "../config/api";
import { dhakaDay } from "../locations";
import { priceOf } from "../catalog";
import { demoOccupied, demoUser } from "../config/demo";
import { readListing } from "../planner";
import BookingModal from "./BookingModal";
import "../styles/availability.css";

const iso = date => date.toISOString().slice(0, 10);
const format = (day, options) => new Date(day).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const status = info => !info ? "" : info.holiday ? "Holiday" : info.open.length ? "Available" : info.blocked.length ? "Blocked" : "Closed";

export default function AvailabilityCalendar({ service, initialDay, initialTime }) {
  const { user, loading } = useAuth();
  const today = dhakaDay();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(initialDay) && initialDay >= today &&
    Number.isFinite(Date.parse(initialDay)) && iso(new Date(initialDay)) === initialDay;
  const [date, setDate] = useState(valid ? initialDay : today);
  const [slot, setSlot] = useState(valid ? initialTime : "");
  const [request, setRequest] = useState(null);
  const day = date < today ? today : date;
  const month = day.slice(0, 7);
  const id = service._id;
  const listing = useQuery({
    queryKey: ["calendar-listing", id], enabled: Boolean(user && !service.provider),
    queryFn: ({ signal }) => readListing(id, signal), retry: 1,
  });
  const selected = service.provider ? service : listing.data;
  const calendar = useQuery({
    queryKey: ["availability", "month", id, month],
    queryFn: async ({ signal }) => {
      const response = await fetch(API_BASE_URL + "/availability/" + id + "?month=" + month, { signal });
      if (!response.ok) throw new Error("Calendar unavailable");
      const days = await response.json();
      if (demoUser) {
        for (const [date, info] of Object.entries(days)) {
          const taken = info.open.filter(time => demoOccupied(date, time));
          info.open = info.open.filter(time => !taken.includes(time));
          info.blocked = [...info.blocked, ...taken].sort();
        }
      }
      return days;
    },
    refetchInterval: 30000, staleTime: 0, retry: 1,
  });
  const [year, number] = month.split("-").map(Number);
  const first = new Date(month + "-01");
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const info = calendar.data?.[day];
  const time = date === day && info?.open.includes(slot) ? slot : "";
  function choose(next) {
    setDate(next < today ? today : next);
    setSlot("");
  }
  const from = "/services/" + id + "?day=" + day + (time ? "&time=" + time : "");
  return <section className="availability" aria-label="Visit calendar">
    <div className="flex items-center justify-between gap-1">
      <button aria-label="Previous month" disabled={month === today.slice(0, 7)}
        onClick={() => choose(iso(new Date(Date.UTC(year, number - 2, 1))))}><FiChevronLeft /></button>
      <strong aria-live="polite">{format(day, { month: "long", year: "numeric" })}</strong>
      <button aria-label="Next month" disabled={month === "9999-12"}
        onClick={() => choose(iso(new Date(Date.UTC(year, number, 1))))}><FiChevronRight /></button>
    </div>
    <div className="av-grid">
      {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <strong key={d}>{d}</strong>)}
      {Array.from({ length: count }, (_, i) => {
        const value = month + "-" + String(i + 1).padStart(2, "0");
        const state = status(calendar.data?.[value]);
        const label = format(value, { dateStyle: "full" }) + " " + state;
        return <button key={value} data-state={state} disabled={value < today}
          style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
          aria-label={label} title={label} aria-pressed={value === day}
          aria-current={value === today ? "date" : undefined} onClick={() => choose(value)}>
          {i + 1}<i />
        </button>;
      })}
    </div>
    <div className="av-key">
      <span data-state="Available"><i /> Open</span><span data-state="Blocked"><i /> Unavailable</span>
      <span data-state="Holiday"><i /> Holiday</span>
    </div>
    <div className="flex gap-4 text-sm">
      <button className="db-link" onClick={() => choose(today)}>Today</button>
      <button className="db-link" onClick={() => choose(dhakaDay(1))}>Tomorrow</button>
    </div>
    <div aria-live="polite">
      <strong>{format(day, { weekday: "short", day: "numeric", month: "short" })} · Dhaka (UTC+6)</strong>
      {calendar.isError ? <p>Could not load availability. <button className="db-link" onClick={() => calendar.refetch()}>Retry</button></p> :
        !info ? <p>Checking times…</p> : <>
          {info.holiday ? <p>Holiday · Closed all day</p> : <>
            {!info.open.length && <p>No open times. Choose another date.</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              {info.open.map(t => <button key={t} className="visit-button" aria-pressed={time === t}
                onClick={() => setSlot(t)}>{t}</button>)}
            </div>
            {!!info.blocked.length && <p className="mt-3 text-sm">Blocked · {info.blocked.join(", ")}</p>}
          </>}
          {slot && !time && date === day && <p>That time is unavailable. Choose another slot.</p>}
        </>}
    </div>
    {loading ? <p>Checking account…</p> : !user ?
      <Link to="/login" className="hh-primary" state={{ from }}>Sign in to book{time && " at " + time}</Link> :
      user.readOnly ? <p>Booking disabled in the admin demo.</p> :
      listing.isError ? <button onClick={() => listing.refetch()}>Retry loading service</button> :
      selected?.provider?.email === user.email ? <Link className="hh-primary" to="/dashboard/my-services">Manage your services</Link> :
      <button className="hh-primary" disabled={!time || !selected || calendar.isError}
        onClick={() => setRequest({ day, time, service: selected })}>
        {time ? "Request " + time + " · " + priceOf(service) : "Choose an open time"}
      </button>}
    {request && <BookingModal service={request.service} selectedDay={request.day} selectedTime={request.time}
      onClose={() => { setRequest(null); calendar.refetch(); }} />}
  </section>;
}
