import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS } from "../config/api";
import { useAuth } from "../context/useAuth";

const roles = { user: "Customer", provider: "Provider", admin: "Administrator" };
function options() {
  return Object.entries(roles).map(([role, label]) => <option key={role} value={role}>{label}</option>);
}

export default function ManageUsers() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const users = useQuery({
    queryKey: ["accounts", user.uid],
    queryFn: async ({ signal }) => (await privateApi.get(API_ENDPOINTS.allUsers, { signal })).data,
    staleTime: 0, gcTime: 0, retry: 1,
  });
  const rows = (users.data || []).filter(row => (!filter || filter === (row.role || "user")) &&
    [row.name, row.email].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(rows.length / 10));
  const current = Math.min(page, pages);

  async function change(row, role) {
    const answer = await Swal.fire({
      titleText: "Change account role?",
      text: row.email + " will change from " + roles[row.role || "user"] + " to " + roles[role] + ".",
      showCancelButton: true, confirmButtonText: "Change role", confirmButtonColor: "#047857",
    });
    if (!answer.isConfirmed) return;
    setBusy(true);
    try {
      await privateApi.patch(API_ENDPOINTS.users + "/admin/" + row._id, { role, previousRole: row.role });
      toast.success("Role updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to change this role.");
    } finally {
      await users.refetch();
      setBusy(false);
    }
  }
  return (
    <div className="db-stack">
      <div className="db-row"><h1>Manage users</h1>
        <button className="db-control" onClick={() => users.refetch()}>Refresh</button></div>
      <section className="db-panel">
        <div className="db-row mb-5">
          <input className="db-control flex-1 min-w-0" type="search" placeholder="Name or email" aria-label="Search users"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <select aria-label="Filter roles" className="db-control" value={filter}
            onChange={e => { setFilter(e.target.value); setPage(1); }}>
            <option value="">All roles</option>{options()}
          </select>
        </div>
        {users.isError ? <p role="alert">Unable to load accounts. Refresh to try again.</p> :
          users.isPending ? <p>Loading accounts…</p> : <>
            <p className="db-muted" role="status">{rows.length} matching accounts</p>
            {rows.slice((current - 1) * 10, current * 10).map(row => (
              <div key={row._id} className="db-row db-item">
                <div className="min-w-0"><strong>{row.name || "Member"}</strong>
                  <p className="db-muted mt-1">{row.email}</p></div>
                {user.email === row.email ? <span className="visit-badge">You · Admin</span> :
                  <select aria-label={"Role for " + row.email} className="db-control" value={row.role || "user"}
                    disabled={busy || user.readOnly} onChange={e => change(row, e.target.value)}>{options()}</select>}
              </div>
            ))}
            {pages > 1 && <div className="db-row mt-5">
              <button className="db-control" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
              <span>{current} / {pages}</span>
              <button className="db-control" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
            </div>}
          </>}
      </section>
    </div>
  );
}
