import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  playersApi,
  UpdateCustomerAccountPayload,
  UpdatePlayerPayload,
} from "../api/playersApi";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";

export const PLAYER_PROFILE_KEY = (identifier: string) => [
  "player",
  "profile",
  identifier,
];

export const MY_CUSTOMER_ACCOUNT_KEY = ["customers", "me"];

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

export const useUpdatePlayerProfile = (
  identifier: string,
  playerId?: string,
) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { user, setUser } = useAuthStore();

  return useMutation({
    mutationFn: (payload: UpdatePlayerPayload) => {
      if (!playerId) {
        throw new Error("ID Pemain tidak ditemukan.");
      }
      return playersApi.updateProfile(playerId, payload);
    },
    onSuccess: (updated) => {
      const nextNickname = updated?.nickname?.trim();
      const isIdentifierChanged = Boolean(
        nextNickname &&
        identifier &&
        nextNickname.toLowerCase() !== identifier.toLowerCase(),
      );

      // 1. Sinkronkan Auth Store agar Header/Navbar langsung memakai nickname baru
      if (user && nextNickname) {
        setUser({
          ...user,
          fullName: updated.fullName ?? user.fullName,
          nickname: nextNickname,
          player: user.player
            ? {
                ...user.player,
                nickname: nextNickname,
                fullName: updated.fullName ?? user.player.fullName,
              }
            : user.player,
        });
      }

      if (isIdentifierChanged && nextNickname) {
        // 2. Salin data profil lama + hasil update ke key nickname baru agar tidak loading/404
        const previousProfile = queryClient.getQueryData<any>(
          PLAYER_PROFILE_KEY(identifier),
        );
        if (previousProfile) {
          queryClient.setQueryData(PLAYER_PROFILE_KEY(nextNickname), {
            ...previousProfile,
            ...updated,
          });
        }

        // 3. Pindah URL DULU (jangan panggil removeQueries/invalidateQueries pada identifier lama)
        router.replace(`/p/${encodeURIComponent(nextNickname)}`);

        // 4. Refresh data terbaru untuk key BARU saja
        queryClient.invalidateQueries({
          queryKey: PLAYER_PROFILE_KEY(nextNickname),
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: PLAYER_PROFILE_KEY(identifier),
        });
      }

      queryClient.invalidateQueries({ queryKey: MY_CUSTOMER_ACCOUNT_KEY });
      queryClient.invalidateQueries({ queryKey: ["team"] });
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
