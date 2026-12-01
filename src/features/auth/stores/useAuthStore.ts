"use client";

import { PlayerProfileDetail } from "@/features/players/api/playersApi";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type PendingActionType =
  | "REGISTER_TEAM"
  | "CREATE_TEAM"
  | "CREATE_EO_EVENT"
  | "BOOK_SLOT"
  | null;

export interface PendingAction {
  type: PendingActionType;
  redirectTo: string;
  payload?: Record<string, unknown>;
}

export interface AuthEntitlement {
  hasActiveSubscription: boolean;
  planType: string | null;
  expiresAt: string | null;
  remainingPremiumQuota: number;
}

export interface AuthUser {
  id: string;
  email: string;
  phone?: string | null;
  fullName?: string;
  nickname?: string | null;
  avatarUrl?: string | null;
  role: string;
  accountType?: string;
  teamId?: string | null;
  mmr?: number;
  needsPhone?: boolean;
  player?: PlayerProfileDetail;
}

export interface AccessNoticeState {
  statusCode: 403 | 404;
  errorCode?: string | null;
  message?: string | null;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  entitlement: AuthEntitlement;
  isAuthenticated: boolean;
  isHydrating: boolean;
  pendingAction: PendingAction | null;
  accessNotice: AccessNoticeState | null;

  setAuth: (
    token: string,
    user: Partial<AuthUser> & { sub?: string },
    entitlement?: Partial<AuthEntitlement>,
  ) => void;
  setUser: (user: Partial<AuthUser> & { sub?: string }) => void;
  updateEntitlement: (partial: Partial<AuthEntitlement>) => void;
  setPendingAction: (action: PendingAction | null) => void;
  consumePendingAction: () => PendingAction | null;
  setAccessNotice: (notice: AccessNoticeState | null) => void;
  clearAccessNotice: () => void;
  syncSession: () => Promise<void>;
  clearAuth: () => void;
}

const DEFAULT_ENTITLEMENT: AuthEntitlement = {
  hasActiveSubscription: false,
  planType: null,
  expiresAt: null,
  remainingPremiumQuota: 0,
};

function normalizeUser(
  raw: Partial<AuthUser> & { sub?: string },
  prev?: AuthUser | null,
): AuthUser {
  return {
    id: raw.id ?? raw.sub ?? prev?.id ?? "",
    email: raw.email ?? prev?.email ?? "",
    phone: raw.phone !== undefined ? raw.phone : (prev?.phone ?? null),
    fullName: raw.fullName ?? prev?.fullName,
    nickname:
      raw.nickname !== undefined ? raw.nickname : (prev?.nickname ?? null),
    avatarUrl:
      raw.avatarUrl !== undefined ? raw.avatarUrl : (prev?.avatarUrl ?? null),
    role: raw.role ?? prev?.role ?? "PLAYER",
    accountType: raw.accountType ?? prev?.accountType,
    teamId: raw.teamId !== undefined ? raw.teamId : (prev?.teamId ?? null),
    mmr: raw.mmr ?? prev?.mmr,
    needsPhone: raw.needsPhone ?? prev?.needsPhone,
    player: raw.player ?? prev?.player,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      entitlement: DEFAULT_ENTITLEMENT,
      isAuthenticated: false,
      isHydrating: false,
      pendingAction: null,
      accessNotice: null,

      setAuth: (token, user, entitlement) => {
        set({
          token,
          user: normalizeUser(user, get().user),
          entitlement: {
            ...get().entitlement,
            ...entitlement,
          },
          isAuthenticated: Boolean(token),
          accessNotice: null,
        });
      },

      setUser: (user) => {
        set((state) => ({
          user: normalizeUser(user, state.user),
        }));
      },

      updateEntitlement: (partial) => {
        set((state) => ({
          entitlement: {
            ...state.entitlement,
            ...partial,
          },
        }));
      },

      setPendingAction: (pendingAction) => {
        set({ pendingAction });
      },

      consumePendingAction: () => {
        const action = get().pendingAction;
        set({ pendingAction: null });
        return action;
      },

      setAccessNotice: (accessNotice) => {
        set({ accessNotice });
      },

      clearAccessNotice: () => {
        set({ accessNotice: null });
      },

      syncSession: async () => {
        const currentToken = get().token;
        if (!currentToken) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        const { axiosClient } = await import("@/lib/axiosClient");

        set({ isHydrating: true });
        try {
          const res = await axiosClient.get("/auth/me");
          const raw = res.data?.data ?? res.data;

          if (raw) {
            set({
              user: normalizeUser(raw, get().user),
              entitlement: raw.entitlement
                ? {
                    hasActiveSubscription: Boolean(
                      raw.entitlement.hasActiveSubscription,
                    ),
                    planType: raw.entitlement.planType ?? null,
                    expiresAt: raw.entitlement.expiresAt ?? null,
                    remainingPremiumQuota: Number(
                      raw.entitlement.remainingPremiumQuota ?? 0,
                    ),
                  }
                : get().entitlement,
              isAuthenticated: true,
            });
          }
        } catch {
          get().clearAuth();
        } finally {
          set({ isHydrating: false });
        }
      },

      clearAuth: () => {
        set({
          token: null,
          user: null,
          entitlement: DEFAULT_ENTITLEMENT,
          isAuthenticated: false,
          pendingAction: null,
          accessNotice: null,
        });
      },
    }),
    {
      name: "kastabola-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        entitlement: state.entitlement,
        isAuthenticated: state.isAuthenticated,
        pendingAction: state.pendingAction,
      }),
    },
  ),
);

export const selectAuthCapabilities = (state: AuthState) => {
  const role = state.user?.role ?? null;
  const accountType = state.user?.accountType ?? null;
  const hasQuota = state.entitlement.remainingPremiumQuota > 0;
  const canCreatePremiumEvent =
    state.isAuthenticated &&
    state.entitlement.hasActiveSubscription &&
    hasQuota;

  return {
    isHydrating: state.isHydrating,
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    role,
    accountType,
    hasTeam: Boolean(state.user?.teamId),
    isOrganizer:
      role === "ORGANIZER" || role === "EO" || accountType === "STAFF",
    isStaff: accountType === "STAFF",
    entitlement: state.entitlement,
    canCreatePremiumEvent,
    remainingPremiumQuota: state.entitlement.remainingPremiumQuota,
  };
};