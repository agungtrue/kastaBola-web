import { axiosClient } from '@/lib/axiosClient';

export interface OrganizerItem {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isActive: boolean;
  isVerified?: boolean;
}

export interface ActiveSubscription {
  id: string;
  status: 'ACTIVE' | 'EXPIRED';
  endDate: string;
  plan: {
    name: string;
    code: string;
    type: 'PAY_PER_EVENT' | 'MONTHLY_SUBS' | 'YEARLY_SUBS';
  };
}

export interface ExploreTeamItem {
  id: string;
  name: string;
  publicSlug: string;
  logoUrl?: string;
  homeground?: string;
}

export interface ExploreOrganizerItem {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isVerified?: boolean;
}

export const dashboardApi = {
  getMyOrganizers: async (): Promise<OrganizerItem[]> => {
    const res = await axiosClient.get('/organizers/my-organizers');
    return res.data?.data;
  },

  getMyActiveSubscription: async (): Promise<ActiveSubscription | null> => {
    const res = await axiosClient.get('/subscriptions/my-active');
    return res.data?.data;
  },
 
};