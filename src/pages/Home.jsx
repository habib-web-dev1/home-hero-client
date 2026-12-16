import TopProviders from "../components/TopProviders";
import ReviewMode from "../components/ReviewMode";
import { serviceFeedback } from "../demoReviews";
import LocationPicker from "../components/LocationPicker";
import { Link, Form } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FiArrowRight, FiCalendar, FiCheckCircle, FiSearch } from "react-icons/fi";
import { categories, getCatalog } from "../catalog";
import ServiceCard from "../components/ServiceCard";

const steps = [
  [FiSearch, "Find the right service", "Search by task and area. Compare prices and read customer reviews."],
  [FiCalendar, "Request a date", "Choose a provider, pick a day and add any instructions for the visit."],
  [FiCheckCircle, "Track your request", "Check your booking status in the dashboard. Cancel or reschedule before work starts."],
];

export default function Home() {
  const listings = useQuery({
    queryKey: ["services", "home"],
    queryFn: ({ signal }) => getCatalog({ limit: 4, page: 1, available: true }, signal),
    retry: 1,
  });
  const preview = !listings.isPending && !listings.data?.data?.length;
  const examples = useQuery({
    queryKey: ["examples", "home"], enabled: preview,
    queryFn: () => getCatalog({ example: true, page: 1, limit: 4 }),
  });
  const services = preview ? examples.data?.data : listings.data?.data;
  return (
    <div className="market">
      <section className="market-hero">
        <div className="hh-wrap">
          <div>
            <h1>Home services,<br /><span className="hh-accent">made simple.</span></h1>
            <p>Find local help for cleaning, repairs and more. Compare prices and request a visit that fits your schedule.</p>
            <Form action="/services" className="market-search" role="search">
              <label><FiSearch /><input aria-label="Service" name="search" placeholder="What do you need?" maxLength={160} /></label>
              <LocationPicker />
              <button className="hh-primary">Search <FiArrowRight /></button>
            </Form>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <strong>Try</strong>
              {["Cleaning", "Plumbing", "Electrical"].map(name => (
                <Link className="underline underline-offset-4" key={name} to={"/services?category=" + name}>{name}</Link>
              ))}
              <Link className="db-link" to="/planner/finder">Help me choose <FiArrowRight /></Link>
            </div>
          </div>
          <img src="/house.webp" alt="" width="1402" height="1122" fetchPriority="high" />
        </div>
      </section>

      <section className="hh-wrap market-section">
        <div className="market-title">
          <h2>Explore by category</h2>
          <div className="flex flex-wrap gap-4"><Link to="/services?example=1">Bangladesh catalog <FiArrowRight /></Link>
          <Link to="/services">All services <FiArrowRight /></Link></div>
        </div>
        <div className="market-categories">
          {Object.entries(categories).slice(0, 8).map(([name, Icon]) => (
            <Link to={"/services?category=" + name} key={name}>
              <span><Icon /></span>{name === "HVAC" ? "AC care" : name}
            </Link>
          ))}
        </div>
      </section>

      <TopProviders />

      <section className="hh-wrap market-section">
        <div className="market-title">
          <h2>{preview ? "Sample services" : "New on HomeHero"}</h2>
          <Link to={preview ? "/services?example=1" : "/services"}>View all <FiArrowRight /></Link>
        </div>
        {services?.some(item => serviceFeedback(item).demo) && <ReviewMode />}
        {preview && <p className="mb-5">{listings.isError ? "Live listings couldn't load." : "No bookable listings yet."} These examples show estimated prices in Bangladesh and cannot be booked.{" "}
          <button className="underline" onClick={() => listings.refetch()}>Check again</button></p>}
        {listings.isPending && <p role="status">Loading services…</p>}
        <div className="market-grid">{services?.map(service => <ServiceCard service={service} key={service._id} />)}</div>
      </section>

      <section className="hh-wrap market-section">
        <div className="market-steps">
          <h2>How it works</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map(([Icon, title, description]) => (
              <div key={title}><Icon className="hh-accent text-2xl" /><h3>{title}</h3><p>{description}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="hh-wrap market-section grid gap-6 md:grid-cols-[1fr_2fr]">
        <h2>Common questions</h2>
        <div>
          <details><summary>Do I need an account?</summary><p>Browse without signing in. To request a visit, sign in or create an account so you can manage your bookings.</p></details>
          <details><summary>Is my date confirmed when I book?</summary><p>Your request starts as pending. Check My bookings for the latest status before planning around a visit.</p></details>
          <details><summary>How do I change a visit?</summary><p>Open <Link className="underline" to="/dashboard/my-bookings">My bookings</Link> and choose Reschedule or Cancel visit on a pending or confirmed booking. A new time needs provider confirmation.</p></details>
          <details><summary>Who can leave a review?</summary><p>After a completed booking, you can leave one review per service from your dashboard.</p></details>
        </div>
      </section>
    </div>
  );
}
