"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { eventDetailApi } from "../api/eventsApi";
import { PublicEventsFilter } from "../types/event.types";

export const PUBLIC_EVENTS_LIST_KEY = (filters: PublicEventsFilter) => [
  "events",
  "public-directory",
  filters,
];

export const usePublicEvents = (filters: PublicEventsFilter, limit = 12) => {
  return useInfiniteQuery({
    queryKey: [...PUBLIC_EVENTS_LIST_KEY(filters), limit],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      eventDetailApi.getPublicEvents(filters, pageParam, limit),
    getNextPageParam: (lastPage) =>
      lastPage?.meta?.hasNextPage ? lastPage.meta.page + 1 : undefined,
    refetchInterval:
      filters.status === "LIVE" || filters.status === "ALL" ? 15000 : false,
  });
};