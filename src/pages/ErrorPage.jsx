import { Link, isRouteErrorResponse, useRouteError } from "react-router";

export default function ErrorPage() {
  const error = useRouteError();
  const missing = !error || (isRouteErrorResponse(error) && error.status === 404);
  return <div className="market public-page">
    <div className="hh-wrap market-steps text-center">
      <span className="public-label">{missing ? "404 · HomeHero" : "HomeHero"}</span>
      <h1 className="mt-5">{missing ? "We couldn't find this page." : "We couldn't load this page."}</h1>
      <p className="my-6">{missing ? "The link may be out of date or the listing may have been removed." : "Check your connection and try again."}</p>
      <div className="flex flex-wrap items-center justify-center gap-5">
        {!missing && <button className="hh-primary" onClick={() => window.location.reload()}>Try again</button>}
        <Link className="hh-primary" to="/services">Browse services</Link>
        <Link className="db-link" to="/">Back home</Link>
      </div>
    </div>
  </div>;
}
