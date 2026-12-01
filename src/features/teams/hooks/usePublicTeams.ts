"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { teamsApi } from "../api/teamsApi";
import { PublicTeamsFilter } from "../types/team.types";

export const PUBLIC_TEAMS_KEY = (filters: PublicTeamsFilter) => [
  "teams",
  "public",
  filters,
];

export const usePublicTeams = (filters: PublicTeamsFilter, limit = 12) => {
  return useInfiniteQuery({
    queryKey: [...PUBLIC_TEAMS_KEY(filters), limit],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      teamsApi.getPublicTeams(filters, pageParam, limit),
    getNextPageParam: (lastPage) =>
      lastPage?.meta?.hasNextPage ? lastPage.meta.page + 1 : undefined,
  });
};