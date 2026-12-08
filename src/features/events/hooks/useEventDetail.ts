"use client";

import { useQuery } from "@tanstack/react-query";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { EVENT_KEYS, EventDetail, eventDetailApi } from "../api/eventsApi";

export const useEventDetail = (
  slugOrId: string,
  initialData?: EventDetail,
) => {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: EVENT_KEYS.detail(slugOrId),
    queryFn: () => eventDetailApi.getEventDetail(slugOrId),
    enabled: Boolean(slugOrId),
    initialData,
    staleTime: 15_000,
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => {
      if (!isPageVisible) return false;
      return query.state.data?.status === "ONGOING" ? 12_000 : false;
    },
    refetchIntervalInBackground: false,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 404) return false;
      return failureCount < 1;
    },
  });
};

export const useMyEventRegistration = (
  eventId?: string,
  isAuthenticated = false,
) => {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: EVENT_KEYS.myRegistration(eventId || ""),
    queryFn: () => eventDetailApi.getMyRegistration(eventId!),
    enabled: Boolean(eventId && isAuthenticated),
    refetchOnWindowFocus: isPageVisible ? "always" : false,
  });
};

export const useMyManageableTeams = (enabled = false) => {
  return useQuery({
    queryKey: ["teams", "my-manageable"],
    queryFn: () => eventDetailApi.getMyManageableTeams(),
    enabled,
  });
};