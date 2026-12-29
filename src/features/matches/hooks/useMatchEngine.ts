import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import {
  matchEngineApi,
  MatchEventType,
  MatchPeriodAction,
  RecordMatchEventPayload,
  SaveLineupsPayload,
} from "../api/matchEngineApi";
import { standingsKeys } from "../../events/hooks/useEventStandings";
import { publicScheduleKeys } from "../../events/hooks/usePublicEventSchedule";
import { knockoutKeys } from "@/features/events/hooks/useEventKnockoutBracket";
import { manageEventKeys } from "@/features/events/hooks/useManageEvent";
import { openMatchKeys } from "@/features/events/hooks/useOpenMatch";

export const matchEngineKeys = {
  all: ["match-engine"] as const,
  detail: (eventId: string, matchId: string) =>
    [...matchEngineKeys.all, eventId, matchId] as const,
  statistics: (eventId: string) => ["event-statistics", eventId] as const,
};

export function useEventStatistics(eventId?: string, shouldPoll = false) {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: matchEngineKeys.statistics(eventId ?? ""),
    queryFn: () => matchEngineApi.getEventStatistics(eventId!),
    enabled: Boolean(eventId),
    staleTime: 10_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: shouldPoll && isPageVisible ? 15_000 : false,
    refetchIntervalInBackground: false,
  });
}

export function useMatchEngineState(eventId?: string, matchId?: string) {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: matchEngineKeys.detail(eventId ?? "", matchId ?? ""),
    queryFn: () => matchEngineApi.getMatchEngineState(eventId!, matchId!),
    enabled: Boolean(eventId && matchId),
    staleTime: 5_000,
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => {
      if (!isPageVisible) return false;
      const status = (query.state.data as { status?: string } | undefined)
        ?.status;
      return status === "LIVE" ? 8_000 : false;
    },
    refetchIntervalInBackground: false,
  });
}

export function usePublicMatchDetail(
  eventId?: string,
  matchId?: string | null,
  isLive = false,
) {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: ["public-match-detail", eventId ?? "", matchId ?? ""],
    queryFn: () => matchEngineApi.getPublicMatchDetail(eventId!, matchId!),
    enabled: Boolean(eventId && matchId),
    staleTime: 5_000,
    refetchOnWindowFocus: "always",
    refetchInterval: isLive && isPageVisible ? 8_000 : false,
    refetchIntervalInBackground: false,
  });
}

export function useMatchEngineMutations(eventId: string, matchId: string) {
  const queryClient = useQueryClient();

  const syncRelatedCaches = (
    updatedState?: Awaited<
      ReturnType<typeof matchEngineApi.getMatchEngineState>
    >,
  ) => {
    if (updatedState) {
      queryClient.setQueryData(
        matchEngineKeys.detail(eventId, matchId),
        updatedState,
      );
    }
    queryClient.invalidateQueries({ queryKey: standingsKeys.detail(eventId) });
    queryClient.invalidateQueries({
      queryKey: publicScheduleKeys.detail(eventId),
    });
    queryClient.invalidateQueries({
      queryKey: matchEngineKeys.statistics(eventId),
    });
    queryClient.invalidateQueries({
      queryKey: matchEngineKeys.detail(eventId, matchId),
    });
    queryClient.invalidateQueries({
      queryKey: ["event-schedule", eventId],
    });
    queryClient.invalidateQueries({ queryKey: knockoutKeys.detail(eventId) });
    queryClient.invalidateQueries({ queryKey: manageEventKeys.schedule(eventId ?? "") });
    queryClient.invalidateQueries({ queryKey: manageEventKeys.detail("") });
    queryClient.invalidateQueries({ queryKey: openMatchKeys.recap(eventId) });
  };

  const saveLineups = useMutation({
    mutationFn: (payload: SaveLineupsPayload) =>
      matchEngineApi.saveMatchLineups(eventId, matchId, payload),
    onSuccess: (data) => syncRelatedCaches(data),
  });

  const updatePeriod = useMutation({
    mutationFn: (action: MatchPeriodAction) =>
      matchEngineApi.updateMatchPeriod(eventId, matchId, action),
    onSuccess: (data) => syncRelatedCaches(data),
  });

  const recordEvent = useMutation({
    mutationFn: (payload: RecordMatchEventPayload) =>
      matchEngineApi.recordMatchEvent(eventId, matchId, payload),
    onSuccess: (data) => syncRelatedCaches(data),
  });

  const undoLastEvent = useMutation({
    mutationFn: () => matchEngineApi.undoLastMatchEvent(eventId, matchId),
    onSuccess: (data) => syncRelatedCaches(data),
  });

  const deleteEvent = useMutation({
    mutationFn: (eventLogId: string) =>
      matchEngineApi.deleteMatchEvent(eventId, matchId, eventLogId),
    onSuccess: (data) => syncRelatedCaches(data),
  });

  return {
    saveLineups,
    updatePeriod,
    recordEvent,
    undoLastEvent,
    deleteEvent,
    _eventTypes: {} as Record<MatchEventType, string>,
  };
}