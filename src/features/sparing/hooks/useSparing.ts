import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { sparingApi, CreateSparingPayload } from "../api/sparingApi";
import { manageEventKeys } from "@/features/events/hooks/useManageEvent";

export function useMySparingEvents(enabled = true) {
  return useQuery({
    queryKey: ["my-sparing-events"],
    queryFn: sparingApi.getMySparing,
    enabled,
  });
}

export function useCreateSparingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSparingPayload) =>
      sparingApi.createSparing(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-sparing-events"] });
      queryClient.invalidateQueries({ queryKey: ["public-events"] });
      toast.success("LAGA SPARING BERHASIL DIBUAT!");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal membuat jadwal sparing.",
      );
    },
  });
}

export function useUnlockEventPremiumMutation(slug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => sparingApi.unlockPremium(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-sparing-events"] });
      if (slug) {
        queryClient.invalidateQueries({ queryKey: ["event-detail", slug] });
        queryClient.invalidateQueries({ queryKey: ["manage-event", slug] });
      }
      toast.success("VERIFIED STATS & FIELD CONTROLLER AKTIF!");
    },
  });
}

export function useUpdateBasicScoreMutation(slug?: string, eventId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      matchId,
      payload,
    }: {
      matchId: string;
      payload: { homeScore: number; awayScore: number; finalize?: boolean };
    }) => sparingApi.updateBasicScore(matchId, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["my-sparing-events"] });
      if (slug) {
        queryClient.invalidateQueries({ queryKey: ["manage-event", slug] });
        queryClient.invalidateQueries({ queryKey: ["event-detail", slug] });
      }
      if (eventId) {
        queryClient.invalidateQueries({ queryKey: ["event-schedule", eventId] });
        queryClient.invalidateQueries({
          queryKey: ["public-event-schedule", eventId],
        });
        queryClient.invalidateQueries({
         queryKey: manageEventKeys.schedule(eventId ?? ""),
        });
      }
      toast.success(
        res?.status === "FINISHED"
          ? "SKOR AKHIR (FT) DISIMPAN!"
          : "SKOR SEMENTARA DIPERBARUI!",
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal menyimpan skor pertandingan.",
      );
    },
  });
}