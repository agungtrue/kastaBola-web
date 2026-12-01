import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { openMatchesApi, CreateOpenMatchPayload } from '../api/openMatchesApi';

export const OPEN_MATCHES_QUERY_KEY = ['open-matches', 'vacant'];
export const VENUES_QUERY_KEY = ['venues'];

export const useVacantMatches = () => {
  return useQuery({
    queryKey: OPEN_MATCHES_QUERY_KEY,
    queryFn: () => openMatchesApi.getVacantMatches(),
  });
};

export const useVenues = () => {
  return useQuery({
    queryKey: VENUES_QUERY_KEY,
    queryFn: openMatchesApi.getVenues,
  });
};

export const useCreateOpenMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOpenMatchPayload) => openMatchesApi.createMatch(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OPEN_MATCHES_QUERY_KEY });
    },
  });
};

export const useJoinOpenMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (matchId: string) => openMatchesApi.joinMatch(matchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OPEN_MATCHES_QUERY_KEY });
    },
  });
};