import { dhakaDay, locationText } from "../locations";
import catalog from "../data/bangladesh.json";
import { API_BASE_URL } from "./api";

const team = catalog.providers[0];
const key = "homehero.demo.v1";
function readSession() {
  try {
    const state = JSON.parse(sessionStorage.getItem(key));
    if (["admin", "user", "provider"].includes(state?.role)) return state;
  } catch { /* Normal sign-in still works if storage is unavailable. */ }
}
const session = readSession();
export const demoUser = session && {
  uid: "demo-" + session.role, role: session.role, demo: true,
  readOnly: session.role === "admin", email: session.role === "provider" ? team.email : session.role + "@example.test",
  displayName: { admin: "Demo Admin", user: "Demo User", provider: team.name }[session.role],
  ...session.profile,
  demoPhoto: session.settings?.demoPhoto,
};

function persist(state) {
  sessionStorage.setItem(key, JSON.stringify(state));
}

export function exitDemo() {
  sessionStorage.removeItem(key);
  window.location.replace("/login");
}

export function startDemo(role) {
  const visits = ["pending", "confirmed", "completed", "completed"].map((status, index) => {
    const service = catalog.services[index];
    const provider = catalog.providers.find(p => p.id === service.providerId);
    const date = new Date(Date.now() + [3, 6, -9, -40][index] * 86400000);
    return makeVisit(service, {
      bookingDate: date.toISOString().slice(0, 10), timeSlot: "11:00",
      address: "Sample home | " + locationText(provider.city, provider.city, provider.area),
      status, createdAt: new Date(date.getTime() - 7 * 86400000).toISOString(),
    });
  });
  const state = { role, visits };
  if (role === "provider") {
    state.listings = catalog.services.filter(s => s.providerId === team.id).map(s => ({
      ...s, _id: "demo-" + s.id, provider: team, serviceArea: locationText(team.city, team.city, team.area),
    }));
    const statuses = ["pending", "pending", "confirmed", "in-progress", "completed"];
    state.requests = state.listings.map((listing, i) => {
      const date = new Date(dhakaDay([3, 5, -1, -2, -12][i]));
      return makeVisit(listing, {
        userName: ["Mina", "Rafi", "Anika", "Tanvir", "Farah"][i],
        address: "House " + (12 + i) + " | " + listing.serviceArea,
        status: statuses[i], timeSlot: "11:00", version: 0,
        bookingDate: date.toISOString().slice(0, 10),
        createdAt: new Date(date.getTime() - 6 * 86400000).toISOString(),
      });
    });
    state.visits = [];
  }
  persist({ ...state, plan: { version: 0, saved: ["example-0"], compare: [], tasks: [] } });
  window.location.replace("/dashboard");
}

function makeVisit(service, fields) {
  const provider = catalog.providers.find(p => p.id === service.providerId) || service.provider;
  return {
    _id: crypto.getRandomValues(new Uint32Array(3)).join("-"), serviceName: service.name, serviceId: service._id || service.id,
    providerEmail: provider.email, currency: service.currency, price: service.price,
    status: "pending", createdAt: new Date().toISOString(), ...fields,
    startsAt: fields.bookingDate + "T" + fields.timeSlot + ":00+06:00",
  };
}

const accounts = [
  { name: "Demo Admin", email: "admin@example.test", role: "admin" },
  { name: "Demo User", email: "user@example.test", role: "user" },
  ...catalog.providers,
].map(p => ({ ...p, _id: p.email, createdAt: "2026-01-01" }));

function overview() {
  const visits = session.requests ?? session.visits;
  const now = new Date();
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)).toISOString().slice(0, 7);
    return { month, count: visits.filter(v => v.createdAt.startsWith(month)).length };
  });
  const counts = {};
  for (const visit of visits) counts[visit.status] = (counts[visit.status] || 0) + 1;
  return {
    monthly, counts, pendingCount: counts.pending || 0, recent: visits.slice(0, 5),
    bookingCount: visits.length, serviceCount: session.listings?.length ?? catalog.services.length, userCount: accounts.length,
    reviewCount: visits.filter(v => v.hasReviewed).length, totalRevenue: 0,
    totalRevenueBDT: visits.filter(v => v.status === "completed").reduce((sum, v) => sum + v.price, 0),
  };
}

export function demoOccupied(day, time) {
  return session?.visits?.some(v => v.bookingDate === day && v.timeSlot === time && v.status !== "cancelled");
}

