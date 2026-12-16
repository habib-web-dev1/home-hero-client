import LocationPicker from "./LocationPicker";
import catalog from "../data/bangladesh.json";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useAuth } from "../context/useAuth";
import { categories } from "../catalog";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS as api } from "../config/api";

export default function ListingForm({ service, done, cancel }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const choices = new Set(Object.keys(categories));
  if (service?.category) choices.add(service.category);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    for (const field of Object.keys(values)) {
      values[field] = values[field].trim();
      if (!values[field]) return setError("Please complete every field.");
    }
    values.price = Number(values.price);
    if (!service) values.currency = "BDT";
    setSaving(true);
    setError("");
    try {
      if (service) await privateApi.patch(api.serviceById(service._id), values);
      else await privateApi.post(api.services, {
        ...values, provider: { name: user.displayName || user.email, email: user.email },
      });
      client.invalidateQueries({ queryKey: ["services"] });
      client.invalidateQueries({ queryKey: ["listings"] });
      toast.success(service ? "Service updated" : user.demo ? "Demo service added" : "Service published");
      done();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this service. Please try again.");
      setSaving(false);
    }
  }

  return (
    <form className="db-panel db-stack" onSubmit={save}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label>Service name<input name="name" className="db-control w-full mt-2" defaultValue={service?.name} required /></label>
        <label>Category<select name="category" required defaultValue={service?.category || ""} className="db-control w-full mt-2">
          <option value="" disabled>Select a category</option>
          {[...choices].map(option => <option key={option}>{option}</option>)}
        </select></label>
        <div className="col-span-full"><p className="db-muted mb-2">Listing area applies when no team-wide areas are set under Profile.</p><LocationPicker inline name="serviceArea" initial={service?.serviceArea || service?.provider?.location} /></div>
        <label>Price ({service && service.currency !== "BDT" ? "USD" : "৳ BDT"})<input name="price" type="number" step="0.01" min="0.01" required className="db-control w-full mt-2"
          defaultValue={service?.price?.$numberInt ?? service?.price} /></label>
      </div>
      {user.demo ? <label>Service illustration
        <select className="db-control w-full mt-2" name="image" defaultValue={service?.image || ""} required>
          <option value="" disabled>Choose an illustration</option>
          {catalog.services.map(s => <option value={s.image} key={s.id}>{s.name}</option>)}
        </select>
      </label> : <label>Image URL<input type="url" name="image" placeholder="https://…" required defaultValue={service?.image}
        className="db-control w-full mt-2" /></label>}
      <label>Description<textarea rows={5} name="description" required defaultValue={service?.description}
        className="db-control w-full mt-2" placeholder="Describe what is included and what customers should prepare." /></label>
      <p className="db-muted">Listed by {service?.provider?.name || user.displayName || user.email} · {user.email}</p>
      {error && <p role="alert">{error}</p>}
      <div className="db-row">
        <button type="button" disabled={saving} onClick={cancel} className="db-control">Cancel</button>
        <button disabled={saving} className="hh-primary">{saving ? "Saving…" : service ? "Save changes" : user.demo ? "Add demo service" : "Publish service"}</button>
      </div>
    </form>
  );
}
