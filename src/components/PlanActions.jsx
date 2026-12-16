import { FiHeart, FiColumns } from "react-icons/fi";
import { usePlanner } from "../usePlanner";

export default function PlanActions({ service }) {
  const plan = usePlanner();
  const saved = plan.saved.includes(service._id);
  const selected = plan.compare.includes(service._id);
  return (
    <div className="plan-actions">
      <button disabled={plan.busy} aria-pressed={saved} aria-label={(saved ? "Unsave " : "Save ") + service.name}
        onClick={() => plan.toggle("saved", service._id)}>
        <FiHeart fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save"}
      </button>
      <button disabled={plan.busy} aria-pressed={selected} aria-label={"Compare " + service.name}
        onClick={() => plan.toggle("compare", service._id)}>
        <FiColumns />{selected ? "Added" : "Compare"}
      </button>
    </div>
  );
}
