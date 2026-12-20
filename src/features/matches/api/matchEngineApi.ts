import { axiosClient } from "@/lib/axiosClient";

interface ApiResponse<T> {
  data: T;
  message?: string;
}

export type TeamSide = "HOME" | "AWAY";
export type PlayerPosition = "GK" | "DF" | "MF" | "FW";
export type MatchEventType = "GOAL" | "OWN_GOAL" | "CARD" | "SAVE" | "BLOCK";
export type CardType = "YELLOW" | "RED";
export type MatchPeriod = "NOT_STARTED" | "1H" | "HT" | "2H" | "FT";
export type MatchPeriodAction =
  | "START_1H"
  | "HALF_TIME"
  | "START_2H"
  | "FULL_TIME";

export interface LineupPlayerItem {
  id?: string;
  teamId: string;
  playerId: string;
  playerName: string;
  avatarUrl: string | null;
  jerseyNumber: number | null;
  position: PlayerPosition;
  isCaptain: boolean;
}

export interface MatchEventLogItem {
  id: string;
  teamSide: TeamSide;
  minute: number;
  type: MatchEventType;
  cardType: CardType | null;
  scorerPlayerId: string | null;
  scorerName: string | null;
  assistPlayerId: string | null;
  assistName: string | null;
  targetPlayerId: string | null;
  targetName: string | null;
  createdAt: string;
}

export interface MatchEngineState {
  match: {
    id: string;
    eventId: string;
    matchNumber: number;
    round: string;
    status: string;
    isVerifiedStats: boolean;
    currentPeriod: MatchPeriod;
    periodStartedAt: string | null;
    elapsedSecondsBeforePause: number;
    homeTeamId: string | null;
    homeTeamName: string;
    homeTeamLogo: string | null;
    homeScore: number;
    awayTeamId: string | null;
    awayTeamName: string;
    awayTeamLogo: string | null;
    awayScore: number;
  };
  hasSavedLineup: boolean;
  homeLineup: LineupPlayerItem[];
  awayLineup: LineupPlayerItem[];
  rosterCandidates: {
    home: LineupPlayerItem[];
    away: LineupPlayerItem[];
  };
  events: MatchEventLogItem[];
}

export interface SaveLineupsPayload {
  lineups: {
    teamId: string;
    playerId: string;
    jerseyNumber?: number | null;
    position: PlayerPosition;
    isCaptain?: boolean;
  }[];
}

export interface RecordMatchEventPayload {
  teamSide: TeamSide;
  minute: number;
  type: MatchEventType;
  cardType?: CardType;
  playerId?: string;
  assistPlayerId?: string;
}

export interface LeaderboardItem {
  rank: number;
  playerId: string;
  playerName: string;
  playerSlug: string | null;
  avatarUrl: string | null;
  teamId: string;
  teamName: string;
  teamSlug: string | null;
  appearances: number;
  count: number;
  secondaryCount?: number;
}

export interface MvpLeaderboardItem extends LeaderboardItem {
  mvpPoints: number;
  goals: number;
  assists: number;
  saves: number;
  blocks: number;
  wins: number;
  cleanSheets: number;
}

export interface EventStatisticsData {
  eventId: string;
  verifiedMatchesCount: number;
  mvpLeaderboard: MvpLeaderboardItem[];
  topScorers: LeaderboardItem[];
  topAssists: LeaderboardItem[];
  topGoalkeepers: LeaderboardItem[];
  topDefenders: LeaderboardItem[];
  discipline: LeaderboardItem[];
}

export interface PublicMatchEventItem {
  id: string;
  teamSide: TeamSide;
  minute: number;
  type: MatchEventType;
  cardType: CardType | null;
  scorerPlayerId: string | null;
  scorerName: string | null;
  scorerSlug: string | null;
  assistPlayerId: string | null;
  assistName: string | null;
  assistSlug: string | null;
  targetPlayerId: string | null;
  targetName: string | null;
  targetSlug: string | null;
}

export interface PublicLineupItem extends LineupPlayerItem {
  playerSlug: string | null;
}

export interface PublicMatchDetail {
  match: {
    id: string;
    eventId: string;
    matchNumber: number;
    round: string;
    time?: string | null;
    pitch?: string | null;
    status: string;
    isVerifiedStats: boolean;
    currentPeriod: MatchPeriod;
    homeTeamId: string | null;
    homeTeamName: string;
    homeTeamSlug: string | null;
    homeTeamLogo: string | null;
    homeTeamType: string | null;
    homeScore: number | null;
    awayTeamId: string | null;
    awayTeamName: string;
    awayTeamSlug: string | null;
    awayTeamLogo: string | null;
    awayTeamType: string | null;
    awayScore: number | null;
  };
  homeLineup: PublicLineupItem[];
  awayLineup: PublicLineupItem[];
  events: PublicMatchEventItem[];
}

export const matchEngineApi = {
  getEventStatistics: async (eventId: string): Promise<EventStatisticsData> => {
    const res = await axiosClient.get<ApiResponse<EventStatisticsData>>(
      `/events/${eventId}/statistics`,
    );
    return res.data.data;
  },

  getMatchEngineState: async (
    eventId: string,
    matchId: string,
  ): Promise<MatchEngineState> => {
    const res = await axiosClient.get<ApiResponse<MatchEngineState>>(
      `/events/${eventId}/matches/${matchId}/engine`,
    );
    return res.data.data;
  },

  getPublicMatchDetail: async (
    eventId: string,
    matchId: string,
  ): Promise<PublicMatchDetail> => {
    const res = await axiosClient.get<ApiResponse<PublicMatchDetail>>(
      `/events/${eventId}/matches/${matchId}`,
    );
    return res.data.data;
  },

  saveMatchLineups: async (
    eventId: string,
    matchId: string,
    payload: SaveLineupsPayload,
  ): Promise<MatchEngineState> => {
    const res = await axiosClient.put<ApiResponse<MatchEngineState>>(
      `/events/${eventId}/matches/${matchId}/lineups`,
      payload,
    );
    return res.data.data;
  },

  updateMatchPeriod: async (
    eventId: string,
    matchId: string,
    action: MatchPeriodAction,
  ): Promise<MatchEngineState> => {
    const res = await axiosClient.patch<ApiResponse<MatchEngineState>>(
      `/events/${eventId}/matches/${matchId}/period`,
      { action },
    );
    return res.data.data;
  },

  recordMatchEvent: async (
    eventId: string,
    matchId: string,
    payload: RecordMatchEventPayload,
  ): Promise<MatchEngineState> => {
    const res = await axiosClient.post<ApiResponse<MatchEngineState>>(
      `/events/${eventId}/matches/${matchId}/events`,
      payload,
    );
    return res.data.data;
  },

  undoLastMatchEvent: async (
    eventId: string,
    matchId: string,
  ): Promise<MatchEngineState> => {
    const res = await axiosClient.delete<ApiResponse<MatchEngineState>>(
      `/events/${eventId}/matches/${matchId}/events/last`,
    );
    return res.data.data;
  },

  deleteMatchEvent: async (
    eventId: string,
    matchId: string,
    eventLogId: string,
  ): Promise<MatchEngineState> => {
    const res = await axiosClient.delete<ApiResponse<MatchEngineState>>(
      `/events/${eventId}/matches/${matchId}/events/${eventLogId}`,
    );
    return res.data.data;
  },
};