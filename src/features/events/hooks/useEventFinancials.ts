import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  eventFinancialApi,
  UpdateEventFinancialsPayload,
} from "../api/eventFinancialApi";

export function useUpdateEventFinancials(eventId: string, eventSlug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateEventFinancialsPayload) =>
      eventFinancialApi.updateFinancials(eventId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event-detail", eventId] });
      if (eventSlug) {
        queryClient.invalidateQueries({ queryKey: ["event-detail", eventSlug] });
        queryClient.invalidateQueries({ queryKey: ["manage-event", eventSlug] });
      }
    },
  });
}