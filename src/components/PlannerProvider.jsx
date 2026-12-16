import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useAuth } from "../context/useAuth";
import { API_BASE_URL } from "../config/api";
import { privateApi } from "../config/privateApi";
import { PlannerContext } from "../usePlanner";

const empty = { version: 0, saved: [], compare: [], tasks: [] };
const storageKey = "homehero.planner.v1";
const endpoint = API_BASE_URL + "/planner";

function localPlan() {
  const data = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (!data) return empty;
  if (!Number.isInteger(data.version) || !Array.isArray(data.tasks) ||
      !Array.isArray(data.saved) || !Array.isArray(data.compare)) throw new Error("Invalid saved plan");
  return data;
}

function Plan({ uid, loading, children }) {
  const client = useQueryClient();
  const queryKey = ["planner", uid || "guest"];
  const plan = useQuery({
    queryKey, enabled: !loading, retry: 1, staleTime: 0, gcTime: 0,
    queryFn: async ({ signal }) => uid ? (await privateApi.get(endpoint, { signal })).data : localPlan(),
  });
  const { data = empty } = plan;
  const mutation = useMutation({
    mutationFn: async patch => {
      const next = { ...data, ...patch };
      if (uid) return (await privateApi.patch(endpoint, next)).data;
      if (localPlan().version !== data.version) throw new Error("Plan changed");
      next.version++;
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    },
    onSuccess: async updated => {
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, updated);
    },
    onError: error => {
      toast.error(error.response?.data?.message || "Could not save your plan. Check your connection or browser storage.");
      client.invalidateQueries({ queryKey });
    },
  });
  const { user } = useAuth();
  const busy = user?.readOnly || loading || plan.isPending || mutation.isPending;
  function save(patch, done) {
    if (plan.isError) {
      toast.error("Planner unavailable. Retrying…");
      plan.refetch();
      return;
    }
    if (!busy) mutation.mutate(patch, { onSuccess: done });
  }
  function toggle(key, id) {
    const list = data[key];
    if (list.includes(id)) return save({ [key]: list.filter(value => value !== id) });
    if (key === "compare") {
      if (list.length >= 3) return toast.info("Compare up to three services. Remove one to add another.");
      if (list.some(value => value.startsWith("example-") !== id.startsWith("example-"))) {
        return toast.info("Compare live services and examples separately. Clear your comparison first.");
      }
    } else if (list.length >= 30) return toast.info("You can save up to 30 services.");
    save({ [key]: [...list, id] }, () => toast.success(key === "compare" ? "Added to comparison" : "Saved to favorites"));
  }
  return <PlannerContext.Provider value={{ ...data, busy, loadingPlan: loading || plan.isPending, save, toggle, guest: !uid, failed: plan.isError, retry: plan.refetch }}>
    {children}
  </PlannerContext.Provider>;
}

export default function PlannerProvider({ children }) {
  const { user, loading } = useAuth();
  return <Plan key={user?.uid || "guest"} uid={user?.uid} loading={loading}>{children}</Plan>;
}
