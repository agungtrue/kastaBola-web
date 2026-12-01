import { axiosClient } from '@/lib/axiosClient';

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
}

export interface OpenMatch {
  id: string;
  hostPlayerId: string;
  venueId: string;
  venue: Venue;
  matchDate: string;
  totalSlots: number;
  filledSlots: number;
  pricePerSlot: number;
  status: 'OPEN' | 'FULL' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface CreateOpenMatchPayload {
  venueId: string;
  matchDate: string;
  totalSlots: number;
  pricePerSlot: number;
}

export const openMatchesApi = {
  getVacantMatches: async (): Promise<OpenMatch[]> => {
    const res = await axiosClient.get('/open-matches/vacant');
    return res.data;
  },

  createMatch: async (payload: CreateOpenMatchPayload): Promise<OpenMatch> => {
    const res = await axiosClient.post('/open-matches', payload);
    return res.data;
  },

  joinMatch: async (matchId: string): Promise<OpenMatch> => {
    const res = await axiosClient.post(`/open-matches/${matchId}/join`);
    return res.data;
  },

  getVenues: async (): Promise<Venue[]> => {
    const res = await axiosClient.get('/venues');
    return res.data;
  },
};