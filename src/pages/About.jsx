import { Link } from "react-router";
import { FiArrowRight, FiCalendar, FiColumns, FiTool } from "react-icons/fi";

const steps = [
  [FiTool, "Describe the job", "A dripping tap or a noisy fan? Type what you notice into the service finder to see which category fits.", "Try the finder", "/planner/finder"],
  [FiColumns, "Compare the details", "Compare up to three listings side by side. Check coverage areas, prices and what each provider includes.", "Explore services", "/services"],
  [FiCalendar, "Plan the next visit", "Set a recurring task for the work you want to remember. When it comes due, use the calendar to look for help.", "Open calendar", "/planner/calendar"],
];

export default function About() {
  return <div className="market public-page">
    <div className="hh-wrap">
      <section className="market-steps plan-split items-center">
        <div className="public-intro">
          <span className="public-label">About HomeHero</span>
          <h1>A simpler way to care for your home.</h1>
          <p>HomeHero brings your to-do list, local service listings and visit requests together. Start with a single repair or plan a year of upkeep.</p>
          <Link to="/services" className="hh-primary mt-6">Find local help <FiArrowRight /></Link>
        </div>
        <img src="/house.webp" width="1402" height="1122" alt="" className="max-w-sm w-full mx-auto" />
      </section>
      <div className="grid gap-5 md:grid-cols-3 mt-7">
        {steps.map(([Icon, title, text, label, to]) => <section className="db-panel flex flex-col gap-4" key={title}>
          <Icon className="hh-accent text-3xl" /><h2>{title}</h2><p>{text}</p>
          <Link className="db-link mt-auto" to={to}>{label} <FiArrowRight /></Link>
        </section>)}
      </div>
      <section className="mt-12 max-w-3xl">
        <h2>What happens after you book?</h2>
        <p className="mt-4">A request holds a time while the provider reviews it. Check My bookings for confirmation. Changing the time releases your previous slot and asks the provider to confirm again.</p>
        <p className="mt-4">New listings use Bangladeshi taka. Older USD listings retain their original prices. Sample prices are estimates.</p>
      </section>
    </div>
  </div>;
}
