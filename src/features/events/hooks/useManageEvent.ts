import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  manageEventApi,
  ManualAddParticipantPayload,
  SaveSchedulePayload,
  AddCustomTeamRosterPayload,
  GenerateSchedulePayload,
} from "../api/manageEventApi";

export const manageEventKeys = {
  detail: (slug: string) => ["manage-event", slug] as const,
  registrations: (eventId: string) =>
    ["manage-event", eventId, "registrations"] as const,
  schedule: (eventId: string) => ["manage-event", eventId, "schedule"] as const,
  teamSearch: (query: string) => ["teams-search", query] as const,
  eoTeamSearch: (query: string, eventId?: string) =>
    ["eo-teams-search", query, eventId ?? "all"] as const,
  playerRosterSearch: (query: string) =>
    ["players-roster-search", query] as const,
  teamRoster: (teamId: string) => ["team-roster", teamId] as const,
};

export function useManageEventDetail(slug: string) {
  return useQuery({
    queryKey: manageEventKeys.detail(slug),
    queryFn: () => manageEventApi.getManageEventDetail(slug),
    enabled: Boolean(slug),
  });
}

export function useEventRegistrations(eventId?: string) {
  return useQuery({
    queryKey: manageEventKeys.registrations(eventId ?? ""),
    queryFn: () => manageEventApi.getEventRegistrations(eventId!),
    enabled: Boolean(eventId),
  });
}

export function useEventSchedule(eventId?: string) {
  return useQuery({
    queryKey: manageEventKeys.schedule(eventId ?? ""),
    queryFn: () => manageEventApi.getEventSchedule(eventId!),
    enabled: Boolean(eventId),
  });
}

export function useManageEventMutations(slug: string, eventId?: string) {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: manageEventKeys.detail(slug) });
    if (eventId) {
      queryClient.invalidateQueries({
        queryKey: manageEventKeys.registrations(eventId),
      });
      queryClient.invalidateQueries({
        queryKey: manageEventKeys.schedule(eventId),
      });
    }
    queryClient.invalidateQueries({ queryKey: ["event-detail", slug] });
    queryClient.invalidateQueries({ queryKey: ["eo-teams-search"] });
  };

  const approveMutation = useMutation({
    mutationFn: (registrationId: string) =>
      manageEventApi.approveRegistration(eventId!, registrationId),
    onSuccess: () => {
      toast.success("TIM BERHASIL DI-APPROVE!");
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MELAKUKAN APPROVE TIM",
      );
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (registrationId: string) =>
      manageEventApi.rejectRegistration(eventId!, registrationId),
    onSuccess: () => {
      toast.info("PENDAFTARAN DITOLAK");
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MENOLAK PENDAFTARAN",
      );
    },
  });

  const manualAddMutation = useMutation({
    mutationFn: (payload: ManualAddParticipantPayload) =>
      manageEventApi.addManualParticipant(eventId!, payload),
    onSuccess: () => {
      toast.success("TIM BERHASIL DITAMBAHKAN!");
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MENAMBAHKAN TIM MANUAL",
      );
    },
  });

  const removeConfirmedMutation = useMutation({
    mutationFn: (registrationId: string) =>
      manageEventApi.removeConfirmedParticipant(eventId!, registrationId),
    onSuccess: (_data, _vars) => {
      toast.info("Tim berhasil dihapus dari daftar terkonfirmasi.");
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "GAGAL MENGHAPUS TIM");
    },
  });

  const toggleLockMutation = useMutation({
    mutationFn: (nextLockState: boolean) =>
      manageEventApi.toggleRegistrationLock(eventId!, nextLockState),
    onSuccess: (_data, nextLockState) => {
      toast.info(
        nextLockState
          ? "Pendaftaran Dikunci (Locked)."
          : "Pendaftaran Dibuka Kembali.",
      );
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MENGUBAH STATUS KUNCI",
      );
    },
  });

  const cancelEventMutation = useMutation({
    mutationFn: () => manageEventApi.cancelEvent(eventId!),
    onSuccess: (updatedEvent) => {
      queryClient.setQueryData(["manage-event", eventId], updatedEvent);
      queryClient.invalidateQueries({ queryKey: ["manage-event"] });
      toast.success("Event berhasil dibatalkan.");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal membatalkan event.",
      );
    },
  });

  const saveDraftMutation = useMutation({
    mutationFn: (payload: SaveSchedulePayload) =>
      manageEventApi.saveScheduleDraft(eventId!, payload),
    onSuccess: () => {
      toast.info("DRAFT JADWAL DISIMPAN", {
        description: "Jadwal belum dipublikasikan ke peserta publik.",
      });
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MENYIMPAN DRAFT JADWAL",
      );
    },
  });

  return {
    approveMutation,
    rejectMutation,
    manualAddMutation,
    removeConfirmedMutation,
    toggleLockMutation,
    cancelEventMutation,
    saveDraftMutation,
  };
}

