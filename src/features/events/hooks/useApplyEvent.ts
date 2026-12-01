"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ApplyEventPayload,
  EVENT_KEYS,
  eventDetailApi,
} from "../api/eventsApi";

export const useApplyEvent = (eventId: string, slug?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ApplyEventPayload) =>
      eventDetailApi.applyToEvent(eventId, payload),
    onSuccess: (registration) => {
      // Refresh detail event (update filledSlots & list peserta), status user, dan direktori
      if (slug) {
        queryClient.invalidateQueries({ queryKey: EVENT_KEYS.detail(slug) });
      }
      queryClient.invalidateQueries({ queryKey: EVENT_KEYS.detail(eventId) });
      queryClient.invalidateQueries({
        queryKey: EVENT_KEYS.myRegistration(eventId),
      });
      queryClient.invalidateQueries({ queryKey: EVENT_KEYS.lists() });

      if (registration.status === "CONFIRMED") {
        toast.success("PENDAFTARAN BERHASIL & SLOT TERKONFIRMASI!");
      } else {
        toast.success(
          "PENDAFTARAN TERKIRIM! MENUNGGU KONFIRMASI ADMIN EO.",
        );
      }
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        "Gagal mendaftar ke event. Silakan coba lagi.";
      toast.error(Array.isArray(message) ? message[0] : message);
    },
  });
};