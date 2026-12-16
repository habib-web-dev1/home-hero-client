import { useState } from "react";
import { Link } from "react-router";
import { FiArrowRight, FiCheckCircle, FiSend } from "react-icons/fi";
import { API_ENDPOINTS } from "../config/api";
import { useAuth } from "../context/useAuth";

export default function Contact() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (user?.demo) return;
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const response = await fetch(API_ENDPOINTS.contact, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields), signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (response.status === 201 && data.reference) setReceipt(data.reference);
      else setError(data.message || "Message not saved. Please try again.");
    } catch {
      setError("We couldn't confirm delivery. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return <div className="market public-page">
    <div className="hh-wrap plan-split">
      <section className="public-intro">
        <span className="public-label">HomeHero support</span>
        <h1>How can we help?</h1>
        <p>Send a question to the HomeHero team. For booking questions, include the service name and visit date.</p>
        <div className="grid gap-5 mt-8">
          <Link className="db-link" to="/dashboard/my-bookings">Change or cancel a visit <FiArrowRight /></Link>
          <Link className="db-link" to="/planner/finder">Find the right service <FiArrowRight /></Link>
          <Link className="db-link" to="/dashboard/profile">Edit your profile <FiArrowRight /></Link>
        </div>
      </section>
      {receipt ? <section className="plan-match" role="status">
        <FiCheckCircle className="text-4xl hh-accent" /><h2>Message received</h2>
        <p>Your reference is <strong>{receipt}</strong>. Keep it for follow-up.</p>
        <button className="db-link" onClick={() => setReceipt("")}>Send another message <FiArrowRight /></button>
      </section> :
        <form className="db-stack db-panel" onSubmit={submit}>
          <h2>Contact the team</h2>
          <label>Name<input name="name" autoComplete="name" required maxLength={80} defaultValue={user?.displayName}
            className="db-control w-full mt-2" /></label>
          <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} defaultValue={user?.email}
            className="db-control w-full mt-2" /></label>
          <label>Topic<select className="db-control w-full mt-2" name="topic">
            {["Booking", "Account", "Provider", "Other"].map(topic => <option key={topic}>{topic}</option>)}
          </select></label>
          <input name="website" hidden tabIndex={-1} autoComplete="off" />
          <label>Message<textarea className="db-control w-full mt-2" rows={5} name="message" required maxLength={3000} /></label>
          <p className="text-sm">Your details go to the admin inbox. Leave out passwords and payment information.</p>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy || user?.demo} className="hh-primary"><FiSend />{user?.demo ? "Messaging disabled in demo" : busy ? "Sending…" : "Send message"}</button>
        </form>}
    </div>
  </div>;
}
