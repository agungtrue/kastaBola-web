import { useQuery } from "@tanstack/react-query";
import { publicEventScheduleApi } from "../api/publicEventScheduleApi";

export const publicScheduleKeys = {
  all: ["public-event-schedule"] as const,
  detail: (eventId: string) => [...publicScheduleKeys.all, eventId] as const,
};

export function usePublicEventSchedule(eventId?: string) {
  return useQuery({
    queryKey: publicScheduleKeys.detail(eventId ?? ""),
    queryFn: () => publicEventScheduleApi.getPublicSchedule(eventId!),
    enabled: Boolean(eventId),
    staleTime: 15_000,
    refetchInterval: (query) => {
      const matches = query.state.data?.matches ?? [];
      const hasLiveMatch = matches.some((m) => m.status === "LIVE");
      return hasLiveMatch ? 10_000 : false;
    },
    refetchIntervalInBackground: false
  });
}