export function useScheduleMutations(slug: string, eventId?: string) {
  const queryClient = useQueryClient();

  const invalidateScheduleCaches = () => {
    queryClient.invalidateQueries({ queryKey: manageEventKeys.detail(slug) });
    if (eventId) {
      queryClient.invalidateQueries({
        queryKey: manageEventKeys.schedule(eventId),
      });
    }
    queryClient.invalidateQueries({ queryKey: ["event-detail", slug] });
  };

  const generateScheduleMutation = useMutation({
    mutationFn: (payload: GenerateSchedulePayload) =>
      manageEventApi.generateScheduleDraft(eventId!, payload),
    onSuccess: (res, variables) => {
      if (eventId) {
        queryClient.setQueryData(manageEventKeys.schedule(eventId), res);
      }
      invalidateScheduleCaches();

      const { timeSummary, matches } = res;
      if (timeSummary?.isOvertime) {
        toast.warning("DRAFT JADWAL DIBUAT (PERINGATAN OVERTIME)", {
          description: `Total ${timeSummary.totalUsedMinutes} menit melebihi sewa ${timeSummary.rentalDurationMinutes} menit. Gunakan Auto-Fit (${timeSummary.recommendedMatchDuration} mnt/game).`,
        });
      } else {
        toast.success(
          variables.autoFitDuration
            ? `AUTO-FIT BERHASIL (${timeSummary.matchDurationMinutes} MNT/GAME)!`
            : "DRAFT JADWAL BERHASIL DISIMPAN!",
          {
            description: `${matches.length} pertandingan • Estimasi selesai ${timeSummary.estimatedEndTime} WIB (Sisa ${timeSummary.remainingMinutes} menit).`,
          },
        );
      }
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MELAKUKAN GENERATE JADWAL",
      );
    },
  });

  const publishScheduleMutation = useMutation({
    mutationFn: () => manageEventApi.publishSchedule(eventId!),
    onSuccess: (res) => {
      if (eventId) {
        queryClient.setQueryData(manageEventKeys.schedule(eventId), res);
      }
      invalidateScheduleCaches();
      toast.success("JADWAL & BAGAN RESMI DIPUBLIKASIKAN!", {
        description:
          "Peserta kini dapat melihat jadwal pertandingan di halaman publik.",
      });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MEMPUBLIKASIKAN JADWAL",
      );
    },
  });

  return {
    generateScheduleMutation,
    publishScheduleMutation,
  };
}

export function useSearchTeamsForEo(
  query: string,
  eventId?: string,
  enabled = true,
) {
  return useQuery({
    queryKey: manageEventKeys.eoTeamSearch(query.trim(), eventId),
    queryFn: () => manageEventApi.searchTeamsForEo(query.trim(), eventId, 10),
    enabled: enabled && query.trim().length >= 2,
    staleTime: 15_000,
  });
}

export function useSearchPlayersForRoster(query: string, enabled = true) {
  return useQuery({
    queryKey: manageEventKeys.playerRosterSearch(query.trim()),
    queryFn: () => manageEventApi.searchPlayersForRoster(query.trim()),
    enabled: enabled && query.trim().length >= 2,
    staleTime: 15_000,
  });
}

export function useTeamRoster(teamId?: string | null) {
  return useQuery({
    queryKey: manageEventKeys.teamRoster(teamId ?? ""),
    queryFn: () => manageEventApi.getTeamRoster(teamId!),
    enabled: Boolean(teamId),
  });
}

export function useCustomTeamRosterMutations(teamId?: string | null) {
  const queryClient = useQueryClient();

  const addPlayerMutation = useMutation({
    mutationFn: (payload: AddCustomTeamRosterPayload) =>
      manageEventApi.addPlayerToCustomTeam(teamId!, payload),
    onSuccess: (updatedRoster) => {
      if (teamId) {
        queryClient.setQueryData(
          manageEventKeys.teamRoster(teamId),
          updatedRoster,
        );
      }
      toast.success("PEMAIN DITAMBAHKAN KE ROSTER!");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MENAMBAHKAN PEMAIN KE ROSTER",
      );
    },
  });

  const removePlayerMutation = useMutation({
    mutationFn: (playerId: string) =>
      manageEventApi.removePlayerFromCustomTeam(teamId!, playerId),
    onSuccess: (updatedRoster) => {
      if (teamId) {
        queryClient.setQueryData(
          manageEventKeys.teamRoster(teamId),
          updatedRoster,
        );
      }
      toast.info("Pemain dihapus dari roster.");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL MENGHAPUS PEMAIN DARI ROSTER",
      );
    },
  });

  return {
    addPlayerMutation,
    removePlayerMutation,
  };
}