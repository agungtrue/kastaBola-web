import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/lib/axiosClient";
import { toast } from "sonner";
import { PENDING_NOTIFICATIONS_KEY } from "@/features/notifications/hooks/useNotifications";

export interface TeamMembershipRequestItem {
  id: string;
  playerId: string;
  status: "PENDING_TEAM" | "PENDING_PLAYER";
  jerseyNumber: number | null;
  fullName: string;
  nickname: string | null;
  avatarUrl: string | null;
  position: string;
  dominantFoot: string | null;
  createdAt: string;
}

export const TEAM_JOIN_REQUESTS_KEY = (teamId: string) => [
  "team-join-requests",
  teamId,
];

// 1. Ambil daftar request join & pending invite (untuk Kapten/Owner)
export function useTeamJoinRequests(teamId?: string, enabled = false) {
  return useQuery<TeamMembershipRequestItem[]>({
    queryKey: TEAM_JOIN_REQUESTS_KEY(teamId || ""),
    queryFn: async () => {
      const { data } = await axiosClient.get(`/teams/${teamId}/join-requests`);
      return data?.data ?? data ?? [];
    },
    enabled: Boolean(teamId) && enabled,
  });
}

// 2. Pemain mengajukan request gabung ke tim publik
export function useRequestJoinTeam(teamId: string, teamSlug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jerseyNumber?: number) => {
      const { data } = await axiosClient.post(
        `/teams/${teamId}/join-requests`,
        {
          jerseyNumber,
        },
      );
      return data?.data ?? data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      if (teamSlug) {
        queryClient.invalidateQueries({ queryKey: ["team", teamSlug] });
      }
      queryClient.invalidateQueries({ queryKey: PENDING_NOTIFICATIONS_KEY });
      toast.success(
        res?.message || "Permintaan bergabung dikirim ke kapten tim!",
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          "Gagal mengajukan permintaan bergabung.",
      );
    },
  });
}

// 3. Kapten/Owner ACC atau Tolak request join pemain
export function useRespondJoinRequest(teamId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      membershipId,
      action,
    }: {
      membershipId: string;
      action: "APPROVE" | "REJECT";
    }) => {
      const { data } = await axiosClient.patch(
        `/teams/${teamId}/join-requests/${membershipId}`,
        { action },
      );
      return data?.data ?? data;
    },
    onSuccess: (res, { action }) => {
      queryClient.invalidateQueries({
        queryKey: TEAM_JOIN_REQUESTS_KEY(teamId),
      });
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      queryClient.invalidateQueries({ queryKey: PENDING_NOTIFICATIONS_KEY });
      toast.success(
        res?.message ||
          (action === "APPROVE"
            ? "Undangan resmi dikirimkan!, beritahu sang pemain jika diperlukan agar menerima undangan bergabung."
            : "Permintaan pemain ditolak."),
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal memproses permintaan pemain.",
      );
    },
  });
}

// 4. Kapten/Owner buka/tutup rekrutmen skuad (openRecruitment)
export function useToggleTeamRecruitment(teamId: string, teamSlug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (openRecruitment: boolean) => {
      const { data } = await axiosClient.patch(`/teams/${teamId}/settings`, {
        openRecruitment,
      });
      return data?.data ?? data;
    },
    onSuccess: (_, openRecruitment) => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      if (teamSlug) {
        queryClient.invalidateQueries({ queryKey: ["team", teamSlug] });
      }
      toast.success(
        openRecruitment
          ? "REKRUTMEN TIM DIBUKA — Pemain publik kini bisa mengajukan gabung."
          : "REKRUTMEN TIM DITUTUP.",
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal mengubah status rekrutmen tim.",
      );
    },
  });
}

export function useUpdateTeamMember(teamId: string, teamSlug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      membershipId,
      jerseyNumber,
      isActive,
      role,
    }: {
      membershipId: string;
      jerseyNumber?: number | null;
      isActive?: boolean;
      role?: "PLAYER" | "CAPTAIN";
    }) => {
      const { data } = await axiosClient.patch(
        `/teams/${teamId}/players/${membershipId}`,
        { jerseyNumber, isActive, role },
      );
      return data?.data ?? data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      if (teamSlug) {
        queryClient.invalidateQueries({ queryKey: ["team", teamSlug] });
      }
      queryClient.invalidateQueries({ queryKey: ["teams"] });

      if (variables.isActive !== undefined) {
        toast.success(
          variables.isActive
            ? "Status pemain diaktifkan kembali!"
            : "Pemain dinonaktifkan dari skuad aktif.",
        );
      } else {
        toast.success("Data pemain skuad berhasil diperbarui!");
      }
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || "Gagal memperbarui data anggota skuad.";
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    },
  });
}
