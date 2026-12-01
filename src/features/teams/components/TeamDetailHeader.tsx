"use client";

import React from "react";
import {
  MapPin,
  Share2,
  ShieldCheck,
  Camera,
  ImageIcon,
  BadgeCheck,
} from "lucide-react";
import {
  MatchFormResult,
  TeamDetailInfo,
  TeamStatsSummary,
} from "../types/team-detail.types";
import ImageUploader from "@/components/common/ImageUploader";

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
  // console.log({ isOwner, token, team });
  // team.isVerified = true;
  return (
    <div className="relative bg-card border border-border-main rounded-3xl overflow-hidden shadow-2xl select-none">
      {/* 1. COVER BANNER HEADER — STANDAR ASPECT 3:1 */}
      <div className="relative w-full aspect-[3/1] min-h-[140px] max-h-[380px] bg-gradient-to-r from-card via-subcard to-card overflow-hidden group">
        {bannerUrl ? (
          <img
            src={bannerUrl}
            alt={`${team.name} Banner`}
            className="w-full h-full object-cover"
          />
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
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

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
      <div className="px-5 sm:px-8 pt-4 sm:pt-5 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            {/* LOGO AVATAR (HANYA AVATAR YANG OVERLAP KE BANNER) */}
            <div className="relative group shrink-0 w-fit -mt-12 sm:-mt-14">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-background border-4 border-background ring-2 ring-brand-gold/50 flex items-center justify-center font-mono font-black text-2xl text-brand-gold overflow-hidden shadow-2xl">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={team.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (team.shortCode || team.name.slice(0, 3)).toUpperCase()
                )}
              </div>

              {isOwner && token && (
                <div className="absolute bottom-0 right-0 z-20 cursor-pointer">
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

            {/* TEAM NAME & META BADGES */}
            <div className="space-y-2 mb-1 font-mono min-w-0">
              {/* BARIS META: BADGE STATUS + HOMEGROUND */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-brand-muted text-[11px] sm:text-xs bg-subcard border border-border-main px-2.5 py-0.5 sm:py-1 rounded-full max-w-full">
                  <MapPin className="w-3 h-3 text-brand-gold shrink-0" />
                  <span className="truncate">
                    {team.homeground || "Indonesia"}
                  </span>
                </span>

                {/* {team.isVerified && (
                  <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[10px] sm:text-[11px] font-black px-2.5 py-0.5 sm:py-1 rounded-full uppercase tracking-wider">
                    <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>VERIFIED</span>
                  </span>
                )} */}
              </div>

              {/* BARIS JUDUL NAMA TIM + CENTANG VERIFIED INLINE */}
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase text-foreground tracking-tight leading-tight break-words">
                  {team.name}
                </h1>

                {team.isVerified && (
                  <BadgeCheck
                    className="w-6 h-6 sm:w-7 sm:h-7 text-brand-volt shrink-0"
                    title="Verified Club KastaBola"
                  />
                )}
              </div>
            </div>
          </div>

          {/* QUICK SHARE */}
          <div className="flex items-center gap-2 w-full md:w-auto font-mono shrink-0">
            <button
              type="button"
              onClick={onShare}
              className="w-full md:w-auto bg-subcard hover:bg-card border border-border-main hover:border-brand-gold/40 text-brand-muted hover:text-foreground px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-brand-gold" />
              <span>BAGIKAN TIM</span>
            </button>
          </div>
        </div>

        {/* 3. CORE METRICS MATRIX GRID (DYNAMIC DATA) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-border-main font-mono">
          <div className="bg-subcard border border-border-main p-3.5 rounded-2xl space-y-0.5">
            <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
              KOEFISIEN ELO
            </span>
            <span className="text-xl font-black text-brand-gold tabular-nums">
              {(team.eloRating ?? 1600).toLocaleString("id-ID")} PTS
            </span>
          </div>

          <div className="bg-subcard border border-border-main p-3.5 rounded-2xl space-y-0.5">
            <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
              WIN RATE
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl font-black text-brand-volt tabular-nums">
                {statsSummary.winRate}%
              </span>
              <span className="text-[10px] text-brand-muted font-bold tabular-nums">
                {statsSummary.wins}W-{statsSummary.draws}D-
                {statsSummary.losses}L
              </span>
            </div>
          </div>

          <div className="bg-subcard border border-border-main p-3.5 rounded-2xl space-y-0.5">
            <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
              ROSTER AKTIF
            </span>
            <span className="text-xl font-black text-foreground tabular-nums">
              {activePlayersCount} PLAYERS
            </span>
          </div>

          <div className="bg-subcard border border-border-main p-3.5 rounded-2xl space-y-1">
            <span className="text-[10px] text-brand-muted uppercase tracking-widest block font-bold">
              FORM TERAKHIR
            </span>
            {recentForm.length > 0 ? (
              <div className="flex items-center gap-1">
                {recentForm.slice(0, 5).map((res, i) => (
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
  );
}
