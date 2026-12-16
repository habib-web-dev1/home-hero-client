import { useState } from "react";
import { priceOf } from "../catalog";

export default function Estimate({ service }) {
  const [visits, setVisits] = useState(1);
  const price = Number(service.price?.$numberInt ?? service.price);
  if (!(price > 0)) return null;
  return <details className="plan-estimate">
    <summary>Estimate a budget</summary>
    <label>Number of visits
      <input type="range" min="1" max="12" step="1" value={visits}
        onChange={event => setVisits(Number(event.target.value))} />
    </label>
    <output>{visits} × {priceOf(service)} = {priceOf({ currency: service.currency, example: service.example, price: visits * price })}</output>
    <p>Based on the listed price per visit. Extras are excluded. Each visit is booked separately.</p>
  </details>;
}
