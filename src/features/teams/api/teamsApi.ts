import { axiosClient } from "@/lib/axiosClient";
import {
  PublicTeamsFilter,
  PublicTeamsPageResponse,
} from "../types/team.types";
import { TeamMatchHistoryResponse } from "../types/team-detail.types";

export interface TeamPlayer {
  id: string;
  playerId: string;
  teamId: string;
  jerseyNumber?: number;
  position?: string;
  role: "CAPTAIN" | "PLAYER";
  isActive: boolean;
  playerInfo?: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

export interface TeamObj {
  id: string;
  captainPhone: string;
  eloRating: number;
  establishedYear: string;
  homeground?: number;
  name: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  role: "CAPTAIN" | "PLAYER";
  publicSlug: string;
  shortCode: string;
  playerInfo?: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

export interface Team {
  id: string;
  name: string;
  logoUrl?: string;
  bannerUrl?: string | null;
  homeground?: string;
  team: TeamObj;
  publicSlug: string;
  createdById: string;
  players?: TeamPlayer[];
  _count?: {
    players: number;
  };
  playerCount?: [];
  createdAt: string;
}

export interface CreateTeamPayload {
  name: string;
  logoUrl?: string;
  homeground?: string;
}

export interface AddPlayerPayload {
  identifier: string;
  jerseyNumber?: number;
  position?: string;
  isCaptain: boolean;
}

export interface UpdateTeamPayload {
  name?: string;
  shortCode?: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  homeground?: string | null;
  establishedYear?: string | null;
  captainName?: string | null;
  captainPhone?: string | null;
  openSparring?: boolean;
  openRecruitment?: boolean;
}

export const teamsApi = {
  getTeams: async (): Promise<Team[]> => {
    const res = await axiosClient.get("/teams/my-teams");
    return res.data?.data;
  },

  getTeamById: async (publicSlug: string): Promise<Team> => {
    const res = await axiosClient.get(`/teams/${publicSlug}`);
    return res.data?.data;
  },

  createTeam: async (payload: CreateTeamPayload): Promise<Team> => {
    const res = await axiosClient.post("/teams", payload);
    return res.data?.data;
  },

  addPlayer: async (
    teamId: string,
    payload: AddPlayerPayload,
  ): Promise<TeamPlayer> => {
    const res = await axiosClient.post(`/teams/${teamId}/players`, payload);
    return res.data?.data;
  },

  removePlayer: async (teamId: string, teamPlayerId: string): Promise<void> => {
    await axiosClient.delete(`/teams/${teamId}/players/${teamPlayerId}`);
  },

  searchPlayer: async (identifier: string) => {
    const res = await axiosClient.get(
      `/teams/search-player?identifier=${identifier}`,
    );
    return res.data?.data;
  },

  getPublicTeams: async (
    filters: PublicTeamsFilter,
    page = 1,
    limit = 12,
  ): Promise<PublicTeamsPageResponse> => {
    const { data } = await axiosClient.get<any>("/teams/public", {
      params: {
        search: filters.search.trim() || undefined,
        region:
          filters.region && filters.region !== "Semua Region"
            ? filters.region
            : undefined,
        status: filters.status !== "ALL" ? filters.status : undefined,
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

  getTeamMatches: async (
    publicSlug: string,
    params?: {
      result?: "ALL" | "WIN" | "DRAW" | "LOSS";
      status?: string;
      page?: number;
      limit?: number;
    },
  ): Promise<TeamMatchHistoryResponse> => {
    const { data } = await axiosClient.get(`/teams/${publicSlug}/matches`, {
      params: {
        result: params?.result && params.result !== "ALL" ? params.result : undefined,
        status: params?.status,
        page: params?.page ?? 1,
        limit: params?.limit ?? 10,
      },
    });

    if (Array.isArray(data?.data)) {
      return {
        items: data.data,
        meta: data.meta ?? {
          page: params?.page ?? 1,
          limit: params?.limit ?? 10,
          totalItems: data.data.length,
          totalPages: 1,
          hasNextPage: false,
        },
      };
    }

    return (
      data?.data ??
      data ?? {
        items: [],
        meta: { page: 1, limit: 10, totalItems: 0, totalPages: 1, hasNextPage: false },
      }
    );
  },

  updateTeam: async (teamId: string, payload: UpdateTeamPayload) => {
  const { data } = await axiosClient.patch(`/teams/${teamId}`, payload);
  return data?.data ?? data;
},
};