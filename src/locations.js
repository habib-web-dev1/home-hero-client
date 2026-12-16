import regions from "./data/locations.json";

export const divisions = Object.keys(regions).sort();
export const districts = division => divisions.includes(division) ? Object.keys(regions[division]).sort() : [];
export const areas = (division, district) => districts(division).includes(district) ? regions[division][district] : [];

export function locationText(division, district, area) {
  return [area?.trim(), district, division && division + " Division"].filter(Boolean).join(", ");
}

export function parseLocation(value = "") {
  const parts = (value || "").split(", ").filter(Boolean);
  const region = parts.at(-1)?.replace(/ Division$/, "");
  const division = divisions.includes(region) ? region : "";
  if (division && parts.at(-1).endsWith(" Division")) parts.pop();
  const district = districts(division).includes(parts.at(-1)) ? parts.pop() : "";
  return { division, district, area: parts.join(", ") };
}

export const taka = value => "৳" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function dhakaDay(offset = 0) {
  return new Date(Date.now() + 21600000 + offset * 86400000).toISOString().slice(0, 10);
}
