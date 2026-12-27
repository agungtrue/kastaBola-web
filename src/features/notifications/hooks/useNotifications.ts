import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/lib/axiosClient";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { toast } from "sonner";

export type PendingActionType =
  | "TEAM_INVITE_PLAYER"
  | "TEAM_JOIN_REQUEST"
  | "EVENT_INVITE_TEAM"
  | "EVENT_REGISTRATION_PENDING";

export interface PendingNotificationItem {
  id: string;
  type: PendingActionType;
  title: string;
  subtitle: string;
  badgeLabel: string;
  avatarUrl: string | null;
  targetHref: string | null;
  meta: Record<string, any>;
  createdAt: string;
}

export interface PendingNotificationsResponse {
  totalCount: number;
  items: PendingNotificationItem[];
}

export const PENDING_NOTIFICATIONS_KEY = ["notifications", "pending-actions"];

export function usePendingNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery<PendingNotificationsResponse>({
    queryKey: PENDING_NOTIFICATIONS_KEY,
    queryFn: async () => {
      const { data } = await axiosClient.get("/notifications/pending-actions");
      return data?.data ?? data ?? { totalCount: 0, items: [] };
    },
    enabled: isAuthenticated,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useRespondNotificationAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      item,
      decision,
    }: {
      item: PendingNotificationItem;
      decision: "ACCEPT" | "REJECT";
    }) => {
      if (item.type === "TEAM_INVITE_PLAYER") {
        const { data } = await axiosClient.patch(
          `/players/me/team-invitations/${item.meta.membershipId}`,
          { action: decision },
        );
        return data?.data ?? data;
      }

      if (item.type === "TEAM_JOIN_REQUEST") {
        const mappedAction = decision === "ACCEPT" ? "APPROVE" : "REJECT";
        const { data } = await axiosClient.patch(
          `/teams/${item.meta.teamId}/join-requests/${item.meta.membershipId}`,
          { action: mappedAction },
        );
        return data?.data ?? data;
      }

      if (item.type === "EVENT_INVITE_TEAM") {
        const { data } = await axiosClient.patch(
          `/events/team-invitations/${item.meta.registrationId}/respond`,
          { action: decision },
        );
        return data?.data ?? data;
      }

      throw new Error("Tipe notifikasi tidak dikenali.");
    },
    onSuccess: (res, { item, decision }) => {
      // Optimistic removal dari daftar lonceng agar langsung hilang seketika
      queryClient.setQueryData<PendingNotificationsResponse>(
        PENDING_NOTIFICATIONS_KEY,
        (old) => {
          if (!old) return { totalCount: 0, items: [] };
          const nextItems = old.items.filter((i) => i.id !== item.id);
          return {
            totalCount: nextItems.length,
            items: nextItems,
          };
        },
      );

      // Invalidasi cache terkait agar roster tim, daftar tim, & peserta event sinkron
      queryClient.invalidateQueries({ queryKey: PENDING_NOTIFICATIONS_KEY });
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ["team-join-requests"] });
      queryClient.invalidateQueries({ queryKey: ["player"] });
      queryClient.invalidateQueries({ queryKey: ["public-event"] });

      toast.success(
        res?.message ||
          (decision === "ACCEPT"
            ? "Permintaan berhasil disetujui!"
            : "Permintaan telah ditolak."),
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal memproses tindakan notifikasi.",
      );
    },
  });
}