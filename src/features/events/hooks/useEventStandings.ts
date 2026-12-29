import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import {
  SeedKnockoutPayload,
  standingsApi,
  UpdateMatchScorePayload,
} from "../api/standingsApi";
import { publicScheduleKeys } from "./usePublicEventSchedule";
import { knockoutKeys } from "./useEventKnockoutBracket";
import { openMatchKeys } from "./useOpenMatch";

export const standingsKeys = {
  all: ["event-standings"] as const,
  detail: (eventId: string) => [...standingsKeys.all, eventId] as const,
};

export function useEventStandings(eventId?: string, shouldPoll = false) {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: standingsKeys.detail(eventId ?? ""),
    queryFn: () => standingsApi.getStandings(eventId!),
    enabled: Boolean(eventId),
    staleTime: 5_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: shouldPoll && isPageVisible ? 10_000 : false,
    refetchIntervalInBackground: false,
  });
}

export function useUpdateMatchScore(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      matchId,
      payload,
    }: {
      matchId: string;
      payload: UpdateMatchScorePayload;
    }) => standingsApi.updateMatchScore(eventId, matchId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: standingsKeys.detail(eventId),
      });
      queryClient.invalidateQueries({
        queryKey: publicScheduleKeys.detail(eventId),
      });
      // Sinkronkan juga cache jadwal pada halaman /manage EO
      queryClient.invalidateQueries({
        queryKey: ["event-schedule", eventId],
      });
      queryClient.invalidateQueries({
        queryKey: ["manage-event", eventId, "schedule"],
      });
      queryClient.invalidateQueries({
        queryKey: knockoutKeys.detail(eventId),
      });
      queryClient.invalidateQueries({ queryKey: openMatchKeys.recap(eventId) });
    },
  });
}

export function useSeedKnockout(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload?: SeedKnockoutPayload) =>
      standingsApi.seedKnockout(eventId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: standingsKeys.detail(eventId),
      });
      queryClient.invalidateQueries({
        queryKey: publicScheduleKeys.detail(eventId),
      });
      queryClient.invalidateQueries({
        queryKey: ["event-schedule", eventId],
      });
    },
  });
}
