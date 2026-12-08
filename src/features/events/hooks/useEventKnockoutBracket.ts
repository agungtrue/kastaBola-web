import { useQuery } from "@tanstack/react-query";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { knockoutApi } from "../api/knockoutApi";

export const knockoutKeys = {
  all: ["event-knockout-bracket"] as const,
  detail: (eventId: string) => [...knockoutKeys.all, eventId] as const,
};

export function useEventKnockoutBracket(eventId?: string) {
  const isPageVisible = usePageVisibility();

  return useQuery({
    queryKey: knockoutKeys.detail(eventId ?? ""),
    queryFn: () => knockoutApi.getKnockoutBracket(eventId!),
    enabled: Boolean(eventId),
    staleTime: 5_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => {
      if (!isPageVisible) return false;
      const data = query.state.data;
      if (!data?.hasKnockoutStage || data.champion) return false;
      // Polling 10 detik saat fase gugur aktif/berlangsung
      return data.isKnockoutReady ? 10_000 : false;
    },
    refetchIntervalInBackground: false,
  });
}