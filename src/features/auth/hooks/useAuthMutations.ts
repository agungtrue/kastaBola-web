import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import {
  normalizeEntitlement,
  resolveEntitlementFromProfile,
} from "../utils/entitlement";
import { useAuthStore } from "../stores/useAuthStore";
import { AuthResponse } from "../types/auth.types";
import { LoginInput, RegisterCustomerInput } from "../schemas/auth.schema";

export const AUTH_QUERY_KEYS = {
  all: ["auth"] as const,
  profile: () => ["auth", "profile"] as const,
};

function useCommitAuthSession() {
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const syncSession = useAuthStore((state) => state.syncSession);

  return async (response: AuthResponse) => {
    const safeEntitlement = response.entitlement
      ? normalizeEntitlement(response.entitlement)
      : undefined;

    setAuth(response.accessToken, response.user, safeEntitlement);
    await syncSession();
    await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.profile() });
  };
}

export const useLoginMutation = () => {
  const commitSession = useCommitAuthSession();

  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: (payload: LoginInput) => authApi.loginCustomer(payload),
    onSuccess: commitSession,
  });
};

export const useRegisterMutation = () => {
  const commitSession = useCommitAuthSession();

  return useMutation({
    mutationKey: ["auth", "register"],
    mutationFn: (payload: RegisterCustomerInput) =>
      authApi.registerCustomer(payload),
    onSuccess: commitSession,
  });
};

export const useGoogleAuthMutation = () => {
  const commitSession = useCommitAuthSession();

  return useMutation({
    mutationKey: ["auth", "google"],
    mutationFn: (idToken: string) => authApi.loginWithGoogle(idToken),
    onSuccess: commitSession,
  });
};

export const useLogout = () => {
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const queryClient = useQueryClient();

  return () => {
    clearAuth();
    queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.all });
    queryClient.clear();
  };
};

export const useUserProfileQuery = () => {
  const token = useAuthStore((state) => state.token);
  const setUser = useAuthStore((state) => state.setUser);
  const updateEntitlement = useAuthStore((state) => state.updateEntitlement);

  return useQuery({
    queryKey: AUTH_QUERY_KEYS.profile(),
    queryFn: async () => {
      const profile = await authApi.getProfile();
      setUser(profile);
      updateEntitlement(resolveEntitlementFromProfile(profile));
      return profile;
    },
    enabled: Boolean(token),
    staleTime: 1000 * 60 * 15,
  });
};