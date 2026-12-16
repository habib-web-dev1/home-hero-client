import { portraitUrl } from "../providerSettings";
import { useState } from "react";

export default function TeamPortrait({ teamId, name, photoVersion, eager = false }) {
  const [failed, setFailed] = useState(null);
  const initials = (name || "Provider").trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  const src = portraitUrl(teamId, photoVersion) || ( /^bd-team-\d{2}$/.test(teamId) ? "/teams/" + teamId + ".webp" : "");
  const showPhoto = src && failed !== src;
  const label = photoVersion ? "Team photo for " + name : "AI-generated portrait for " + name;
  return (
    <span className="team-portrait" title={showPhoto ? label : name}>
      {showPhoto ? <>
        <img src={src} width="112" height="112" alt={label}
          loading={eager ? "eager" : "lazy"} onError={() => setFailed(src)} />
        {!photoVersion && <small aria-hidden="true">AI</small>}
      </> : <span aria-hidden="true">{initials}</span>}
    </span>
  );
}
