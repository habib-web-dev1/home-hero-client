import LocationPicker from "./LocationPicker";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import { suggest } from "../planner";
import { categories } from "../catalog";

export default function Finder() {
  const [params] = useSearchParams();
  const [task, setTask] = useState(params.get("task")?.slice(0, 160) || "");
  const [area, setArea] = useState("");
  const [example, setExample] = useState(false);
  const matches = suggest(task);
  function path(category) {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    else query.set("search", task.trim());
    if (area.trim()) query.set("location", area.trim());
    if (example) query.set("example", "1");
    return "/services?" + query;
  }
  return <div className="plan-split">
    <section className="db-panel db-stack">
      <h2>What needs fixing?</h2>
      <label>Describe the job
        <input className="db-control w-full mt-2" placeholder="My kitchen tap keeps dripping" maxLength={160}
          value={task} onChange={e => setTask(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2">
        {["Clogged sink", "AC not cooling", "Mount a shelf", "Dirty kitchen"].map(sample =>
          <button className="visit-button" key={sample} onClick={() => setTask(sample)}>{sample}</button>)}
      </div>
      <LocationPicker initial={area} onChange={setArea} />
      <label className="flex items-center gap-2"><input type="checkbox" checked={example}
        onChange={e => setExample(e.target.checked)} /> Search sample listings only</label>
    </section>
    <section className="plan-match">
      <FiSearch className="text-3xl hh-accent" />
      <h2>Suggested services</h2>
      <div aria-live="polite">
        {!task.trim() ? <p>Describe a problem or choose a common job to see matching categories.</p> :
          !matches.length ? <p>No category matched. Try searching for your exact words.</p> :
          matches.map(category => {
            const Icon = categories[category];
            return <Link className="db-row db-panel mb-3" key={category} to={path(category)}>
              <span className="inline-flex gap-3 items-center font-bold"><Icon />{category}</span><FiArrowRight />
            </Link>;
          })}
      </div>
      <Link className="db-link" to={path()}>{task.trim() ? "Search exact words" : "Browse services"} <FiArrowRight /></Link>
    </section>
  </div>;
}
