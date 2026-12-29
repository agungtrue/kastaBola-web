import { axiosClient } from "@/lib/axiosClient";
import { ApiResponse } from "@/types/api.types";

export type SquadDraftMode = "AUTO_SHUFFLE" | "EMPTY";
export type OpenMatchScheduleMode = "ROUND_ROBIN" | "LEAGUE_KNOCKOUT";

export interface OpenMatchPlayerItem {
  id?: string;
  playerId: string;
  registrationId: string;
  fullName: string;
  nickname?: string | null;
  avatarUrl?: string | null;
  position?: string | null;
  isCaptain?: boolean;
}

export interface OpenMatchSquad {
  id: string;
  name: string;
  color?: string | null;
  sortOrder: number;
  members: OpenMatchPlayerItem[];
}

export interface OpenMatchSquadsResponse {
  squads: OpenMatchSquad[];
  unassignedPlayers: OpenMatchPlayerItem[];
}

export interface DraftSquadsPayload {
  squadCount: number;
  mode: SquadDraftMode;
  balanceGoalkeepers?: boolean;
}

export interface MoveSquadMemberPayload {
  playerId: string;
  targetSquadId: string | null;
}

export interface CreateQuickMatchPayload {
  homeSquadId: string;
  awaySquadId: string;
  roundLabel?: string;
  kickoffTime?: string;
  matchDuration?: number;
}

export interface GenerateOpenMatchSchedulePayload {
  mode: OpenMatchScheduleMode;
  rounds?: number;
  matchDurationMinutes?: number;
  breakMinutes?: number;
  startTime?: string;
  includeThirdPlace?: boolean;
}

export interface OpenMatchStandingRow {
  rank: number;
  squadId: string;
  name: string;
  color?: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  isPlayingLive?: boolean;
  form?: ("W" | "D" | "L")[];
}

export interface UpdateSquadPayload {
  name: string;
  color?: string | null;
}

export interface OpenMatchRecapResponse {
  eventId: string;
  champion: OpenMatchStandingRow | null;
  standings: OpenMatchStandingRow[];
  totalMatches: number;
  finishedMatches: number;
  hasLiveMatch?: boolean;
}

export const openMatchApi = {
  getSquads: async (eventId: string): Promise<OpenMatchSquadsResponse> => {
    const { data } = await axiosClient.get<
      ApiResponse<OpenMatchSquadsResponse> | OpenMatchSquadsResponse
    >(`/events/${eventId}/open-match/squads`);
    return (
      (data as ApiResponse<OpenMatchSquadsResponse>)?.data ??
      (data as OpenMatchSquadsResponse)
    );
  },

  draftSquads: async (
    eventId: string,
    payload: DraftSquadsPayload,
  ): Promise<OpenMatchSquadsResponse> => {
    const { data } = await axiosClient.post<
      ApiResponse<OpenMatchSquadsResponse> | OpenMatchSquadsResponse
    >(`/events/${eventId}/open-match/squads/draft`, payload);
    return (
      (data as ApiResponse<OpenMatchSquadsResponse>)?.data ??
      (data as OpenMatchSquadsResponse)
    );
  },

  moveMember: async (
    eventId: string,
    payload: MoveSquadMemberPayload,
  ): Promise<OpenMatchSquadsResponse> => {
    const { data } = await axiosClient.patch<
      ApiResponse<OpenMatchSquadsResponse> | OpenMatchSquadsResponse
    >(`/events/${eventId}/open-match/squads/members/move`, payload);
    return (
      (data as ApiResponse<OpenMatchSquadsResponse>)?.data ??
      (data as OpenMatchSquadsResponse)
    );
  },

  createQuickMatch: async (
    eventId: string,
    payload: CreateQuickMatchPayload,
  ) => {
    const { data } = await axiosClient.post(
      `/events/${eventId}/open-match/matches/quick`,
      payload,
    );
    return data?.data ?? data;
  },

  generateSchedule: async (
    eventId: string,
    payload: GenerateOpenMatchSchedulePayload,
  ) => {
    const { data } = await axiosClient.post(
      `/events/${eventId}/open-match/matches/generate`,
      payload,
    );
    return data?.data ?? data;
  },

  getRecap: async (eventId: string): Promise<OpenMatchRecapResponse> => {
    const { data } = await axiosClient.get<
      ApiResponse<OpenMatchRecapResponse> | OpenMatchRecapResponse
    >(`/events/${eventId}/open-match/recap`);
    return (
      (data as ApiResponse<OpenMatchRecapResponse>)?.data ??
      (data as OpenMatchRecapResponse)
    );
  },

  updateSquad: async (
    eventId: string,
    squadId: string,
    payload: UpdateSquadPayload,
  ): Promise<OpenMatchSquad> => {
    const { data } = await axiosClient.patch<
      ApiResponse<OpenMatchSquad> | OpenMatchSquad
    >(`/events/${eventId}/open-match/squads/${squadId}`, payload);
    return (
      (data as ApiResponse<OpenMatchSquad>)?.data ?? (data as OpenMatchSquad)
    );
  },

  publishSchedule: async (eventId: string) => {
    const { data } = await axiosClient.post(
      `/events/${eventId}/open-match/matches/publish`,
    );
    return data?.data ?? data;
  },
};
