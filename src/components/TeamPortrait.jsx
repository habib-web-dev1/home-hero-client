import { useState } from "react";

export default function TeamPortrait({ teamId, name, eager = false }) {
  const [failed, setFailed] = useState(null);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  const showPhoto = /^bd-team-\d{2}$/.test(teamId) && failed !== teamId;
  const label = "AI-generated portrait for " + name;
  return (
    <span className="team-portrait" title={showPhoto ? label : name}>
      {showPhoto ? <>
        <img src={"/teams/" + teamId + ".webp"} width="112" height="112" alt={label}
          loading={eager ? "eager" : "lazy"} onError={() => setFailed(teamId)} />
        <small aria-hidden="true">AI</small>
      </> : <span aria-hidden="true">{initials}</span>}
    </span>
  );
}
