"use client";

import { useQuery } from "@tanstack/react-query";
import { EVENT_KEYS, EventDetail, eventDetailApi } from "../api/eventsApi";

export const useEventDetail = (
  slugOrId: string,
  initialData?: EventDetail,
) => {
  return useQuery({
    queryKey: EVENT_KEYS.detail(slugOrId),
    queryFn: () => eventDetailApi.getEventDetail(slugOrId),
    enabled: Boolean(slugOrId),
    initialData,
    staleTime: 1000 * 20, // Fresh 20 detik, auto-sync saat window focus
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
  return useQuery({
    queryKey: EVENT_KEYS.myRegistration(eventId || ""),
    queryFn: () => eventDetailApi.getMyRegistration(eventId!),
    enabled: Boolean(eventId && isAuthenticated),
  });
};

export const useMyManageableTeams = (enabled = false) => {
  return useQuery({
    queryKey: ["teams", "my-manageable"],
    queryFn: () => eventDetailApi.getMyManageableTeams(),
    enabled,
  });
};