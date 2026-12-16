import LocationPicker from "./LocationPicker";
import { demoUser } from "../config/demo";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { FiCalendar, FiX } from "react-icons/fi";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS } from "../config/api";
import { priceOf } from "../catalog";

const endpoint = API_ENDPOINTS.bookings;
const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dhaka" }).format(new Date());

export default function BookingModal({ service, booking, previous, onClose, selectedDay, selectedTime }) {
  const dialog = useRef(null);
  const client = useQueryClient();
  const navigate = useNavigate();
  const id = booking?.serviceId || service?._id;
  const [street, region] = (booking?.address || previous?.address || "").split(" | ");
  const [day, setDay] = useState(() => {
    const previous = booking?.bookingDate?.slice(0, 10);
    if (selectedDay && selectedDay >= today() && /^\d{4}-\d{2}-\d{2}$/.test(selectedDay)) return selectedDay;
    return previous > today() ? previous : today();
  });
  const [time, setTime] = useState(day === selectedDay ? selectedTime || "" : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slots = useQuery({
    queryKey: ["availability", id, day], enabled: Boolean(day && day >= today()),
    queryFn: async ({ signal }) => (await privateApi.get(endpoint + "/availability/" + id, {
      params: { day }, signal,
    })).data,
    staleTime: 0, retry: 1, refetchInterval: 30000,
  });

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy || !slots.data?.includes(time)) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    fields.address = fields.address.trim() + " | " + fields.region;
    delete fields.region;
    if (fields.address.length > 300) return setError("Shorten the street address to fit 300 characters including the area.");
    const visit = { ...fields, bookingDate: day, timeSlot: time };
    setBusy(true);
    setError("");
    try {
      if (booking) {
        await privateApi.patch(endpoint + "/" + booking._id, {
          ...visit, action: "reschedule", version: booking.version ?? 0,
        });
      } else {
        await privateApi.post(endpoint, { ...visit, serviceId: id, ...(demoUser && { demoService: service }) });
      }
      client.invalidateQueries({ queryKey: ["bookings"] });
      for (const key of ["availability", "providers", "provider"]) client.invalidateQueries({ queryKey: [key] });
      toast.success(booking ? "New date requested" : "Visit requested");
      onClose();
      if (!booking) navigate("/dashboard/my-bookings");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save the request. Please try again.");
      if (err.response?.status === 409) {
        setTime("");
        slots.refetch();
        client.invalidateQueries({ queryKey: ["bookings"] });
      }
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="visit-dialog" aria-labelledby="visit-title"
      onCancel={e => busy ? e.preventDefault() : onClose()}>
      <form onSubmit={submit}>
        <div className="flex items-center justify-between gap-2">
          <h2 id="visit-title" className="text-2xl font-extrabold">{booking ? "Reschedule visit" : "Request a visit"}</h2>
          <button type="button" className="hh-icon" disabled={busy} onClick={onClose} aria-label="Close booking"><FiX /></button>
        </div>
        <div className="visit-summary"><strong>{service?.name || booking?.serviceName}</strong>
          <strong>{priceOf(service || booking)}</strong></div>
        <label>Visit date
          <input type="date" min={today()} required value={day}
            onChange={e => { setDay(e.target.value); setTime(""); setError(""); }} />
        </label>
        <fieldset>
          <legend>Available start times · Dhaka (UTC+6)</legend>
          {!day || day < today() ? <p>Choose today or a future date.</p> :
            slots.isPending ? <p role="status">Checking availability…</p> :
            slots.isError ? <p>{slots.error.response?.data?.message || "Could not load times."} <button type="button" className="underline" onClick={() => slots.refetch()}>Retry</button></p> :
            !slots.data.length ? <p>No times left. Choose another date.</p> :
            <div className="flex flex-wrap gap-2">{slots.data.map(slot => (
              <button key={slot} type="button" className="visit-button" aria-pressed={slot === time}
                onClick={() => { setTime(slot); setError(""); }}>{slot === time ? "Selected " : ""}{slot}</button>
            ))}</div>}
        </fieldset>
        <LocationPicker inline name="region" initial={region || service?.serviceAreas?.[0] || service?.serviceArea} />
        <label>House and street
          <input name="address" autoComplete="street-address" required maxLength={300} pattern=".*\S.*"
            defaultValue={street} placeholder="House, road and landmark" />
        </label>
        <label>Instructions (optional)
          <textarea name="instructions" rows={2} maxLength={2000} defaultValue={booking?.instructions ?? previous?.instructions}
            placeholder="Access details or notes for your provider" />
        </label>
        <p>{demoUser ? "Use a fictional address. This practice request stays in your tab." : booking ? "Changing the time releases your previous slot and requests a new confirmation." :
          "Your provider will receive the address and your request for confirmation."}</p>
        {error && <p role="alert" className="font-bold">{error}</p>}
        <button className="hh-primary" disabled={busy || !slots.data?.includes(time)}>
          <FiCalendar /> {busy ? "Saving…" : demoUser ? "Save demo visit" : booking ? "Request new time" : "Send request"}
        </button>
      </form>
    </dialog>
  );
}
