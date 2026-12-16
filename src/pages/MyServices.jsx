import { useState } from "react";
import { Link } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS as api } from "../config/api";
import { useAuth } from "../context/useAuth";
import { areaOf, priceOf } from "../catalog";
import ListingForm from "../components/ListingForm";
import ServiceImage from "../components/ServiceImage";

export default function MyServices() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const listings = useQuery({
    queryKey: ["listings", user.uid], staleTime: 0, retry: 1, gcTime: 0,
    queryFn: async ({ signal }) => (await privateApi.get(api.servicesByUser(user.email), { signal })).data.data,
  });
  const rows = (listings.data || []).filter(item =>
    [item.name, item.category, areaOf(item)].join(" ").toLowerCase().includes(search.trim().toLowerCase())
  );
  function edit(item) {
    setEditing(item);
    window.scrollTo(0, 0);
  }
  async function remove(item) {
    const answer = await Swal.fire({
      titleText: "Delete service?", text: user.demo ? "Remove this listing from your demo session?" : item.name + " will be permanently removed from the catalog.",
      showCancelButton: true, confirmButtonText: "Delete service", confirmButtonColor: "#be123c",
    });
    if (!answer.isConfirmed) return;
    try {
      await privateApi.delete(api.serviceById(item._id));
      client.invalidateQueries({ queryKey: ["services"] });
      listings.refetch();
      toast.success("Service deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete this service.");
    }
  }
  if (editing) return <div className="db-stack max-w-4xl">
    <h1>Edit service</h1>
    <ListingForm service={editing} done={() => edit(null)} cancel={() => edit(null)} />
  </div>;

  return <div className="db-stack">
    <div className="db-row">
      <h1>My services</h1>
      <Link className="hh-primary" to="/dashboard/add-service"><FiPlus /> Add service</Link>
    </div>
    <section className="db-panel">
      <input className="db-control w-full mb-4" type="search" aria-label="Search listings" placeholder="Search by name, category or area"
        value={search} onChange={e => setSearch(e.target.value)} />
      {listings.isPending ? <p>Loading listings…</p> : listings.isError ?
        <button className="db-link" onClick={() => listings.refetch()}>Unable to load listings. Retry</button> :
        !rows.length ? <p className="db-muted">{search ? "No matching services." : "You have no published services."}</p> :
        rows.map(item => (
          <div className="db-row db-item" key={item._id}>
            <Link className="flex items-center gap-4 min-w-0" to={"/services/" + item._id}>
              <div className="w-20 shrink-0 overflow-hidden rounded-xl"><ServiceImage service={item} /></div>
              <div className="min-w-0"><strong>{item.name}</strong>
                <p className="db-muted">{[item.category, areaOf(item), priceOf(item)].filter(Boolean).join(" · ")}</p></div>
            </Link>
            <div className="flex gap-2">
              <button className="db-control" onClick={() => edit(item)}>Edit</button>
              <button className="db-control" onClick={() => remove(item)}>Delete</button>
            </div>
          </div>
        ))}
    </section>
  </div>;
}
