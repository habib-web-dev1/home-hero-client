import { useSearchParams } from "react-router";

export default function ReviewMode() {
  const [params, setParams] = useSearchParams();
  const demo = params.get("demoReviews") === "1";
  function toggle() {
    const next = new URLSearchParams(params);
    if (demo) next.delete("demoReviews");
    else next.set("demoReviews", "1");
    next.delete("rating");
    setParams(next, { replace: true });
  }
  return <div className="flex flex-wrap items-center gap-3 text-sm my-4">
    <button type="button" className="visit-button" aria-pressed={demo} onClick={toggle}>
      {demo ? "Show customer reviews" : "Preview demo ratings"}
    </button>
    {demo && <strong role="status">Demo ratings and reviews are fictional. They do not affect customer scores.</strong>}
  </div>;
}
