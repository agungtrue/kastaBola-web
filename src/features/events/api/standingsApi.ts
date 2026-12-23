import { axiosClient } from "@/lib/axiosClient";

interface ApiResponse<T> {
  data: T;
  message?: string;
}

export type MatchOperationStatus =
  | "SCHEDULED"
  | "LIVE"
  | "FINISHED"
  | "CANCELLED";

export type MatchSide = "HOME" | "AWAY";

export interface UpdateMatchScorePayload {
  status: MatchOperationStatus;
  homeScore?: number;
  awayScore?: number;
  isWalkover?: boolean;
  walkoverWinner?: MatchSide;
  penaltyWinner?: MatchSide;
}

export interface SeedKnockoutPayload {
  qualifiedTeamIds?: [string, string, string, string];
}

export interface StandingRow {
  id: string;
  rank: number;
  rankDelta: number;
  teamId: string;
  teamName: string;
  teamSlug: string | null;
  teamLogoUrl: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  isQualified: boolean;
  form: ("W" | "D" | "L")[];
  isPlayingLive?: boolean;
  liveMatchPoints: number;
  teamType: string;
}

export interface EventStandingsData {
  eventId: string;
  hasStandings: boolean;
  qualificationSlots: number;
  totalGroupMatches: number;
  completedGroupMatches: number;
  isGroupStageCompleted: boolean;
  isKnockoutSeeded: boolean;
  standings: StandingRow[];
  groupStandings?: {
    groupName: string; // "A", "B", "C", "D"
    standings: StandingRow[];
  }[];
}

export const standingsApi = {
  getStandings: async (eventId: string): Promise<EventStandingsData> => {
    const { data } = await axiosClient.get<ApiResponse<EventStandingsData>>(
      `/events/${eventId}/standings`,
    );
    return data.data;
  },

  updateMatchScore: async (
    eventId: string,
    matchId: string,
    payload: UpdateMatchScorePayload,
  ) => {
    const { data } = await axiosClient.patch(
      `/events/${eventId}/matches/${matchId}/score`,
      payload,
    );
    return data.data;
  },

  seedKnockout: async (eventId: string, payload?: SeedKnockoutPayload) => {
    const { data } = await axiosClient.post(
      `/events/${eventId}/standings/seed-knockout`,
      payload ?? {},
    );
    return data;
  },
};