function read(path, params) {
  if (session.role === "provider") {
    if (path === "/provider-calendar") return session.blocks || [];
    if (path === "/provider-profile") return session.settings || {
      teamId: team.id, bio: "", hours: Array(7).fill(["09:00", "18:00"]), version: 0,
      serviceAreas: [], suggestedAreas: [locationText(team.city, team.city, team.area)],
    };
    if (path.startsWith("/provider-stats/")) return overview();
    if (path === "/bookings/provider") return session.requests;
    if (path === "/services/user/" + encodeURIComponent(team.email)) return { data: session.listings };
  }
  if (path === "/planner") return session.plan;
  if (path === "/bookings") return session.visits;
  if (path.startsWith("/bookings/availability/")) {
    const day = params.day;
    return ["09:00", "11:00", "13:00", "15:00", "17:00"].filter(time =>
      Date.parse(day + "T" + time + ":00+06:00") > Date.now() &&
      !demoOccupied(day, time));
  }
  if (path.startsWith("/user-stats/")) return overview();
  if (session.role === "admin") {
    if (path === "/admin-stats") return overview();
    if (path === "/all-users") return accounts;
    if (path === "/contact") return { total: 1, items: [{
      _id: params.resolved ? "HH-102" : "HH-101", name: "Demo User", email: "user@example.test",
      createdAt: session.visits[0].createdAt, topic: params.resolved ? "Account" : "Booking",
      message: params.resolved ? "Thank you for helping me update my profile." : "Can I move my cleaning visit to Friday?",
    }] };
  }
  throw new Error("Unavailable in demo");
}

export function demoListing(id) {
  return session?.listings?.find(item => item._id === id) ?? null;
}

function updateRequest(path, body) {
  const request = session.requests.find(item => path === "/bookings/provider/" + item._id);
  const transitions = {
    pending: { confirm: "confirmed", decline: "declined" },
    confirmed: { start: "in-progress", cancel: "cancelled" },
    "in-progress": { complete: "completed" },
  };
  const status = transitions[request?.status]?.[body.action];
  if (!status || request.version !== body.version ||
      (body.action === "start" && Date.parse(request.startsAt) > Date.now())) {
    throw new Error("Invalid booking transition");
  }
  request.status = status;
  request.version++;
  return request;
}

function updateListing(path, body, method) {
  if (method === "post" && path === "/services") {
    const item = { ...body, _id: "demo-" + crypto.getRandomValues(new Uint32Array(3)).join("-"), currency: "BDT" };
    session.listings.unshift(item);
    return item;
  }
  const item = demoListing(path.slice("/services/".length));
  if (!item) throw new Error("Unknown listing");
  if (method === "patch") return Object.assign(item, body);
  if (method === "delete") {
    session.listings = session.listings.filter(s => s !== item);
    return { success: true };
  }
  throw new Error("Unsupported listing change");
}

function write(path, body, method) {
  if (session.role === "provider") {
    if (path === "/provider-calendar") {
      const { bookingDate, slots, holiday } = body;
      const remaining = (session.blocks || []).filter(b => b.bookingDate !== bookingDate);
      const block = { bookingDate, timeSlot: slots, holiday, revision: String(Date.now()) };
      session.blocks = slots.length ? [...remaining, block] : remaining;
      return slots.length ? block : { cleared: true };
    }
    if (path === "/provider-profile") {
      const { photo, ...settings } = body;
      return session.settings = { ...settings, teamId: team.id, version: body.version + 1,
        demoPhoto: photo === undefined ? session.settings?.demoPhoto : photo };
    }
    if (path.startsWith("/bookings/provider/")) return updateRequest(path, body);
    if (path === "/services" || (path.startsWith("/services/") && !path.endsWith("/review"))) {
      return updateListing(path, body, method);
    }
  }
  if (session.role === "admin") throw new Error("Read-only demo");
  if (path === "/planner") return session.plan = { ...body, version: session.plan.version + 1 };
  if (path === "/users/me") return session.profile = { displayName: body.name, photoURL: body.photoURL };
  if (path === "/bookings") {
    const visit = makeVisit(body.demoService, {
      address: body.address, instructions: body.instructions, bookingDate: body.bookingDate, timeSlot: body.timeSlot,
    });
    session.visits.unshift(visit);
    return visit;
  }
  const visit = session.visits.find(v => path === "/bookings/" + v._id || path === "/services/" + v.serviceId + "/review");
  if (!visit) throw new Error("Unknown demo visit");
  if (path.endsWith("/review")) visit.hasReviewed = true;
  else if (body.action === "cancel") visit.status = "cancelled";
  else if (body.action === "reschedule") Object.assign(visit, body, {
    status: "pending", startsAt: body.bookingDate + "T" + body.timeSlot + ":00+06:00",
  });
  else throw new Error("Unavailable in demo");
  return visit;
}

// Axios adapter only. Demo sessions never request a token or contact private endpoints.
export async function demoAdapter(request) {
  const path = request.url.slice(API_BASE_URL.length);
  const get = request.method === "get";
  const data = get ? read(path, request.params) : write(path, JSON.parse(request.data || "{}"), request.method);
  if (!get) persist(session);
  return { data: structuredClone(data), status: 200, statusText: "OK", headers: {}, config: request };
}
