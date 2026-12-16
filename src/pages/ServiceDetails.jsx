import ReviewMode from "../components/ReviewMode";
import { sampleFeedback } from "../demoReviews";
import { useContext, useState } from "react";
import { Link, useLoaderData, useLocation } from "react-router";
import { FiArrowLeft, FiCalendar, FiMapPin, FiStar } from "react-icons/fi";
import { areaOf, priceOf } from "../catalog";
import { AuthContext } from "../context/AuthContext";
import Estimate from "../components/Estimate";
import PlanActions from "../components/PlanActions";
import BookingModal from "../components/BookingModal";
import ServiceImage from "../components/ServiceImage";

export default function ServiceDetails() {
  const service = useLoaderData();
  const [open, setOpen] = useState(false);
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();
  const { name, category, description, provider, example, reviews: actual = [] } = service;
  const team = service.teamId || (example && provider?.id);
  const params = new URLSearchParams(location.search);
  const sample = sampleFeedback(example ? service._id : service.sourceId);
  const demo = example || (sample.reviewCount > 0 && params.get("demoReviews") === "1");
  const reviews = demo ? sample.reviews : actual;
  const selectedDay = params.get("day");
  const selectedTime = params.get("time");
  const average = reviews.length ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length : Number(service.averageRating || 0);

  return (
    <div className="market">
      <div className="hh-wrap py-10">
        <Link className="hh-accent inline-flex items-center gap-2 font-bold mb-7" to={location.state?.catalog || (example ? "/services?example=1" : "/services")}>
          <FiArrowLeft /> {location.state?.catalog?.startsWith("/providers/") ? "Back to provider" : "All services"}
        </Link>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
          <article>
            <ServiceImage eager service={service} />
            <div className="mt-7 flex flex-wrap items-center gap-5 text-sm font-semibold">
              <span className="hh-accent">{category}</span>
              {areaOf(service) && <span className="inline-flex items-center gap-1"><FiMapPin />{areaOf(service)}</span>}
              {average > 0 && <span className="inline-flex items-center gap-1"><FiStar fill="#fbbf24" />{demo && "Demo "}{average.toFixed(1)} ({reviews.length || service.reviewCount || 0})</span>}
            </div>
            <h1 className="my-5">{name}</h1>
            <p className="whitespace-pre-line">{description}</p>
          </article>
          <aside className="market-book">
            {team && <Link className="team-link mb-4" to={"/providers/" + team + (demo ? "?demoReviews=1" : "")} state={{ catalog: location.state?.catalog }}>
              {provider.name} &middot; View profile &rarr;</Link>}
            <p>{example ? "Example price" : "Service price"}</p>
            <h2 className="mt-1 mb-5">{priceOf(service)}</h2>
            {service.unit && <p className="mb-4">{service.unit}</p>}
            {example && user?.demo && !user.readOnly ? <>

              <p>Practice a booking with a sample address. No provider will be contacted.</p>
              <button className="hh-primary" onClick={() => setOpen(true)}><FiCalendar /> Try a booking</button>
            </> : example ? <><p className="mt-2">Sample provider. This Bangladesh price is an estimate. Booking is disabled.</p>
              <Link className="hh-primary" to="/services">Browse live services</Link></> : service.bookable === false ? (
              <>
                <strong>Booking unavailable</strong>
                <p className="mt-2">This listing has no active provider account. You can still compare the service and read reviews.</p>
                <Link className="hh-primary" to="/services?available=true">See bookable services</Link>
              </>
            ) : (
              <>
                {!team && <strong>{provider?.name}</strong>}
                <p className="mt-2">{selectedDay && selectedTime ? "Selected " + selectedDay + " at " + selectedTime + " (Dhaka). Check availability when requesting." : "Choose a date and share instructions. Your request will start as pending."}</p>
                {loading ? <p>Checking your account…</p> : !user ? (
                  <Link to="/login" className="hh-primary" state={{ from: location.pathname + location.search }}>Sign in to book</Link>
                ) : user.readOnly ? <p>Booking disabled in the admin demo.</p> : provider?.email === user.email ? (
                  <Link to="/dashboard/my-services" className="hh-primary">Manage your services</Link>
                ) : <button className="hh-primary" onClick={() => setOpen(true)}><FiCalendar /> Request a visit</button>}
              </>
            )}
            <Estimate service={service} />
            <PlanActions service={service} />
            <Link className="db-link mt-2" to="/planner/compare">Open comparison</Link>
          </aside>
          <section>
            <h2>{demo ? "Demo reviews" : "Customer reviews"}</h2>
            {example ? <p>These reviews are fictional examples.</p> : sample.reviewCount > 0 && <ReviewMode />}
            {!reviews.length && <p className="mt-4">No reviews yet.</p>}
            {reviews.slice().reverse().map((review, i) => (
              <div key={review._id || i} className="mt-5 border-t border-current/15 pt-5">
                <strong>{demo ? "Demo review" : review.reviewerName || "Customer"} · {review.rating}/5</strong>
                <p className="mt-2">{review.comment}</p>
              </div>
            ))}
          </section>
        </div>
        {open && <BookingModal service={service} selectedDay={selectedDay} selectedTime={selectedTime} onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
}
