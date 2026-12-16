import { useState } from "react";
import { Link, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight, FiCalendar, FiClipboard, FiColumns, FiTruck } from "react-icons/fi";
import ErrorPage from "./ErrorPage";

const guides = [
  {
    slug: "cleaning-quotes", topic: "Cleaning", icon: FiColumns,
    title: "What does a deep clean include?",
    intro: "Two listings can both say “deep clean” and cover different rooms. A short checklist makes them easier to compare.",
    sections: [
      ["Start with rooms", "Write down the rooms you want cleaned and the surfaces that matter most. A two-bedroom apartment with one bathroom is a clearer starting point than a request to clean the whole flat."],
      ["Look for the missing work", "Check whether the listing mentions cabinet interiors, window tracks, the space behind appliances or balcony floors. Add any missing items to your questions for the provider."],
      ["Make a shortlist", "Select Compare on up to three listings. Read each scope beside the price. If one includes the kitchen exhaust cover and another does not, ask what it would cost to add it before deciding."],
    ], link: "/services?category=Cleaning", action: "Compare cleaning services",
  },
  {
    slug: "care-routine", topic: "Planning", icon: FiCalendar,
    title: "Build a home care calendar you’ll use",
    intro: "Start with one task you keep forgetting. Give it a date and a clear finish line.",
    sections: [
      ["Choose a visible result", "Replace a broad task like “sort out the balcony” with “repot the two plants by the door.” Small tasks make it easier to decide whether you need help."],
      ["Give recurring work a rhythm", "Choose a repeat interval that fits your home. For example, schedule a monthly review of household supplies and a quarterly review of jobs that need a provider."],
      ["Close the loop", "Open the calendar when planning your week. Mark finished tasks done to advance their next date. The calendar keeps your list inside HomeHero and does not send notifications."],
    ], link: "/planner/calendar", action: "Plan a task",
  },
  {
    slug: "moving-day", topic: "Moving", icon: FiTruck,
    title: "Give movers the details that change a quote",
    intro: "The distance between homes is only part of a move. Stairs, parking and packing can change the job.",
    sections: [
      ["Count the bulky pieces", "List large furniture separately from packed boxes. Note which pieces come apart and whether you need the team to reassemble them."],
      ["Describe access at both ends", "Mention the floor, lift access and how far the vehicle can park from each entrance. Check building rules for loading times before requesting a date."],
      ["Check the handoff", "Confirm who supplies packing materials and who will unpack. Keep a list of items that travel separately so the team knows what to leave behind."],
    ], link: "/services?category=Moving", action: "Find moving services",
  },
  {
    slug: "visit-notes", topic: "Planning", icon: FiClipboard,
    title: "Write a useful note for a service visit",
    intro: "A good visit note answers three questions. Where is the job, what changed, and what result do you want?",
    sections: [
      ["Name the exact spot", "Write “kitchen sink beside the balcony” instead of “sink.” Add the number of fixtures or rooms if more than one needs attention."],
      ["Describe what you notice", "For example, “Water collects under the sink after the tap runs. It started last weekend.” This gives the provider useful context without guessing the cause."],
      ["Separate directions from the job", "Put the address in the address field. Use instructions for access notes and the task itself. Leave private entry codes out of the message."],
    ], link: "/planner/finder", action: "Find the right service",
  },
];

export default function Blog() {
  const { slug } = useParams();
  const [topic, setTopic] = useState("All");
  if (slug) {
    const guide = guides.find(item => item.slug === slug);
    if (!guide) return <ErrorPage />;
    return <div className="market public-page">
      <article className="hh-wrap public-article">
        <Link className="db-link mb-8" to="/blog"><FiArrowLeft />All guides</Link>
        <h1>{guide.title}</h1><p className="mt-6 text-lg">{guide.intro}</p>
        {guide.sections.map(([heading, text]) => <section className="my-9" key={heading}>
          <h2>{heading}</h2><p className="mt-3">{text}</p>
        </section>)}
        <Link to={guide.link} className="hh-primary">{guide.action}<FiArrowRight /></Link>
      </article>
    </div>;
  }
  return <div className="market public-page">
    <div className="hh-wrap">
      <div className="public-intro">
        <span className="public-label">HomeHero journal</span>
        <h1>Home care guides</h1>
        <p>Practical checklists for planning a visit, comparing quotes and keeping up with recurring jobs.</p>
      </div>
      <div className="flex flex-wrap gap-2 my-7">
        {["All", ...new Set(guides.map(item => item.topic))].map(item =>
          <button key={item} className="visit-button" aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</button>)}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {guides.filter(item => topic === "All" || item.topic === topic).map(({ slug, icon: Icon, title, intro, topic }) =>
          <Link key={slug} to={"/blog/" + slug} className="db-panel public-guide">
            <span className="public-label"><Icon />{topic}</span><h2>{title}</h2><p>{intro}</p>
            <span className="db-link mt-auto">Read guide <FiArrowRight /></span>
          </Link>)}
      </div>
    </div>
  </div>;
}
