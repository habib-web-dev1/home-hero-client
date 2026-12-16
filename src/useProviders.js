import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL } from "./config/api";

export function useProviders(day) {
  return useQuery({
    queryKey: ["providers", day],
    queryFn: async ({ signal }) => {
      const response = await fetch(API_BASE_URL + "/providers?day=" + day, { signal });
      if (!response.ok) throw new Error("Directory unavailable");
      return (await response.json()).providers;
    },
    placeholderData: previous => previous, retry: 1, refetchInterval: 30000,
  });
}
