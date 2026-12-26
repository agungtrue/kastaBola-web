"use client";

import React, { useState, useEffect } from "react";
import {
  MapPin,
  Share2,
  ImageIcon,
  BadgeCheck,
  Maximize2,
  X,
  UserPlus,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  MatchFormResult,
  TeamDetailInfo,
  TeamStatsSummary,
} from "../types/team-detail.types";
import ImageUploader from "@/components/common/ImageUploader";
// Tambahkan import di atas TeamDetailHeader.tsx:
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useRequestJoinTeam } from "@/features/teams/hooks/useTeamMembership.ts";
import {
  usePendingNotifications,
  useRespondNotificationAction,
} from "@/features/notifications/hooks/useNotifications";

interface TeamDetailHeaderProps {
  team: TeamDetailInfo;
  statsSummary: TeamStatsSummary;
  activePlayersCount: number;
  recentForm: MatchFormResult[];
  isOwner: boolean;
  token: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  logoInputRef?: React.RefObject<HTMLInputElement | null>;
  bannerInputRef?: React.RefObject<HTMLInputElement | null>;
  onLogoChange: (url: string | null) => void;
  onBannerChange: (url: string | null) => void;
  onShare: () => void;
}

export function TeamDetailHeader({
  team,
  statsSummary,
  activePlayersCount,
  recentForm,
  isOwner,
  token,
  logoUrl,
  bannerUrl,
  onLogoChange,
  onBannerChange,
  onShare,
}: TeamDetailHeaderProps) {
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [bannerLoadError, setBannerLoadError] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    title: string;
    subtitle?: string;
    shape: "circle" | "banner";
  } | null>(null);
  const [hasRequestedLocal, setHasRequestedLocal] = useState(false);

  // Reset error state saat URL berubah (misal setelah owner upload gambar baru)
  useEffect(() => {
    setAvatarLoadError(false);
  }, [logoUrl]);

  useEffect(() => {
    setBannerLoadError(false);
  }, [bannerUrl]);

  useEffect(() => {
    if (!previewImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewImage]);

  const canPreviewLogo = Boolean(logoUrl && !avatarLoadError);
  const canPreviewBanner = Boolean(bannerUrl && !bannerLoadError);
  const teamBadgeSubtitle = team.shortCode
    ? `${team.shortCode.toUpperCase()} • ${team.homeground || "OFFICIAL CLUB"}`
    : team.homeground || "OFFICIAL CLUB";

  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const requestJoinMutation = useRequestJoinTeam(team.id, team.publicSlug);
  const { data: pendingNotif } = usePendingNotifications();
  const respondNotifMutation = useRespondNotificationAction();

  // Cek apakah tim ini mengundang user saat ini
  const incomingTeamInvite = (pendingNotif?.items ?? []).find(
    (item) =>
      item.type === "TEAM_INVITE_PLAYER" && item.meta?.teamId === team.id,
  );

  // Cek apakah user sudah menjadi anggota aktif tim ini (berdasarkan props atau user store)
  const isAlreadyMember = Boolean(
    (team as any).isCurrentUserMember ||
    (user as any)?.teams?.some((t: any) => t.id === team.id),
  );

  const isPendingApproval =
    Boolean((team as any).hasPendingJoinRequest) || hasRequestedLocal;

  const canJoinPublicly =
    !isOwner &&
    !isAlreadyMember &&
    team.teamType !== "CUSTOM_TEMP" &&
    Boolean(team.openRecruitment);

  return (
    <>
      <div className="relative bg-card border border-border-main rounded-3xl overflow-hidden shadow-2xl select-none">
        {/* 1. COVER BANNER HEADER — STANDAR ASPECT 3:1 + PREVIEW */}
        <div className="relative w-full aspect-[3/1] min-h-[140px] max-h-[380px] bg-gradient-to-r from-card via-subcard to-card overflow-hidden group">
          {canPreviewBanner ? (
            <>
              <img
                src={bannerUrl!}
                alt={`${team.name} Banner`}
                referrerPolicy="no-referrer"
                onError={() => setBannerLoadError(true)}
                onClick={() =>
                  setPreviewImage({
                    url: bannerUrl!,
                    title: team.name,
                    subtitle: teamBadgeSubtitle,
                    shape: "banner",
                  })
                }
                className="w-full h-full object-cover object-center cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-300"
              />

              <button
                type="button"
                onClick={() =>
                  setPreviewImage({
                    url: bannerUrl!,
                    title: team.name,
                    subtitle: teamBadgeSubtitle,
                    shape: "banner",
                  })
                }
                title="Lihat banner penuh"
                className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 bg-background/80 backdrop-blur-md text-foreground border border-border-main px-2.5 py-1 rounded-full font-mono text-[10px] font-bold inline-flex items-center gap-1.5 shadow-md transition-opacity cursor-zoom-in"
              >
                <Maximize2 className="w-3 h-3 text-brand-volt" />
                <span className="hidden sm:inline">LIHAT BANNER</span>
              </button>
            </>
          ) : (
            <div
              className="w-full h-full opacity-15 flex items-center justify-center"
              style={{
                backgroundImage: `radial-gradient(var(--brand-gold) 1px, transparent 1px)`,
                backgroundSize: "16px 16px",
              }}
            >
              {isOwner && (
                <span className="font-mono text-xs text-brand-muted flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" /> BELUM ADA BANNER COVER
                </span>
              )}
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/80 via-card/20 to-transparent" />
          <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

          {isOwner && token && (
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
              <ImageUploader
                variant="compact-button"
                category="TEAM_BANNER"
                aspectRatio={3}
                shape="banner"
                label={bannerUrl ? "UBAH BANNER" : "UPLOAD BANNER"}
                value={bannerUrl}
                token={token}
                onChange={onBannerChange}
              />
            </div>
          )}
        </div>

        {/* 2. PROFILE HEADER INFO & OVERLAPPING LOGO */}
        <div className="px-5 sm:px-8 pt-2 sm:pt-4 pb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 relative z-10">
            {/* BLOK KIRI: LOGO + IDENTITAS TIM */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-3.5 sm:gap-5 text-center sm:text-left min-w-0">
              {/* LOGO AVATAR (OVERLAP KE BANNER + ROUNDED-FULL + PREVIEW) */}
              <div className="relative shrink-0 w-fit -mt-12 sm:-mt-14 z-10">
                {canPreviewLogo ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewImage({
                        url: logoUrl!,
                        title: team.name,
                        subtitle: teamBadgeSubtitle,
                        shape: "circle",
                      })
                    }
                    title="Lihat logo tim"
                    aria-label={`Lihat logo ${team.name}`}
                    className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-gold/50 hover:ring-brand-volt flex items-center justify-center overflow-hidden shadow-2xl cursor-zoom-in transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-volt"
                  >
                    <img
                      src={logoUrl!}
                      alt={team.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarLoadError(true)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                      <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                    </span>
                  </button>
                ) : (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-gold/50 flex items-center justify-center font-mono font-black text-2xl text-brand-gold overflow-hidden shadow-2xl">
                    {(team.shortCode || team.name.slice(0, 3)).toUpperCase()}
                  </div>
                )}

                {isOwner && token && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-0 right-0 z-20 cursor-pointer"
                  >
                    <ImageUploader
                      variant="avatar-badge"
                      category="TEAM_LOGO"
                      aspectRatio={1}
                      shape="circle"
                      label="Ganti Logo Klub"
                      value={logoUrl}
                      token={token}
                      onChange={onLogoChange}
                    />
                  </div>
                )}
              </div>

              {/* TEAM NAME & META ROW (Identity First) */}
              <div className="space-y-1.5 sm:mb-1 min-w-0">
                {/* BARIS 1: NAMA TIM + CENTANG VERIFIED INLINE */}
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase text-foreground tracking-tight leading-none break-words">
                    {team.name}
                  </h1>

                  {team.isVerified && (
                    <BadgeCheck
                      className="w-5 h-5 sm:w-7 sm:h-7 text-brand-volt shrink-0"
                      title="Verified Club KastaBola"
                    />
                  )}
                </div>

                {/* BARIS 2: SHORT CODE / HANDLE & HOMEGROUND */}
                <div className="font-mono text-xs text-brand-muted flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
                  {team.shortCode && (
                    <span className="font-bold text-brand-gold uppercase">
                      @{team.publicSlug}
                    </span>
                  )}

                  {team.shortCode && (
                    <span className="bg-brand-volt/15 text-brand-volt border border-brand-volt/30 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest leading-tight">
                      {team.shortCode}
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 text-foreground/85 max-w-full">
                    <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                    <span className="truncate">
                      {team.homeground || "Indonesia"}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS (Mobile: sejajar ringkas, Desktop: kanan bawah sejajar nama) */}
            <div className="flex items-center justify-center md:justify-end gap-2 w-full md:w-auto font-mono shrink-0">
              {/* 1. Jika ada undangan masuk dari tim ini -> tombol ACC langsung */}
              {!isOwner && incomingTeamInvite && (
                <button
                  type="button"
                  disabled={respondNotifMutation.isPending}
                  onClick={() =>
                    respondNotifMutation.mutate({
                      item: incomingTeamInvite,
                      decision: "ACCEPT",
                    })
                  }
                  className="flex-1 md:flex-initial bg-btn-volt-bg text-btn-volt-text px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer hover:opacity-90 active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {respondNotifMutation.isPending
                      ? "MEMPROSES..."
                      : "TERIMA UNDANGAN"}
                  </span>
                </button>
              )}

              {/* 2. Jika tim membuka rekrutmen & user belum bergabung */}
              {!incomingTeamInvite &&
                canJoinPublicly &&
                (isPendingApproval ? (
                  <span className="flex-1 md:flex-initial bg-brand-gold/15 border border-brand-gold/35 text-brand-gold px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 whitespace-nowrap">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>MENUNGGU ACC</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={requestJoinMutation.isPending}
                    onClick={() => {
                      if (!isAuthenticated) {
                        router.push(
                          `/auth/login?redirect=${encodeURIComponent(`/t/${team.publicSlug}`)}`,
                        );
                        return;
                      }
                      requestJoinMutation.mutate(undefined, {
                        onSuccess: () => setHasRequestedLocal(true),
                      });
                    }}
                    className="flex-1 md:flex-initial bg-btn-volt-bg text-btn-volt-text px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer hover:opacity-90 active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>
                      {requestJoinMutation.isPending
                        ? "MENGIRIM..."
                        : "GABUNG TIM"}
                    </span>
                  </button>
                ))}

              {/* 3. Tombol Bagikan Tim */}
              <button
                type="button"
                onClick={onShare}
                aria-label="Bagikan tim"
                title="Bagikan tim"
                className={`${
                  !incomingTeamInvite && !canJoinPublicly
                    ? "w-full md:w-auto"
                    : "shrink-0"
                } bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/40 text-foreground px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap`}
              >
                <Share2 className="w-4 h-4 text-brand-volt shrink-0" />
                <span
                  className={
                    !incomingTeamInvite && !canJoinPublicly
                      ? "inline"
                      : "hidden sm:inline"
                  }
                >
                  BAGIKAN TIM
                </span>
              </button>
            </div>
          </div>

          {/* CORE METRICS MATRIX GRID (DYNAMIC DATA) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-5 mt-5 border-t border-border-main font-mono">
            <div className="bg-subcard border border-border-main p-3 sm:p-3.5 rounded-2xl space-y-0.5">
              <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
                POINTS
              </span>
              <span className="text-lg sm:text-xl font-black text-brand-gold tabular-nums">
                {/* {(team.eloRating ?? 1600).toLocaleString("id-ID")} PTS */}
                SOON
              </span>
            </div>

            <div className="bg-subcard border border-border-main p-3 sm:p-3.5 rounded-2xl space-y-0.5">
              <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
                WIN RATE
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-black text-brand-volt tabular-nums">
                  {statsSummary.winRate}%
                </span>
                <span className="text-[10px] text-brand-muted font-bold tabular-nums">
                  {statsSummary.wins}W-{statsSummary.draws}D-
                  {statsSummary.losses}L
                </span>
              </div>
            </div>

            <div className="bg-subcard border border-border-main p-3 sm:p-3.5 rounded-2xl space-y-0.5">
              <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
                ROSTER AKTIF
              </span>
              <span className="text-lg sm:text-xl font-black text-foreground tabular-nums">
                {activePlayersCount}{" "}
                <span className="text-[10px] font-bold text-brand-muted">
                  PLAYERS
                </span>
              </span>
            </div>

            <div className="bg-subcard border border-border-main p-3 sm:p-3.5 rounded-2xl space-y-1">
              <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
                FORM TERAKHIR
              </span>
              {recentForm.length > 0 ? (
                <div className="flex items-center gap-1 pt-0.5">
                  {[...recentForm.slice(0, 5)].reverse().map((res, i) => (
                    <span
                      key={i}
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black border ${
                        res === "W"
                          ? "bg-green-500/20 text-green-500 dark:text-green-400 border-green-500/30"
                          : res === "D"
                            ? "bg-yellow-500/20 text-yellow-500 dark:text-yellow-400 border-yellow-500/30"
                            : "bg-red-500/20 text-red-500 dark:text-red-400 border-red-500/30"
                      }`}
                    >
                      {res}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs font-bold text-brand-muted block pt-0.5">
                  BELUM ADA LAGA
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* LIGHTBOX MODAL PREVIEW LOGO & BANNER */}
      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewImage.title}`}
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full flex flex-col items-center gap-4 ${
              previewImage.shape === "banner"
                ? "max-w-4xl"
                : "max-w-sm sm:max-w-md"
            }`}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              aria-label="Tutup preview"
              className="self-end w-9 h-9 rounded-full bg-card/90 hover:bg-card text-foreground border border-border-main flex items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {previewImage.shape === "banner" ? (
              <div className="w-full aspect-[3/1] rounded-2xl sm:rounded-3xl border-2 border-card ring-2 ring-brand-volt/40 overflow-hidden bg-background shadow-2xl">
                <img
                  src={previewImage.url}
                  alt={previewImage.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border-4 border-card ring-4 ring-brand-volt/40 overflow-hidden bg-background shadow-2xl">
                <img
                  src={previewImage.url}
                  alt={previewImage.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="bg-card/90 backdrop-blur-md border border-border-main px-4 py-2 rounded-full text-center font-mono shadow-lg">
              <p className="text-xs sm:text-sm font-black uppercase text-foreground">
                {previewImage.title}
              </p>
              {previewImage.subtitle && (
                <p className="text-[11px] font-bold text-brand-volt">
                  {previewImage.subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
