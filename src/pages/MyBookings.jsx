import { useContext, useState } from "react";
import { Link } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiCalendar, FiMapPin, FiRefreshCw } from "react-icons/fi";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";
import { API_ENDPOINTS } from "../config/api";
import { privateApi } from "../config/privateApi";
import { priceOf } from "../catalog";
import { readListing } from "../planner";
import BookingModal from "../components/BookingModal";

const labels = {
  pending: "Pending", confirmed: "Confirmed", "in-progress": "In progress",
  completed: "Completed", declined: "Declined", cancelled: "Cancelled",
};
const actions = {
  pending: [["confirm", "Confirm"], ["decline", "Decline"]],
  confirmed: [["start", "Start visit"], ["cancel", "Cancel"]],
  "in-progress": [["complete", "Mark complete"]],
};
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Dhaka",
});

function visitDate(booking) {
  const date = new Date(booking.startsAt || booking.bookingDate);
  return Number.isNaN(+date) ? "Date unavailable" : dateFormat.format(date);
}

export default function MyBookings({ provider = false }) {
  const { user } = useContext(AuthContext);
  const client = useQueryClient();
  const [filter, setFilter] = useState("");
  const [repeat, setRepeat] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const endpoint = API_ENDPOINTS.bookings + (provider ? "/provider" : "");
  const visits = useQuery({
    queryKey: ["bookings", user.uid, provider],
    queryFn: async ({ signal }) => (await privateApi.get(endpoint, { signal })).data,
    refetchInterval: 30000, staleTime: 0, gcTime: 0, retry: 1,
  });
  const items = (visits.data || []).filter(item => !filter || item.status === filter);

  async function change(item, action, title) {
    const result = await Swal.fire({
      titleText: title + "?", text: item.serviceName + " · " + visitDate(item),
      showCancelButton: true, confirmButtonText: title, cancelButtonText: "Go back",
      confirmButtonColor: "#047857",
    });
    if (!result.isConfirmed) return;
    setBusy(true);
    try {
      await privateApi.patch(endpoint + "/" + item._id, { action, version: item.version ?? 0 });
      toast.success("Booking updated");
      for (const key of ["availability", "providers", "provider"]) client.invalidateQueries({ queryKey: [key] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update this visit.");
    } finally {
      await visits.refetch();
      setBusy(false);
    }
  }

  async function bookAgain(item) {
    setBusy(true);
    try {
      const service = await readListing(String(item.serviceId));
      if (!service || service.example || service.bookable === false || service.provider?.email !== item.providerEmail) {
        toast.info("This provider no longer offers that service.");
        return;
      }
      setRepeat({ service, previous: item });
    } catch { toast.error("Could not check the current listing. Please try again."); }
    finally { setBusy(false); }
  }

  async function review(item) {
    const stars = await Swal.fire({
      titleText: "Rate your visit", input: "select", inputValue: "5",
      inputOptions: { 5: "5 stars", 4: "4 stars", 3: "3 stars", 2: "2 stars", 1: "1 star" },
      showCancelButton: true, confirmButtonText: "Continue",
    });
    if (!stars.isConfirmed) return;
    const comment = await Swal.fire({
      titleText: "Share your experience", input: "textarea", inputAttributes: { maxlength: "2000" },
      inputValidator: text => !text.trim() && "Write a short review.",
      showCancelButton: true, confirmButtonText: "Submit review",
    });
    if (!comment.isConfirmed) return;
    setBusy(true);
    try {
      await privateApi.post(API_ENDPOINTS.addReview(item.serviceId), { rating: Number(stars.value), comment: comment.value });
      for (const key of ["services", "provider", "providers"]) client.invalidateQueries({ queryKey: [key] });
      toast.success("Review published");
    } catch {
      toast.error("Unable to publish this review.");
    } finally {
      await visits.refetch();
      setBusy(false);
    }
  }

  return (
    <section className="visit-page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">{provider ? "Service requests" : "My bookings"}</h1>
          <p className="mt-2 text-sm">All times are in Dhaka (UTC+6).</p>
        </div>
        <div className="flex items-center gap-2">
          <select aria-label="Filter by status" className="visit-button" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(labels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <button className="visit-button" onClick={() => visits.refetch()} aria-label="Refresh bookings"><FiRefreshCw /></button>
        </div>
      </div>
      {visits.isPending ? <p role="status">Loading visits…</p> :
        visits.isError ? <p role="alert">Unable to load visits. Use refresh to retry.</p> :
        !items.length ? <article><p>{filter ? "No visits match this status." : "No visits yet."}</p>
          {!provider && <Link to="/services" className="hh-accent font-bold">Explore services</Link>}</article> :
        items.map(item => {
          const editable = ["pending", "confirmed"].includes(item.status);
          const future = item.startsAt && new Date(item.startsAt).getTime() > visits.dataUpdatedAt;
          return (
            <article key={item._id}>
              <div className="flex flex-wrap justify-between gap-3">
                <h2 className="text-xl font-bold">{item.serviceName}</h2>
                <span className="visit-badge" data-status={item.status}>{labels[item.status] || item.status}</span>
              </div>
              <strong>{priceOf(item)} · {provider ? item.userName : item.providerEmail || "Provider not linked"}</strong>
              <p><FiCalendar /> {visitDate(item)} · {item.timeSlot || "Time not set"}</p>
              {item.address && <p><FiMapPin /> {item.address.replace(" | ", ", ")}</p>}
              {item.instructions && <div className="whitespace-pre-wrap text-sm">{item.instructions}</div>}
              {provider && item.status === "confirmed" && future && <small>Start this visit at the scheduled time.</small>}
              <div hidden={user.readOnly} className={user.readOnly ? "hidden" : "flex flex-wrap gap-2"}>
                {!user.demo && !provider && ["completed", "cancelled", "declined"].includes(item.status) &&
                  <button className="visit-button" disabled={busy} onClick={() => bookAgain(item)}>Book again</button>}
                {provider ? actions[item.status]?.map(([action, label]) => (
                  <button className="visit-button" key={action} disabled={busy || (action === "start" && future)}
                    onClick={() => change(item, action, label)}>{label}</button>
                )) : editable ? (
                  <>
                    {item.providerEmail && <button className="visit-button" disabled={busy} onClick={() => setEditing(item)}>Reschedule</button>}
                    <button className="visit-button" disabled={busy} onClick={() => change(item, "cancel", "Cancel visit")}>Cancel visit</button>
                  </>
                ) : item.status === "completed" && (
                  item.hasReviewed ? <span className="hh-accent">Reviewed</span> :
                    <button className="visit-button" disabled={busy} onClick={() => review(item)}>Write review</button>
                )}
              </div>
            </article>
          );
        })}
      {repeat && <BookingModal {...repeat} onClose={() => setRepeat(null)} />}
      {editing && <BookingModal booking={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}
