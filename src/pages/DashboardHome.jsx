import { taka } from "../locations";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { FiArrowRight, FiCalendar, FiClock, FiDollarSign, FiRefreshCw, FiStar, FiTool, FiUsers } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS as api } from "../config/api";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });
const names = { pending: "Pending", confirmed: "Confirmed", "in-progress": "In progress", completed: "Completed", declined: "Declined", cancelled: "Cancelled" };

function Activity({ data }) {
  const [period, setPeriod] = useState(6);
  const months = data.monthly.slice(-period);
  const peak = Math.max(1, ...months.map(item => item.count));
  const statuses = Object.entries(data.counts).sort((a, b) => b[1] - a[1]);
  return (
    <div className="db-charts">
      <section className="db-panel">
        <div className="db-row">
          <h2>Booking requests</h2>
          <select className="db-control" aria-label="Chart period" value={period} onChange={e => setPeriod(Number(e.target.value))}>
            <option value={6}>6 months</option><option value={3}>3 months</option>
          </select>
        </div>
        <div className="db-bars" aria-label="Requests by month">
          {months.map(({ month, count }) => (
            <div key={month}>
              <strong>{count}</strong>
              <span style={{ height: (count / peak * 70) + "%" }} />
              <time dateTime={month}>{new Date(month + "-01").toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</time>
            </div>
          ))}
        </div>
      </section>
      <section className="db-panel">
        <h2>All bookings by status</h2>
        {!statuses.length && <p className="db-muted mt-5">Status totals will appear after the first request.</p>}
        {statuses.map(([status, count]) => (
          <div key={status} className="mt-4">
            <div className="db-row text-sm"><span>{names[status] || status}</span><strong>{count}</strong></div>
            <div className="db-track"><div data-status={status} style={{ width: 100 * count / data.bookingCount + "%" }} /></div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const admin = user.role === "admin";
  const provider = user.role === "provider";
  const scope = admin ? api.adminStats : provider ? api.providerStats(user.email) : api.userStats(user.email);
  const stats = useQuery({
    queryKey: ["overview", user.uid, user.role],
    queryFn: async ({ signal }) => (await privateApi.get(scope, { signal })).data,
    staleTime: 0, gcTime: 0, refetchInterval: 60000, retry: 1,
  });
  const data = stats.data;
  const metrics = data && [
    [FiCalendar, "Bookings", data.bookingCount],
    admin ? [FiUsers, "Accounts", data.userCount] : [FiClock, "Pending", data.pendingCount],
    admin || provider ? [FiTool, "Services", data.serviceCount] : [FiStar, "Reviews", data.reviewCount],
    ...(data.totalRevenue ? [[FiDollarSign, "Completed visits · USD", money.format(data.totalRevenue)]] : []),
    ...(data.totalRevenueBDT || !data.totalRevenue ? [[FiDollarSign, "Completed visits · BDT", taka(data.totalRevenueBDT || 0)]] : []),
  ];
  const action = admin ? ["/dashboard/manage-users", "Manage users"] :
    provider ? ["/dashboard/requests", "View requests"] : [user.demo ? "/services?example=1" : "/services", "Find a service"];
  return (
    <div className="db-stack">
      <div className="db-row">
        <div>
          <h1>{admin ? "Platform overview" : provider ? "Business overview" : "My home services"}</h1>
          <p className="db-muted mt-2">{admin ? "All accounts and bookings" : provider ? "Bookings for your listings" : "Your booking history and reviews"}</p>
        </div>
        <Link className="hh-primary" to={action[0]}>{action[1]} <FiArrowRight /></Link>
      </div>
      {stats.isPending ? <p role="status">Loading overview…</p> : stats.isError ? (
        <div className="db-panel db-row" role="alert">Unable to load this overview.
          <button className="db-control" onClick={() => stats.refetch()}>Retry</button>
        </div>
      ) : <>
        <div className="db-metrics">{metrics.map(([Icon, label, value]) => (
          <section className="db-panel" key={label}><Icon /><p className="db-muted">{label}</p><strong>{value}</strong></section>
        ))}</div>
        <Activity data={data} />
        <section className="db-panel">
          <div className="db-row">
            <h2>Latest requests</h2>
            <button className="db-link" onClick={() => stats.refetch()} disabled={stats.isFetching}>
              <FiRefreshCw /> Refresh</button>
          </div>
          {!data.recent.length && <p className="db-muted mt-5">No booking requests yet.</p>}
          {data.recent.map(item => (
            <div className="db-row db-item" key={item._id}>
              <div><strong>{item.serviceName}</strong>
                <p className="db-muted mt-1">{item.bookingDate?.slice(0, 10)} · {item.timeSlot || "Time not set"} {item.timeSlot && "Dhaka"}</p>
              </div>
              <span className="visit-badge" data-status={item.status}>{names[item.status] || item.status}</span>
            </div>
          ))}
          {!admin && <Link className="db-link mt-5" to={provider ? "/dashboard/requests" : "/dashboard/my-bookings"}>
            {provider ? "Manage requests" : "Manage bookings"} <FiArrowRight /></Link>}
        </section>
      </>}
    </div>
  );
}
