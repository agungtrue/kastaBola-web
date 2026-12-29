"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  openMatchApi,
  DraftSquadsPayload,
  MoveSquadMemberPayload,
  CreateQuickMatchPayload,
  GenerateOpenMatchSchedulePayload,
} from "../api/openMatchApi";
import { manageEventKeys } from "./useManageEvent";

export const openMatchKeys = {
  all: ["open-match"] as const,
  squads: (eventId: string) =>
    [...openMatchKeys.all, eventId, "squads"] as const,
  recap: (eventId: string) => [...openMatchKeys.all, eventId, "recap"] as const,
};

export function useOpenMatchSquads(eventId?: string) {
  return useQuery({
    queryKey: openMatchKeys.squads(eventId ?? ""),
    queryFn: () => openMatchApi.getSquads(eventId!),
    enabled: Boolean(eventId),
    refetchOnWindowFocus: "always",
    refetchOnMount: "always",
    refetchOnReconnect: true,
  });
}

export function useOpenMatchRecap(eventId?: string, hasLiveMatch = false) {
  return useQuery({
    queryKey: openMatchKeys.recap(eventId ?? ""),
    queryFn: () => openMatchApi.getRecap(eventId!),
    enabled: Boolean(eventId),
    staleTime: 10_000,
    refetchInterval: hasLiveMatch ? 10_000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
    refetchOnMount: "always",
    refetchOnReconnect: true,
  });
}

export function useOpenMatchMutations(slug: string, eventId?: string) {
  const queryClient = useQueryClient();

  const invalidateSquads = () => {
    if (!eventId) return;
    queryClient.invalidateQueries({ queryKey: openMatchKeys.squads(eventId) });
  };

  const invalidateMatchesAndRecap = () => {
    if (!eventId) return;
    queryClient.invalidateQueries({ queryKey: openMatchKeys.recap(eventId) });
    queryClient.invalidateQueries({
      queryKey: manageEventKeys.schedule(eventId),
    });
    queryClient.invalidateQueries({ queryKey: manageEventKeys.detail(slug) });
    queryClient.invalidateQueries({ queryKey: ["event-detail", slug] });
  };

  const draftSquadsMutation = useMutation({
    mutationFn: (payload: DraftSquadsPayload) =>
      openMatchApi.draftSquads(eventId!, payload),
    onSuccess: (res, vars) => {
      if (eventId) {
        queryClient.setQueryData(openMatchKeys.squads(eventId), res);
      }
      invalidateMatchesAndRecap();
      toast.success(
        vars.mode === "AUTO_SHUFFLE"
          ? `${vars.squadCount} TIM ROMPI BERHASIL DIACAK!`
          : `${vars.squadCount} TIM ROMPI KOSONG DIBUAT!`,
      );
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "GAGAL MEMBAGI TIM ROMPI");
    },
  });

  const moveMemberMutation = useMutation({
    mutationFn: (payload: MoveSquadMemberPayload) =>
      openMatchApi.moveMember(eventId!, payload),
    onSuccess: (res) => {
      if (eventId) {
        queryClient.setQueryData(openMatchKeys.squads(eventId), res);
      }
      toast.success("Pemain berhasil dipindahkan.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "GAGAL MEMINDAHKAN PEMAIN");
    },
  });

  const createQuickMatchMutation = useMutation({
    mutationFn: (payload: CreateQuickMatchPayload) =>
      openMatchApi.createQuickMatch(eventId!, payload),
    onSuccess: () => {
      invalidateMatchesAndRecap();
      toast.success("QUICK MATCH BERHASIL DIBUAT!");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "GAGAL MEMBUAT QUICK MATCH");
    },
  });

  const generateScheduleMutation = useMutation({
    mutationFn: (payload: GenerateOpenMatchSchedulePayload) =>
      openMatchApi.generateSchedule(eventId!, payload),
    onSuccess: (res) => {
      invalidateMatchesAndRecap();
      toast.success("JADWAL OPEN MATCH BERHASIL DIGENERATE!", {
        description: `${res.totalMatches ?? res.matches?.length ?? 0} pertandingan siap dimainkan.`,
      });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "GAGAL GENERATE JADWAL OPEN MATCH",
      );
    },
  });

  const publishScheduleMutation = useMutation({
    mutationFn: () => {
      if (!eventId) {
        throw new Error("Event ID tidak tersedia.");
      }
      return openMatchApi.publishSchedule(eventId);
    },
    onSuccess: () => {
      if (!eventId) return;
      queryClient.invalidateQueries({ queryKey: ["event-schedule", eventId] });
      queryClient.invalidateQueries({
        queryKey: ["public-event-schedule", eventId],
      });
      queryClient.invalidateQueries({ queryKey: openMatchKeys.recap(eventId) });
    },
  });

  return {
    draftSquadsMutation,
    moveMemberMutation,
    createQuickMatchMutation,
    generateScheduleMutation,
    publishScheduleMutation,
  };
}

export function useUpdateOpenMatchSquad(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      squadId,
      name,
      color,
    }: {
      squadId: string;
      name: string;
      color?: string | null;
    }) => openMatchApi.updateSquad(eventId, squadId, { name, color }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: openMatchKeys.squads(eventId ?? ""),
      });
      queryClient.invalidateQueries({
        queryKey: openMatchKeys.recap(eventId ?? ""),
      });
      queryClient.invalidateQueries({ queryKey: ["manage-event"] });
    },
  });
}
