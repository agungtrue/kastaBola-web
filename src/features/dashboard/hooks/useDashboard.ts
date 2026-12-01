import { useQuery } from '@tanstack/react-query';
import {
  dashboardApi,
  OrganizerItem,
  ActiveSubscription,
} from '../api/dashboardApi';

export type { OrganizerItem, ActiveSubscription };

export function useMyOrganizers() {
  return useQuery<OrganizerItem[]>({
    queryKey: ['my-organizers'],
    queryFn: () => dashboardApi.getMyOrganizers(),
  });
}

export function useMySubscription() {
  return useQuery<ActiveSubscription | null>({
    queryKey: ['my-active-subscription'],
    queryFn: () => dashboardApi.getMyActiveSubscription(),
  });
}

export function useExploreData(search: string, type: 'teams' | 'organizers') {
  return useQuery({
    queryKey: ['explore', type, search],
    queryFn: () =>
      type === 'teams'
        ? dashboardApi.exploreTeams(search)
        : dashboardApi.exploreOrganizers(search),
    enabled: search.length >= 2,
  });
}