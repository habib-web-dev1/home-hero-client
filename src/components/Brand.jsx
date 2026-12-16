import { Link } from "react-router";

export default function Brand() {
  return (
    <Link to="/" className="hh-brand" aria-label="HomeHero home">
      <img width="40" height="40" alt="" src="/homehero.svg" />
      <span>Home<span className="hh-accent">Hero</span></span>
    </Link>
  );
}
