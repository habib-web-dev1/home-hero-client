import { useState } from "react";
import { FiHome } from "react-icons/fi";
import { categories } from "../catalog";

export default function ServiceImage({ service, eager }) {
  const [failed, setFailed] = useState("");
  const Icon = categories[service.category] || FiHome;
  return (
    <div className="market-picture" data-illustration={service.image?.startsWith("/bangladesh/") || undefined} aria-hidden="true">
      {service.image && failed !== service.image ? (
        <img src={service.image} alt="" loading={eager ? "eager" : "lazy"} onError={() => setFailed(service.image)} />
      ) : <Icon />}
    </div>
  );
}
