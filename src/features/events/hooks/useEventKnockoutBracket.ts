import { useQuery } from "@tanstack/react-query";
import { knockoutApi } from "../api/knockoutApi";

export const knockoutKeys = {
  all: ["event-knockout-bracket"] as const,
  detail: (eventId: string) => [...knockoutKeys.all, eventId] as const,
};

export function useEventKnockoutBracket(eventId?: string) {
  return useQuery({
    queryKey: knockoutKeys.detail(eventId ?? ""),
    queryFn: () => knockoutApi.getKnockoutBracket(eventId!),
    enabled: Boolean(eventId),
    staleTime: 5_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data?.hasKnockoutStage || data.champion) return false;
      // Polling 10 detik saat fase gugur aktif/berlangsung
      return data.isKnockoutReady ? 10_000 : false;
    },
    refetchIntervalInBackground: false,
  });
}