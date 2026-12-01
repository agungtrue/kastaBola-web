"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { publicOrganizersApi } from "../api/publicOrganizersApi";
import { PublicOrganizersFilter } from "../types/organizer.types";

export const PUBLIC_ORGANIZERS_KEY = (filters: PublicOrganizersFilter) => [
  "organizers",
  "public",
  filters,
];

export const usePublicOrganizers = (
  filters: PublicOrganizersFilter,
  limit = 12,
) => {
  return useInfiniteQuery({
    queryKey: [...PUBLIC_ORGANIZERS_KEY(filters), limit],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      publicOrganizersApi.getPublicOrganizers(filters, pageParam, limit),
    getNextPageParam: (lastPage) =>
      lastPage?.meta?.hasNextPage ? lastPage.meta.page + 1 : undefined,
  });
};