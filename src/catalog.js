import { sampleFeedback, serviceFeedback } from "./demoReviews";
import { locationText, taka } from "./locations";
import bangladesh from "./data/bangladesh.json";
import { FiDroplet, FiZap, FiTool, FiWind, FiTruck, FiSun, FiShield, FiHome, FiCamera, FiHeart, FiGrid, FiMonitor, FiShoppingBag } from "react-icons/fi";
import { LuPaintRoller, LuSparkles, LuTrees } from "react-icons/lu";
import { API_ENDPOINTS } from "./config/api";

// Substring filters also match older labels such as "House Cleaning" and "HVAC Services".
export const categories = {
  Cleaning: LuSparkles, Plumbing: FiDroplet, Electrical: FiZap, HVAC: FiWind,
  Painting: LuPaintRoller, Handyman: FiTool, Moving: FiTruck, Landscaping: LuTrees,
  Security: FiShield, Photography: FiCamera, "Pet Care": FiHeart,
  "Window Cleaning": FiSun, "Roofing & Gutters": FiHome, "Appliance Cleaning": FiGrid,
  "Computer Care": FiMonitor, Laundry: FiShoppingBag,
};

const teams = new Map(bangladesh.providers.map(team => [team.id, team]));
const samples = bangladesh.services.map(service => {
  const team = teams.get(service.providerId);
  return {
    ...service, ...sampleFeedback(service.id), _id: service.id, example: true, bookable: false,
    serviceArea: locationText(team.city, team.city, team.area),
    provider: { id: team.id, name: team.name, location: team.city },
  };
});

export const exampleById = id => samples.find(item => item._id === id);
export const areaOf = item => item.serviceAreas?.join(" \u00b7 ") || item.serviceArea || item.provider?.location;
export const priceOf = item => {
  const price = Number(item.price?.$numberInt ?? item.price);
  if (price > 0 && (item.currency === "BDT" || item.example)) return taka(price);
  return price > 0 ? new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD",
    minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(price) : "Price unavailable";
};

export async function getCatalog(params, signal) {
  const { example, ...query } = params;
  if (!example) {
    async function loadPage(options) {
      const response = await fetch(API_ENDPOINTS.services + "?" + new URLSearchParams(options), { signal });
      if (!response.ok) throw new Error("Catalog unavailable");
      return response.json();
    }
    // The API only ranks real reviews. Rank the displayed scores before slicing pages.
    const key = query.sortBy;
    if (!["averageRating", "reviewCount"].includes(key)) return loadPage(query);
    const options = { ...query, page: 1, limit: 100 };
    const first = await loadPage(options);
    const rows = [...first.data];
    for (let page = 2; page <= first.pagination.pages; page++) {
      rows.push(...(await loadPage({ ...options, page })).data);
    }
    const ranked = rows.map(item => ({ item, feedback: serviceFeedback(item) }));
    ranked.sort((a, b) => (b.feedback[key] - a.feedback[key]) * (query.sortOrder === "asc" ? -1 : 1)
      || Number(a.feedback.demo) - Number(b.feedback.demo));
    const start = (query.page - 1) * query.limit;
    return {
      data: ranked.slice(start, start + query.limit).map(row => row.item),
      pagination: { total: rows.length, pages: Math.ceil(rows.length / query.limit) },
    };
  }

  const { search, category, location, minPrice, maxPrice, sortBy, sortOrder, page, limit } = query;
  const matches = (text, value) => !value || text.toLowerCase().includes(value.toLowerCase());
  const results = samples.filter(item =>
    matches([item.name, item.description, item.category, item.provider.name, item.serviceArea].join(" "), search) &&
    matches(item.category, category) && matches(item.serviceArea, location) &&
    (!minPrice || item.price >= Number(minPrice)) && (!maxPrice || item.price <= Number(maxPrice))
  );
  if (sortBy === "averageRating") results.sort((a, b) => b.averageRating - a.averageRating);
  if (sortBy === "price") results.sort((a, b) => (a.price - b.price) * (sortOrder === "asc" ? 1 : -1));
  const start = (page - 1) * limit;
  return { data: results.slice(start, start + limit), pagination: { total: results.length, pages: Math.ceil(results.length / limit) } };
}
