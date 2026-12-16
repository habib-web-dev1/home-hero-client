import { useState } from "react";
import { Link } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiChevronLeft, FiChevronRight, FiClock, FiRefreshCw } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { privateApi } from "../config/privateApi";
import { API_BASE_URL } from "../config/api";
import { dhakaDay } from "../locations";
import { startTimes } from "../providerSettings";
import "../styles/provider-calendar.css";

const endpoint = API_BASE_URL + "/provider-calendar";
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const format = (day, options = { weekday: "short", month: "short", day: "numeric" }) =>
  new Date(day).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
const iso = date => date.toISOString().slice(0, 10);
const stamp = (day, time) => Date.parse(day + "T" + time + ":00+06:00");
const full = block => block?.timeSlot.length === startTimes.length;
const within = (pair, time) => pair && time >= pair[0] && time < pair[1];

function useCalendarData(queryKey, path) {
  return useQuery({
    queryKey, queryFn: async ({ signal }) => (await privateApi.get(API_BASE_URL + path, { signal })).data,
    gcTime: 0, staleTime: 0, refetchInterval: 30000, retry: 1,
  });
}

function DayEditor({ day, block, visits, hours, refresh }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [original, setOriginal] = useState(block);
  const [slots, setSlots] = useState(block?.timeSlot || []);
  const [holiday, setHoliday] = useState(block?.holiday || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const all = slots.length === startTimes.length;
  const changed = startTimes.some(t => Boolean(block?.timeSlot.includes(t)) !== slots.includes(t)) ||
    (block?.holiday || "") !== holiday.trim();
  function select(next) {
    setSlots(next);
    setSaved(false);
    setError("");
    if (next.length !== startTimes.length) setHoliday("");
  }
  async function save() {
    setSaving(true);
    setError("");
    try {
      const { data } = await privateApi.patch(endpoint, {
        bookingDate: day, slots, holiday: holiday.trim(), revision: block?.revision || null,
      });
      client.setQueryData(["provider-calendar", user.uid], previous => {
        const rest = (previous || []).filter(item => item.bookingDate !== day);
        return data.cleared ? rest : [...rest, data];
      });
      for (const key of ["providers", "provider", "availability"]) client.invalidateQueries({ queryKey: [key] });
      setOriginal(data.cleared ? undefined : data);
      setSaved(true);
    } catch (err) {
      setError(err.response?.status === 409 ? "A visit or calendar change conflicts with this edit. Check the latest times." :
        err.response?.data?.message || "Unable to save changes. Please retry.");
      refresh();
    } finally { setSaving(false); }
  }
  if (original?.revision !== block?.revision && !saving) return <section className="db-panel db-stack">
    <p role="alert">This date changed elsewhere. Reload its availability before editing.</p>
    <button className="visit-button" onClick={() => {
      setOriginal(block);
      select(block?.timeSlot || []);
      setHoliday(block?.holiday || "");
    }}>Reload date</button>
  </section>;
  return <section className="db-panel db-stack min-w-0">
    <div>
      <h2>{format(day, { dateStyle: "full" })}</h2>
      <p className="db-muted mt-2">{hours ? "Weekly hours · " + hours.join(" – ") : "Closed on the weekly schedule"}</p>
    </div>
    {visits.map(visit => <div className="cal-visit" key={visit._id}>
      <strong>{visit.timeSlot} · {visit.serviceName}</strong>
      <p>{visit.userName || "Customer"} · {visit.status}</p>
    </div>)}
    <fieldset disabled={saving} className="db-stack min-w-0">
      <div className="flex flex-wrap gap-2">
        <button className="visit-button" disabled={Boolean(visits.length)} aria-pressed={all}
          onClick={() => select(startTimes)}>Block full day</button>
        <button className="visit-button" disabled={!slots.length} onClick={() => select([])}>Clear blocks</button>
      </div>
      {visits.length > 0 && <p className="db-muted">Booked times are protected. Manage visits in Service requests.</p>}
      {all && <label>Holiday name (optional, private)
        <input className="db-control w-full mt-2" maxLength={80} placeholder="e.g. Eid holiday" value={holiday}
          onChange={e => { setHoliday(e.target.value); setSaved(false); }} />
      </label>}
      <div className="grid gap-2">
        {startTimes.map(time => {
          const occupied = visits.some(v => v.timeSlot === time);
          const blocked = slots.includes(time);
          const past = stamp(day, time) <= new Date().getTime();
          const closed = !within(hours, time);
          return <button key={time} className="cal-slot" aria-pressed={blocked}
            disabled={occupied || (!blocked && (past || closed))}
            onClick={() => select(blocked ? slots.filter(t => t !== time) : [...slots, time])}>
            <span><FiClock />{time}</span>
            <span>{occupied ? "Booked" : blocked ? "Blocked · unblock" : past ? "Past" : closed ? "Outside hours" : "Open · block"}</span>
          </button>;
        })}
      </div>
      <button className="hh-primary" disabled={!changed} onClick={save}>{saving ? "Saving…" : "Save availability"}</button>
    </fieldset>
    {error && <p role="alert">{error}</p>}
    <p role="status" className="db-muted">{changed ? "Unsaved changes apply only to this date." :
      saved ? "Availability saved." : "Blocks apply to all your services. Clearing them restores your weekly hours."}</p>
  </section>;
}

export default function ProviderCalendar() {
  const { user } = useAuth();
  const today = dhakaDay();
  const [selection, setSelection] = useState(today);
  const selected = selection < today ? today : selection;
  const calendar = useCalendarData(["provider-calendar", user.uid], "/provider-calendar");
  const requests = useCalendarData(["bookings", user.uid, true], "/bookings/provider");
  const profile = useCalendarData(["provider-settings", user.uid], "/provider-profile");
  const sources = [calendar, requests, profile];
  function refresh() { sources.forEach(source => source.refetch()); }
  if (sources.some(source => source.isError)) return <button className="db-link" onClick={refresh}>Calendar unavailable. Retry</button>;
  if (sources.some(source => source.isPending)) return <p role="status">Loading calendar…</p>;

  const visits = requests.data.filter(v => ["pending", "confirmed", "in-progress"].includes(v.status) &&
    v.bookingDate?.slice(0, 10) >= today && v.timeSlot).sort((a, b) => stamp(a.bookingDate.slice(0, 10), a.timeSlot) - stamp(b.bookingDate.slice(0, 10), b.timeSlot));
  const blocks = calendar.data.slice().sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));
  const blockOn = date => blocks.find(item => item.bookingDate === date);
  const visitsOn = date => visits.filter(v => v.bookingDate.slice(0, 10) === date);
  const hoursOn = date => profile.data.hours[new Date(date).getUTCDay()];
  const [year, month] = selected.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  function jump(day) {
    setSelection(day);
    document.getElementById("month-view")?.scrollIntoView({ block: "start" });
  }
  return <div className="db-stack">
    <div className="db-row">
      <div><h1>Booking calendar</h1><p className="db-muted">Dhaka time (UTC+6) · {user.demo ? "Demo changes stay in this tab" : "Shared across your services"}</p></div>
      <div className="flex items-center gap-3">
        <Link className="db-link" to="/dashboard/requests">Service requests</Link>
        <button className="visit-button" aria-label="Refresh calendar" onClick={refresh}><FiRefreshCw /></button>
      </div>
    </div>
    <div className="cal-layout" id="month-view">
      <section className="db-panel db-stack min-w-0">
        <div className="db-row">
          <h2>{format(selected, { month: "long", year: "numeric" })}</h2>
          <div className="flex gap-1">
            <button className="visit-button" aria-label="Previous month" disabled={selected.slice(0, 7) === today.slice(0, 7)}
              onClick={() => setSelection([today, iso(new Date(Date.UTC(year, month - 2, 1)))].sort()[1])}><FiChevronLeft /></button>
            <button className="visit-button" onClick={() => setSelection(today)}>Today</button>
            <button className="visit-button" aria-label="Next month" onClick={() => setSelection(iso(new Date(Date.UTC(year, month, 1))))}><FiChevronRight /></button>
          </div>
        </div>
        <div className="cal-month">
          {week.map(d => <strong key={d}>{d}</strong>)}
          {Array.from({ length: count }, (_, index) => {
            const day = iso(new Date(Date.UTC(year, month - 1, index + 1)));
            const block = blockOn(day);
            const booked = visitsOn(day).length;
            const closed = full(block) || !hoursOn(day);
            const label = [format(day), booked && booked + " visits", block?.holiday || (closed ? "Closed" : block && "Partly blocked")].filter(Boolean).join(", ");
            return <button key={day} data-day={day} style={index === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
              aria-label={label} title={label} disabled={day < today} aria-pressed={day === selected}
              aria-current={day === today ? "date" : undefined} data-closed={closed || undefined}
              onClick={() => setSelection(day)}>
              {index + 1}
              <span>{booked > 0 && <i className="cal-dot" />}{(block || closed) && <i className="cal-dot amber" />}</span>
            </button>;
          })}
        </div>
        <div className="flex items-center gap-2 text-sm flex-wrap">
          <i className="cal-dot" /> Visit <i className="cal-dot amber ml-2" /> Blocked or closed
        </div>
        <Link to="/dashboard/profile" className="db-link">Edit weekly hours</Link>
      </section>
      <DayEditor key={selected} day={selected} block={blockOn(selected)}
        hours={hoursOn(selected)} visits={visitsOn(selected)} refresh={refresh} />
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="db-panel db-stack">
        <h2>Upcoming visits</h2>
        {!visits.length && <p>No upcoming visits.</p>}
        {visits.map(v => <button key={v._id} className="cal-entry" onClick={() => jump(v.bookingDate.slice(0, 10))}>
          <strong>{v.serviceName}</strong><span>{format(v.bookingDate.slice(0, 10))} · {v.timeSlot} · {v.status}</span>
        </button>)}
      </section>
      <section className="db-panel db-stack">
        <h2>Holidays and blocks</h2>
        {!blocks.length && <p>Select a date above to add a holiday or block time.</p>}
        {blocks.map(b => <button key={b.bookingDate} className="cal-entry" onClick={() => jump(b.bookingDate)}>
          <strong>{b.holiday || (full(b) ? "Full day" : b.timeSlot.join(", "))}</strong>
          <span>{format(b.bookingDate, { dateStyle: "medium" })} · Edit</span>
        </button>)}
      </section>
    </div>
  </div>;
}
