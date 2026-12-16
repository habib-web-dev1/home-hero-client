import ReviewMode from "../components/ReviewMode";
import { serviceFeedback } from "../demoReviews";
import LocationPicker from "../components/LocationPicker";
import { demoUser } from "../config/demo";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FiGrid, FiList, FiSearch, FiSliders } from "react-icons/fi";
import { usePlanner } from "../usePlanner";
import ServiceCard from "../components/ServiceCard";
import { categories, getCatalog } from "../catalog";

export default function AllServices() {
  const plan = usePlanner();
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const example = params.get("example") === "1";
  const page = Math.max(1, parseInt(params.get("page"), 10) || 1);
  const sort = params.get("sortBy") || "latest";
  const category = (params.get("category") || "").replaceAll("-", " ")
    .replace(/^(house cleaning|electrical work|hvac services|moving services|security systems)$/i,
      label => label.toLowerCase().replace("house ", "").split(" ")[0]);
  const filters = {
    search: params.get("search") || "", location: params.get("location") || "",
    minPrice: params.get("minPrice") || "", maxPrice: params.get("maxPrice") || "",
    category: Object.keys(categories).find(key => key.toLowerCase() === category.toLowerCase()) || category,
  };
  const pricing = filters.minPrice || filters.maxPrice || sort.startsWith("price-");
  const currency = !example && params.get("currency") === "USD" ? "USD" : "BDT";
  const query = {
    ...(pricing && { currency }),
    ...filters, page, example, limit: 12, available: !example && params.get("available") === "true",
    sortBy: sort.startsWith("price-") ? "price" : sort === "rating" ? "averageRating" : sort === "popular" ? "reviewCount" : "createdAt",
    sortOrder: sort === "price-low" ? "asc" : "desc",
  };
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["services", query], queryFn: ({ signal }) => getCatalog(query, signal), retry: 1,
  });
  const { total = 0, pages = 0 } = data?.pagination || {};

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key !== "page" });
    if (key === "page") window.scrollTo(0, 0);
  }

  function switchSource() {
    const next = new URLSearchParams(params);
    for (const key of ["page", "currency", "maxPrice", "minPrice", "sortBy"]) next.delete(key);
    if (example) next.delete("example");
    else next.set("example", "1");
    return "/services?" + next;
  }

  const clear = () => setParams(example ? { example: "1" } : {});
  return (
    <div className="market">
      <div className="hh-wrap py-10 md:py-14">
        <div className="market-title">
          <h1>{example ? "Bangladesh services" : "Find a service"}</h1>
          <Link to={switchSource()}>{example ? "Back to live services" : "Explore Bangladesh"}</Link>
        </div>
        {!example && data?.data?.some(item => serviceFeedback(item).demo) && <ReviewMode />}
        {example && <p className="mb-6">Sample catalog · Fictional reviews and estimated BDT prices. {demoUser?.role === "user" ? "Practice bookings stay in this tab." : "Booking is disabled."}</p>}
        <div className="plan-links mb-5">
          <Link to="/planner/finder">Service finder</Link>
          <Link to="/planner/saved">Favorites ({plan.saved.length})</Link>
          <Link to="/planner/compare">Compare ({plan.compare.length}/3)</Link>
        </div>
        <div className="market-toolbar">
          <label><FiSearch /><input type="search" aria-label="Search services" placeholder="Service or keyword" maxLength={160}
            value={filters.search} onChange={e => update("search", e.target.value)} /></label>
          <LocationPicker initial={filters.location} onChange={value => update("location", value)} />
          <select aria-label="Category" value={filters.category} onChange={e => update("category", e.target.value)}>
            <option value="">All categories</option>
            {filters.category && !Object.hasOwn(categories, filters.category) && <option>{filters.category}</option>}
            {Object.keys(categories).map(name => <option key={name}>{name}</option>)}
          </select>
          <button className="hh-primary" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
            <FiSliders /> Price {pricing ? currency : ""}
          </button>
        </div>
        {filtersOpen && <div className="market-toolbar mt-3">
          {!example && <select aria-label="Price currency" value={currency} onChange={e => update("currency", e.target.value)}>
            <option value="BDT">Bangladeshi taka (BDT)</option>
            <option value="USD">US dollars (USD)</option>
          </select>}
          {["minPrice", "maxPrice"].map((key, i) => (
            <label key={key}>{i ? "Max" : "Min"} ({currency === "USD" ? "$" : "৳"})
              <input type="number" min="0" value={filters[key]} onChange={e => update(key, e.target.value)} />
            </label>
          ))}
        </div>}
        {pricing && !example && <p className="mt-3 text-sm">Showing {currency} listings only. Change currency in Price.</p>}
        <div className="my-6 flex flex-wrap items-center gap-2 text-sm font-semibold">
          {!example && <label className="flex items-center gap-2 mr-3">
            <input type="checkbox" checked={query.available} onChange={e => update("available", e.target.checked ? "true" : "")} />
            Bookable only
          </label>}
          <span role="status">{isPending ? "Searching…" : isError ? "Catalog unavailable" : total + (total === 1 ? " service" : " services")}</span>
          {(query.available || Object.values(filters).some(Boolean)) && <button className="hh-accent underline" onClick={clear}>Clear filters</button>}
          <select aria-label="Sort services" className="ml-auto bg-transparent p-2" value={sort} onChange={e => update("sortBy", e.target.value)}>
            <option value="latest">{example ? "Default order" : "Newest"}</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="rating">{example ? "Top rated (demo)" : "Top rated"}</option>
            {!example && <option value="popular">Most reviewed</option>}
          </select>
          <button aria-label="Grid view" className="hh-icon" aria-pressed={!list} onClick={() => setList(false)}><FiGrid /></button>
          <button aria-label="List view" className="hh-icon" aria-pressed={list} onClick={() => setList(true)}><FiList /></button>
        </div>
        {isError ? (
          <div className="market-steps text-center">
            <h2>We couldn't load live services.</h2>
            <button className="hh-primary mt-5" onClick={() => refetch()}>Try again</button>
          </div>
        ) : isPending ? <div className="market-grid">{[1,2,3,4].map(n => <div key={n} className="skeleton h-72" />)}</div>
          : !data.data.length ? (
            <div className="market-steps text-center"><h2>No matching services</h2>
              {filters.location && <p className="mt-3">Some providers haven’t listed a service area.{" "}
                <button className="underline" onClick={() => update("location", "")}>Search all areas</button></p>}
              <button onClick={clear} className="hh-primary mt-5">Show all services</button></div>
          ) : <div className={list ? "grid gap-5" : "market-grid"}>
            {data.data.map(service => <ServiceCard key={service._id} service={service} viewMode={list ? "list" : "grid"} />)}
          </div>}
        {pages > 1 && <nav aria-label="Service pages" className="flex items-center justify-center gap-4 mt-10">
          <button className="hh-accent disabled:opacity-40" disabled={page <= 1} onClick={() => update("page", page - 1)}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="hh-accent disabled:opacity-40" disabled={page >= pages} onClick={() => update("page", page + 1)}>Next</button>
        </nav>}
      </div>
    </div>
  );
}
