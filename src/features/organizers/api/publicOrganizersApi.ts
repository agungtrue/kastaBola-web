import { axiosClient } from '@/lib/axiosClient';

import {
  PublicOrganizersFilter,
  PublicOrganizersPageResponse,
} from "../types/organizer.types";

export const publicOrganizersApi = {
  getPublicOrganizers: async (
    filters: PublicOrganizersFilter,
    page = 1,
    limit = 12,
  ): Promise<PublicOrganizersPageResponse> => {
    const { data } = await axiosClient.get<any>("/organizers/public", {
      params: {
        search: filters.search.trim() || undefined,
        region:
          filters.region && filters.region !== "Semua Region"
            ? filters.region
            : undefined,
        category: filters.category !== "ALL" ? filters.category : undefined,
        sortBy: filters.sortBy,
        page,
        limit,
      },
    });

    if (Array.isArray(data?.data)) {
      return {
        items: data.data,
        meta: data.meta ?? {
          page,
          limit,
          totalItems: data.data.length,
          totalPages: 1,
          hasNextPage: false,
        },
        summary: data.summary ?? data.meta?.summary,
      };
    }

    if (Array.isArray(data?.items)) {
      return data;
    }

    return {
      items: [],
      meta: {
        page,
        limit,
        totalItems: 0,
        totalPages: 1,
        hasNextPage: false,
      },
    };
  },
};