import { demoListing } from "./config/demo";
import { API_ENDPOINTS } from "./config/api";
import { exampleById } from "./catalog";

export async function readListing(id, signal) {
  if (id.startsWith("demo-")) return demoListing(id);
  if (id.startsWith("example-")) return exampleById(id) || null;
  if (!/^[0-9a-f]{24}$/i.test(id)) return null;
  const response = await fetch(API_ENDPOINTS.serviceById(id), { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Listing unavailable");
  return (await response.json()).data;
}

const rules = [
  ["Computer Care", /\b(computer|laptop|printer|wi-?fi|router|desktop|keyboard)\b/i],
  ["Laundry", /\b(laundry|ironing|shirts?|clothes)\b/i],
  ["HVAC", /\b(ac|air conditioner|air conditioning|cooling|hvac|aircon)\b/i],
  ["Plumbing", /\b(sinks?|pipes?|taps?|faucets?|drains?|toilet|clogged|plumber|plumbing|leaks?|leaking|dripping)\b/i],
  ["Electrical", /\b(electric\w*|fans?|lights?|bulbs?|sockets?|switch\w*|wiring|outlet)\b/i],
  ["Landscaping", /\b(garden\w*|plants?|lawn|landscaping|pruning)\b/i],
  ["Moving", /\b(moving|move|movers|shifting|relocate|boxes)\b/i],
  ["Painting", /\b(paint\w*|repaint\w*|wall color)\b/i],
  ["Handyman", /\b(handyman|shel\w+|mount\w*|assemble|furniture|hanging)\b/i],
  ["Cleaning", /\b(clean\w*|dirty|dust\w*|grease|greasy|stain\w*|wash\w*|mop\w*)\b/i],
  ["Pet Care", /\b(pets?|dog|cat|grooming)\b/i],
  ["Photography", /\b(photo\w*|portrait\w*)\b/i],
  ["Security", /\b(security|cctv|cameras?)\b/i],
];

export function suggest(task) {
  return rules.filter(([, rule]) => rule.test(task)).map(([category]) => category);
}

export const dayKey = date => date.toISOString().slice(0, 10);
export function shiftMonth(day, offset, anchor) {
  const date = new Date(day);
  const target = new Date(day);
  target.setUTCDate(1);
  target.setUTCMonth(target.getUTCMonth() + offset);
  const end = new Date(target);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  target.setUTCDate(Math.min(anchor || date.getUTCDate(), end.getUTCDate()));
  return dayKey(target);
}
