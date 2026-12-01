"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  eventsManageApi,
  UpdateEventDetailsPayload,
} from "@/features/events/api/eventsApi";

export function useUpdateEventDetails(eventId: string, slug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateEventDetailsPayload) =>
      eventsManageApi.updateEventDetails(eventId, payload),
    onSuccess: () => {
      toast.success("INFO & FASILITAS EVENT DIPERBARUI");
      queryClient.invalidateQueries({ queryKey: ["event", slug] });
      queryClient.invalidateQueries({ queryKey: ["public-event", slug] });
      queryClient.invalidateQueries({ queryKey: ["manage-event", slug] });
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || "Gagal memperbarui detail event.";
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    },
  });
}