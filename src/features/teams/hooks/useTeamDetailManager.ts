"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  useTeamDetail,
  useTeams,
  useUpdateTeamMutation,
} from "@/features/teams/hooks/useTeams";
import {
  DisplayPlayer,
  PlayerPosition,
  TeamDetailResponse,
  TeamDetailTabId,
  TeamStatsSummary,
  calculatePlayerKprRating,
} from "../types/team-detail.types";

const DEFAULT_STATS_SUMMARY: TeamStatsSummary = {
  totalMatches: 0,
  winRate: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  goalDifference: 0,
  cleanSheets: 0,
};

export function useTeamDetailManager() {
  const params = useParams();
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token ?? "");

  const slug = useMemo(() => {
    const paramSlug = params?.slug ? String(params.slug) : "";
    const querySlug = searchParams.get("name") || "";
    return (paramSlug || querySlug).trim();
  }, [params?.slug, searchParams]);

  const [activeTab, setActiveTab] = useState<TeamDetailTabId>("lineup");

  // Local preview hanya menyimpan file yang baru dipilih user di sesi ini
  const [localLogoPreview, setLocalLogoPreview] = useState<string | null>(null);
  const [localBannerPreview, setLocalBannerPreview] = useState<string | null>(
    null,
  );

  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const { data: userTeams, isLoading: isLoadingTeams } = useTeams();
  const {
    data: rawTeamData,
    isLoading,
    isError,
    error,
    refetch,
  } = useTeamDetail(slug);

  const updateTeamMutation = useUpdateTeamMutation(slug);

  const teamData = rawTeamData as TeamDetailResponse | undefined;
  // console.log({ teamData, userTeams, user })

  const isOwner = useMemo(() => {
    if (!user?.id || !teamData?.team) return false;
    if (
      teamData.team.createdById === user.id ||
      teamData.team.ownerId === user.id
    ) {
      return true;
    }

    return false;
    // return Boolean(
    //   userTeams?.some(
    //     (t) =>
    //       t.id === teamData.team.id ||
    //       t.publicSlug === teamData.team.publicSlug,
    //   ),
    // );
  }, [user?.id, teamData?.team]);

  const players: DisplayPlayer[] = useMemo(() => {
    if (!teamData?.players) return [];
    return teamData.players.map((tp: any) => {
      const mapped: DisplayPlayer = {
        id: tp.id,
        teamPlayerId: tp.teamPlayerId,
        number: Number(tp.number ?? 0),
        fullName: tp.fullName || "Pemain Kastabola",
        nickname: tp.nickname || tp.fullName || "Pemain",
        slug: tp.slug,
        username: tp.username,
        position: (tp.position as PlayerPosition) || "MF",
        dominantFoot: tp.dominantFoot,
        role: tp.role,
        isCaptain: Boolean(tp.isCaptain || tp.role === "CAPTAIN"),
        goalsCount: Number(tp.goalsCount ?? 0),
        assistsCount: Number(tp.assistsCount ?? 0),
        cleanSheetsCount: Number(tp.cleanSheetsCount ?? 0),
        goalsConcededCount: Number(tp.goalsConcededCount ?? 0),
        matchesPlayed: Number(tp.matchesPlayed ?? 0),
        isActive: tp.isActive !== false,
        avatarUrl: tp.avatarUrl ?? null,
        rating: tp.rating,
      };
      return {
        ...mapped,
        rating: calculatePlayerKprRating(mapped),
      };
    });
  }, [teamData?.players]);

  // console.log({ teamData, userTeams, user, isOwner })

  const topPerformers = useMemo(() => {
    return [...players]
      .filter((p) => p.isActive)
      .sort((a, b) => (b.rating ?? 6.0) - (a.rating ?? 6.0))
      .slice(0, 3);
  }, [players]);

  const statsSummary: TeamStatsSummary = useMemo(() => {
    return teamData?.statsSummary ?? DEFAULT_STATS_SUMMARY;
  }, [teamData?.statsSummary]);

  const recentForm = useMemo(() => {
    return teamData?.recentForm ?? [];
  }, [teamData?.recentForm]);

  const resolvedLogoUrl = localLogoPreview ?? teamData?.team?.logoUrl ?? null;
  const resolvedBannerUrl =
    localBannerPreview ?? teamData?.team?.bannerUrl ?? null;

  const handleUpdateBannerUrl = (url: string | null) => {
    if (!isOwner) return;

    updateTeamMutation.mutate(
      {
        teamId: String(teamData?.team.id),
        payload: { bannerUrl: url },
      },
      {
        onSuccess: () => {
          toast.success(
            url ? "BANNER SAMPUL DIPERBARUI!" : "BANNER SAMPUL DIHAPUS!",
          );
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message || "Gagal menyimpan banner sampul.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  const handleUpdateLogoUrl = (url: string | null) => {
    if (!isOwner) return;

    updateTeamMutation.mutate(
      {
        teamId: String(teamData?.team.id),
        payload: { logoUrl: url },
      },
      {
        onSuccess: () => {
          toast.success(
            url ? "LOGO KLUB DIPERBARUI!" : "LOGO KLUB DIHAPUS!",
          );
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message || "Gagal menyimpan LOGO KLUB sampul.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  const handleShareTeam = useCallback(async () => {
  const teamSlug = teamData?.team?.publicSlug || slug;
  const shareUrl = `${window.location.origin}/t/${encodeURIComponent(teamSlug)}`;
  const shareTitle = `${teamData?.team?.name || "Tim"} - KastaBola`;

  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title: shareTitle,
        url: shareUrl,
      });
      return;
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
    }
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(shareUrl);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    toast.success("TAUTAN TIM DISALIN!", {
      description: "Tautan profil tim telah disalin ke clipboard.",
    });
  } catch {
    toast.error("GAGAL MENYALIN TAUTAN");
  }
}, [teamData?.team?.name, teamData?.team?.publicSlug, slug]);

  return {
    slug,
    teamData,
    userTeams,
    isLoading,
    isLoadingTeams,
    isError,
    error,
    refetch,
    isOwner,
    token,
    activeTab,
    setActiveTab,
    players,
    topPerformers,
    statsSummary,
    recentForm,
    resolvedLogoUrl,
    resolvedBannerUrl,
    logoInputRef,
    bannerInputRef,
    handleLogoChange: handleUpdateLogoUrl,
    handleBannerChange: handleUpdateBannerUrl,
    handleShareTeam,
  };
}
