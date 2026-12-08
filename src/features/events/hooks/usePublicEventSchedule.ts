import { useQuery } from "@tanstack/react-query";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { publicEventScheduleApi } from "../api/publicEventScheduleApi";

export const publicScheduleKeys = {
  all: ["public-event-schedule"] as const,
  detail: (eventId: string) => [...publicScheduleKeys.all, eventId] as const,
};

export function usePublicEventSchedule(eventId?: string) {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: publicScheduleKeys.detail(eventId ?? ""),
    queryFn: () => publicEventScheduleApi.getPublicSchedule(eventId!),
    enabled: Boolean(eventId),
    staleTime: 10_000,
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => {
      if (!isPageVisible) return false;
      const matches = query.state.data?.matches ?? [];
      const hasLiveMatch = matches.some((m) => m.status === "LIVE");
      return hasLiveMatch ? 8_000 : false;
    },
    refetchIntervalInBackground: false,
  });
}