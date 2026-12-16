import ProviderEditor from "../components/ProviderEditor";
import { portraitUrl } from "../providerSettings";
import { useState } from "react";
import { FiSave, FiUser } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS } from "../config/api";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.displayName || "");
  const [photo, setPhoto] = useState(user.photoURL || "");
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const provider = user.role === "provider" || (user.role === "admin" && !user.readOnly);
  const avatar = user.demoPhoto || portraitUrl(user.teamId, user.photoVersion) || user.photoURL;
  async function submit(event) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setMessage("");
    const photoURL = photo.trim() || null;
    let saved = false;
    try {
      await updateUser({ displayName: name.trim(), photoURL });
      saved = true;
      await privateApi.patch(API_ENDPOINTS.users + "/me", { name: name.trim(), photoURL });
      setMessage("Profile saved.");
    } catch {
      setMessage(saved ? "Your sign-in profile was saved. Save again to retry the account directory update." :
        "Could not save this profile. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return (
    <div className="db-stack max-w-3xl">
      <h1>My profile</h1>
      <section className="db-panel flex flex-wrap items-center gap-5">
        {avatar && avatar !== failed ?
          <img className="size-16 rounded-full object-cover" referrerPolicy="no-referrer" onError={() => setFailed(avatar)} src={avatar} alt="" /> :
          <span className="db-avatar"><FiUser /></span>}
        <div className="min-w-0"><h2>{user.displayName || "HomeHero member"}</h2>
          <p className="db-muted">{user.email}</p></div>
        <span className="visit-badge capitalize">{user.role === "user" ? "Customer" : user.role}</span>
      </section>
      {provider && <ProviderEditor />}
      <form className="db-stack db-panel" onSubmit={submit}>
        <h2>Personal details</h2>
        <label>Display name
          <input disabled={user.readOnly} className="db-control block mt-2 w-full" autoComplete="name" required maxLength={80}
            value={name} onChange={e => { setName(e.target.value); setMessage(""); }} /></label>
        {!provider && <><label>Profile photo URL
          <input disabled={user.readOnly} className="db-control block mt-2 w-full" placeholder="https://…" type="url" pattern="https://.+" maxLength={2048}
            value={photo} onChange={e => { setPhoto(e.target.value); setMessage(""); }} /></label>
        <p className="db-muted">Leave the photo URL blank to remove your current photo.</p></>}
        <div className="db-row">
          <button className="hh-primary" disabled={user.readOnly || busy || !name.trim()}><FiSave />{busy ? "Saving…" : "Save changes"}</button>
          <span role="status">{message}</span>
        </div>
      </form>
    </div>
  );
}
