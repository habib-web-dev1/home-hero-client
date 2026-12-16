import { useState } from "react";
import { Link } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiSave, FiX } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { API_BASE_URL } from "../config/api";
import { privateApi } from "../config/privateApi";
import { days, startTimes } from "../providerSettings";
import LocationPicker from "./LocationPicker";
import TeamPortrait from "./TeamPortrait";

const endpoint = API_BASE_URL + "/provider-profile";

async function crop(file) {
  if (file.size > 8 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Select a JPG, PNG or WebP up to 8 MB.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const size = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 448;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 448, 448);
    ctx.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 448, 448);
    return canvas.toDataURL("image/jpeg", 0.84);
  } finally { bitmap.close(); }
}

export default function ProviderEditor() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["provider-settings", user.uid],
    queryFn: async ({ signal }) => (await privateApi.get(endpoint, { signal })).data,
    retry: 1, refetchOnWindowFocus: false, gcTime: 0,
  });
  if (query.isPending) return <p role="status">Loading public profile…</p>;
  if (query.isError) return <button className="db-link" onClick={() => query.refetch()}>Could not load public profile. Retry</button>;
  return <Editor initial={query.data} />;
}

function Editor({ initial }) {
  const { user, setUser } = useAuth();
  const client = useQueryClient();
  const [saved, setSaved] = useState(initial);
  const [bio, setBio] = useState(initial.bio);
  const [areas, setAreas] = useState(initial.serviceAreas);
  const [hours, setHours] = useState(initial.hours);
  const [photo, setPhoto] = useState();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  function editDay(index, pair) {
    setHours(hours.map((old, i) => i === index ? pair : old));
  }
  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setMessage("");
    try { setPhoto(await crop(file)); }
    catch (error) { setMessage(error instanceof DOMException ? "Choose a readable image." : error.message); }
    finally { setBusy(false); }
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const invalid = hours.findIndex(pair => pair && !startTimes.some(t => t >= pair[0] && t < pair[1]));
    if (invalid >= 0) return setMessage("Include at least one appointment start on " + days[invalid] + " or mark it closed.");
    setBusy(true);
    try {
      const { data } = await privateApi.patch(endpoint, { bio, serviceAreas: areas, hours, photo, version: saved.version });
      setSaved(data);
      setPhoto(undefined);
      setBio(data.bio);
      setUser(prev => ({ ...prev, teamId: data.teamId, photoVersion: data.photoVersion, demoPhoto: data.demoPhoto }));
      client.setQueryData(["provider-settings", user.uid], data);
      for (const key of ["providers", "provider", "services", "availability", "listings"]) {
        client.invalidateQueries({ queryKey: [key] });
      }
      setMessage(user.demo ? "Saved in this demo tab only." : "Public profile saved.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save changes. Please try again.");
    } finally { setBusy(false); }
  }
  const preview = photo === undefined ? saved.demoPhoto : photo;
  return <form className="db-panel db-stack" onSubmit={submit} onChange={() => setMessage("")}>
    <div className="db-row">
      <h2>Public provider profile</h2>
      {!user.demo && saved.teamId && <Link className="db-link" to={"/providers/" + saved.teamId}>View public profile</Link>}
    </div>
    <fieldset className="db-stack min-w-0" disabled={busy}>
      <div className="flex flex-wrap items-center gap-4">
        {preview ? <img className="rounded-full size-24 object-cover" alt="Photo preview" src={preview} /> :
          <TeamPortrait teamId={saved.teamId} name={user.displayName || "Provider"} photoVersion={photo === null ? null : saved.photoVersion} eager />}
        <div className="min-w-0">
          <label>Team photo
            <input className="block max-w-full mt-2 text-sm file:cursor-pointer file:mr-3 file:rounded-lg file:bg-emerald-700 file:text-white file:p-2"
              type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
          </label>
          <p className="db-muted mt-2">JPG, PNG or WebP · 8 MB max · Centered square crop</p>
          {(preview || (saved.photoVersion && photo !== null)) &&
            <button type="button" className="db-link mt-2" onClick={() => { setPhoto(null); setMessage(""); }}>Remove photo</button>}
        </div>
      </div>
      <label>Team bio
        <textarea className="db-control block w-full mt-2" maxLength={600} rows={4} value={bio}
          onChange={event => setBio(event.target.value)} placeholder="Describe your team, experience and specialties." />
        <small>{bio.length}/600</small>
      </label>
      <div>
        <h3 className="font-bold">Service areas</h3>
        <p className="db-muted">Choose up to 10 areas for all your services. Remove all to restore individual listing areas.</p>
        {!areas.length && saved.suggestedAreas?.length > 0 && <p className="text-sm mt-2">Listing areas · {saved.suggestedAreas.join(" · ")}</p>}
        <div className="flex flex-wrap gap-2 my-3">{areas.map(area =>
          <button key={area} type="button" className="visit-button inline-flex items-center gap-2" aria-label={"Remove " + area}
            onClick={() => { setAreas(areas.filter(a => a !== area)); setMessage(""); }}>{area}<FiX /></button>)}</div>
        {areas.length < 10 && <p className="font-bold mt-3 mb-2">Add a service area</p>}
        {areas.length < 10 && <LocationPicker onChange={area => {
          if (area && !areas.includes(area)) setAreas([...areas, area]);
          setMessage(areas.includes(area) ? "That area is already listed." : "");
        }} />}
      </div>
      <div>
        <h3 className="font-bold">Weekly working hours · Dhaka</h3>
        <p className="db-muted mb-3">Visits start at {startTimes.join(", ")}. Only starts before closing time are offered. Existing visits stay scheduled.</p>
        {days.map((day, index) => <div key={day} className="flex flex-wrap items-center gap-2 border-t border-current/10 py-3">
          <label className="inline-flex items-center gap-2 w-32">
            <input type="checkbox" checked={Boolean(hours[index])} onChange={e => editDay(index, e.target.checked ? ["09:00", "18:00"] : null)} />{day}
          </label>
          {!hours[index] ? <span className="db-muted">Closed</span> : <div className="flex items-center gap-2">
            {["opens", "closes"].map((label, i) => <label key={label} className="text-sm">{i ? "Close" : "Open"}
              <input type="time" className="db-control block mt-1 w-32" required aria-label={day + " " + label}
                value={hours[index][i]} onChange={e => editDay(index, hours[index].map((t, j) => i === j ? e.target.value : t))} />
            </label>)}
          </div>}
        </div>)}
      </div>
    </fieldset>
    <div className="db-row">
      <button className="hh-primary" disabled={busy}><FiSave />Save public profile</button>
      <span role="status">{message}</span>
    </div>
  </form>;
}
