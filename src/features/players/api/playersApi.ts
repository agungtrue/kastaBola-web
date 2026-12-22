import { axiosClient } from '@/lib/axiosClient';

export type PlayerPosition = 'GK' | 'DF' | 'MF' | 'FW';
export type DominantFoot = 'LEFT' | 'RIGHT' | 'BOTH';

export interface PlayerSocialMedia {
  instagram?: string | null;
  tiktok?: string | null;
}

export interface PlayerTeamSummary {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
}

export interface PlayerStatsSummary {
  totalMatches: number;
  goals: number;
  assists: number;
  winRate: number | null;
  blocks?: number;
  saves?: number;
  rating?: number;
  cleanSheets?: number;
}

export interface PlayerMatchHistoryItem {
  id: string;
  date: string | null;
  mode: string;
  roundLabel: string;
  eventId?: string | null;
  eventTitle?: string | null;
  eventSlug?: string | null;
  homeTeamName: string;
  homeTeamSlug?: string | null;
  homeTeamLogo?: string | null;
  homeTeamType?: string | null;
  awayTeamName: string;
  awayTeamSlug?: string | null;
  awayTeamLogo?: string | null;
  awayTeamType?: string | null;
  homeScore: number;
  awayScore: number;
  result: 'WIN' | 'DRAW' | 'LOSS' | null;
  goals: number;
  assists: number;
  saves?: number;
  blocks?: number;
}

export interface PlayerProfileDetail {
  id: string;
  customerId?: string | null;
  fullName: string;
  nickname: string;
  position: PlayerPosition;
  dominantFoot?: DominantFoot;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  city?: string | null;
  bio?: string | null;
  socialMedia?: PlayerSocialMedia | null;
  jerseyNumber?: number | null;
  team?: PlayerTeamSummary | null;
  stats?: PlayerStatsSummary;
  matchHistory?: PlayerMatchHistoryItem[];
  isVerified?: boolean;
  activeTeams?: []
}

export interface UpdatePlayerPayload {
  fullName?: string;
  nickname?: string;
  position?: PlayerPosition;
  dominantFoot?: DominantFoot;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  city?: string | null;
  bio?: string | null;
  primaryTeamId?: string | null;
  socialMedia?: PlayerSocialMedia | null;
}

export interface CustomerAccountProfile {
  id: string;
  email: string;
  phone?: string | null;
  fullName: string;
  nickname?: string | null;
  birthDate?: string | null;
  authProvider?: 'LOCAL' | 'GOOGLE';
  googleId?: string | null;
}

export interface UpdateCustomerAccountPayload {
  phone?: string | null;
  birthDate?: string | null;
}

export const playersApi = {
  getByIdentifier: async (
    identifier: string,
  ): Promise<PlayerProfileDetail> => {
    const res = await axiosClient.get(
      `/players/${encodeURIComponent(identifier)}`,
    );
    return res.data?.data ?? res.data;
  },

  updateProfile: async (
    playerId: string,
    payload: UpdatePlayerPayload,
  ): Promise<PlayerProfileDetail> => {
    const res = await axiosClient.patch(`/players/${playerId}`, payload);
    return res.data?.data ?? res.data;
  },

  getMyAccount: async (): Promise<CustomerAccountProfile> => {
    const res = await axiosClient.get('/customers/me');
    return res.data?.data ?? res.data;
  },

  updateMyAccount: async (
    payload: UpdateCustomerAccountPayload,
  ): Promise<CustomerAccountProfile> => {
    const res = await axiosClient.patch('/customers/me', payload);
    return res.data?.data ?? res.data;
  },
};