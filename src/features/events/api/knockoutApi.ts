import { axiosClient } from "@/lib/axiosClient";

interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface KnockoutMatchNode {
  id: string;
  matchNumber: number;
  round: string;
  stageLabel: string;
  time: string | null;
  pitch: string | null;
  status: string;
  isVerifiedStats: boolean;
  homeTeamId: string | null;
  homeTeamName: string;
  homeTeamLogo: string | null;
  homeSeedRank: number | null;
  homeScore: number | null;
  awayTeamId: string | null;
  awayTeamName: string;
  awayTeamLogo: string | null;
  awaySeedRank: number | null;
  awayScore: number | null;
  winnerTeamId: string | null;
}

export interface KnockoutChampion {
  teamId: string;
  teamName: string;
  teamLogo: string | null;
  finalScore: string;
}

export interface EventKnockoutBracketData {
  eventId: string;
  eventName: string;
  hasKnockoutStage: boolean;
  hasGroupStage: boolean;
  isKnockoutReady: boolean;
  hasLiveKnockoutMatch: boolean;
  semifinals: KnockoutMatchNode[];
  thirdPlace: KnockoutMatchNode | null;
  grandFinal: KnockoutMatchNode | null;
  champion: KnockoutChampion | null;
}

export const knockoutApi = {
  getKnockoutBracket: async (
    eventId: string,
  ): Promise<EventKnockoutBracketData> => {
    const res = await axiosClient.get<ApiResponse<EventKnockoutBracketData>>(
      `/events/${eventId}/knockout-bracket`,
    );
    return res.data.data;
  },
};