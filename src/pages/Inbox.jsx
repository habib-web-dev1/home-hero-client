import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { API_ENDPOINTS } from "../config/api";
import { privateApi } from "../config/privateApi";
import { useAuth } from "../context/useAuth";

export default function Inbox() {
  const { user } = useAuth();
  const [resolved, setResolved] = useState(false);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const messages = useQuery({
    queryKey: ["inbox", user.uid, page, resolved], gcTime: 0, staleTime: 0, retry: 1,
    queryFn: async ({ signal }) => (await privateApi.get(API_ENDPOINTS.contact, {
      params: { resolved, page }, signal,
    })).data,
  });
  const items = messages.data?.items || [];
  async function change(item) {
    setBusy(true);
    try {
      await privateApi.patch(API_ENDPOINTS.contact + "/" + item._id, { resolved: !resolved });
      if (items.length === 1 && page > 1) setPage(page - 1);
      else await messages.refetch();
    } catch { toast.error("Unable to update this message."); }
    finally { setBusy(false); }
  }
  return <div className="db-stack">
    <div className="db-row">
      <h1>Contact inbox</h1>
      <select className="db-control" aria-label="Message status" disabled={busy} value={String(resolved)}
        onChange={e => { setPage(1); setResolved(e.target.value === "true"); }}>
        <option value="false">Open</option><option value="true">Resolved</option>
      </select>
    </div>
    {messages.isPending ? <p role="status">Loading messages…</p> :
      messages.isError ? <button className="db-link" onClick={() => messages.refetch()}>Inbox unavailable. Retry</button> :
      !items.length ? <p>No messages in this view.</p> : items.map(item => (
        <article className="db-panel db-stack" key={item._id}>
          <div className="db-row"><h2>{item.topic} · {item.name}</h2>
            <span className="db-muted">{new Date(item.createdAt).toLocaleString()}</span></div>
          <p className="whitespace-pre-wrap">{item.message}</p>
          <div className="db-row">
            <div className="min-w-0"><span>{item.email}</span><p className="db-muted">Ref. {item._id}</p></div>
            <button className="db-control" disabled={busy || user.readOnly} onClick={() => change(item)}>{resolved ? "Reopen" : "Mark resolved"}</button>
          </div>
        </article>
      ))}
    {(page > 1 || messages.data?.total > 10) && <div className="db-row">
      <button className="db-control" disabled={busy || page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page}</span>
      <button className="db-control" disabled={busy || page * 10 >= messages.data?.total} onClick={() => setPage(page + 1)}>Next</button>
    </div>}
  </div>;
}
