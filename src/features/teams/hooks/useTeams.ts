import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  teamsApi,
  CreateTeamPayload,
  AddPlayerPayload,
  UpdateTeamPayload,
} from "../api/teamsApi";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";

export const TEAMS_QUERY_KEY = ["teams"];
export const TEAM_DETAIL_KEY = (slug: string) => ["team", slug];
export const TEAM_MATCHES_KEY = (
  slug: string,
  status: string,
  result: string,
  page: number,
  limit: number,
) => ["team-matches", slug, status, result, page, limit] as const;

export const useTeams = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: TEAMS_QUERY_KEY,
    queryFn: () => teamsApi.getTeams(),
    enabled: isAuthenticated,
  });
};

export const useTeamDetail = (slug: string) => {
  return useQuery({
    queryKey: TEAM_DETAIL_KEY(slug),
    queryFn: () => teamsApi.getTeamById(slug),
    enabled: !!slug,
  });
};

export const useCreateTeam = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTeamPayload) => teamsApi.createTeam(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_QUERY_KEY });
    },
  });
};

export const useAddPlayer = (teamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddPlayerPayload) =>
      teamsApi.addPlayer(teamId, payload),
    onSuccess: () => {
      toast.success("TIM BERHASIL DIPERBARUI", {
        description: "Pemain telah terdaftar di tim ini.",
        style: {
          border: "1px solid #CCFF00",
          color: "#CCFF00",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: TEAMS_QUERY_KEY });
    },
  });
};

export function useUpdateTeamMutation(currentSlug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      payload,
    }: {
      teamId: string;
      payload: UpdateTeamPayload;
    }) => teamsApi.updateTeam(teamId, payload),
    onSuccess: (updatedTeam) => {
      queryClient.invalidateQueries({ queryKey: ["my-teams"] });
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      queryClient.invalidateQueries({ queryKey: ["public-teams"] });
      queryClient.invalidateQueries({
        queryKey: TEAM_DETAIL_KEY(updatedTeam.publicSlug),
      });
      if (currentSlug) {
        queryClient.invalidateQueries({
          queryKey: ["team-detail", currentSlug],
        });
      }
      if (updatedTeam?.publicSlug && updatedTeam.publicSlug !== currentSlug) {
        queryClient.invalidateQueries({
          queryKey: ["team-detail", updatedTeam.publicSlug],
        });
      }
      toast.success("PROFIL TIM BERHASIL DIPERBARUI!");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Gagal memperbarui profil tim.",
      );
    },
  });
}

export const useTeamMatches = (
  slug: string,
  result: "ALL" | "WIN" | "DRAW" | "LOSS" = "ALL",
  page = 1,
  limit = 10,
  status = "FINISHED",
) => {
  return useQuery({
    queryKey: TEAM_MATCHES_KEY(slug, status, result, page, limit),
    queryFn: () =>
      teamsApi.getTeamMatches(slug, { status, result, page, limit }),
    enabled: !!slug,
  });
};
