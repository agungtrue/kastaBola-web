import { axiosClient } from '@/lib/axiosClient';

export type SparingCreationMode = "OPEN_SPARING" | "INSTANT_KICKOFF";

export interface CreateSparingPayload {
  mode: SparingCreationMode;
  homeTeamId: string;
  awayTeamId?: string;
  customAwayTeamName?: string;
  awayCaptainName?: string;
  awayContactPhone?: string;
  title?: string;
  sportType?: "FUTSAL" | "MINI_SOCCER" | "FOOTBALL";
  gameFormat: string;
  venueName: string;
  pitchName?: string;
  address?: string;
  eventDate: string;
  durationMinutes: number;
  pricePerTeam?: number;
  bannerUrl?: string;
  includeReferee?: boolean;
  includePhotographer?: boolean;
  includeWater?: boolean;
  includeBibs?: boolean;
}

export interface UpdateBasicScorePayload {
  homeScore: number;
  awayScore: number;
  finalize?: boolean;
}

export const sparingApi = {
  createSparing: async (payload: CreateSparingPayload) => {
    const { data } = await axiosClient.post("/events/sparing", payload);
    return data?.data ?? data;
  },
  getMySparing: async () => {
    const { data } = await axiosClient.get("/events/my-sparing");
    return data?.data ?? data ?? [];
  },
  unlockPremium: async (eventId: string) => {
    const { data } = await axiosClient.post(`/events/${eventId}/unlock-premium`);
    return data?.data ?? data;
  },
  updateBasicScore: async (matchId: string, payload: UpdateBasicScorePayload) => {
  const { data } = await axiosClient.patch(
    `/matches/${matchId}/basic-score`,
    payload,
  );
  return data?.data ?? data;
},
};