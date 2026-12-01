import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { playersApi, UpdateCustomerAccountPayload, UpdatePlayerPayload } from '../api/playersApi';

export const PLAYER_PROFILE_KEY = (identifier: string) => [
  'player',
  'profile',
  identifier,
];

export const MY_CUSTOMER_ACCOUNT_KEY = ['customers', 'me'];

export const usePlayerProfile = (identifier: string) => {
  return useQuery({
    queryKey: PLAYER_PROFILE_KEY(identifier),
    queryFn: () => playersApi.getByIdentifier(identifier),
    enabled: Boolean(identifier),
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 404) return false;
      return failureCount < 1;
    },
  });
};

export const useUpdatePlayerProfile = (identifier: string, playerId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePlayerPayload) => {
      if (!playerId) {
        throw new Error('ID Pemain tidak ditemukan.');
      }
      return playersApi.updateProfile(playerId, payload);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: PLAYER_PROFILE_KEY(identifier) });
      if (updated?.nickname) {
        queryClient.invalidateQueries({
          queryKey: PLAYER_PROFILE_KEY(updated.nickname),
        });
      }
    },
  });
};

export const useMyCustomerAccount = (enabled: boolean) => {
  return useQuery({
    queryKey: MY_CUSTOMER_ACCOUNT_KEY,
    queryFn: () => playersApi.getMyAccount(),
    enabled,
  });
};

export const useUpdateMyCustomerAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCustomerAccountPayload) =>
      playersApi.updateMyAccount(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_CUSTOMER_ACCOUNT_KEY });
    },
  });
};