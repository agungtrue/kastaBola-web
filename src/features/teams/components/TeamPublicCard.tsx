"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Users,
  Trophy,
  Swords,
  CheckCircle2,
  Shield,
  UserPlus,
  Crown,
  BadgeCheck,
} from "lucide-react";
import { PublicTeam } from "../types/team.types";

interface TeamPublicCardProps {
  team: PublicTeam;
}

export function TeamPublicCard({ team }: TeamPublicCardProps) {
  // team.isVerified = true
  return (
    <div className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-5 sm:p-6 space-y-5 transition-all duration-300 shadow-xl font-mono flex flex-col justify-between group relative overflow-hidden">
      {/* Top Neon Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-brand-volt to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-300" />
      {/* TOP SECTION: LOGO, NAMA TIM, REGION & STATUS BADGES */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          {/* SATU AREA TAP UTUH (Logo + Nama + Verified + Lokasi) */}
          <Link
            href={`/t/${team.slug}`}
            className="flex items-center gap-3.5 min-w-0 flex-1 group active:opacity-80 transition-opacity"
          >
            {/* TEAM CREST / MONOGRAM */}
            <div className="w-14 h-14 rounded-full bg-subcard border border-border-main group-hover:border-brand-volt/40 flex items-center justify-center font-mono font-black text-base text-brand-volt shrink-0 overflow-hidden shadow-inner transition-colors">
              {team.logoUrl ? (
                <img
                  src={team.logoUrl}
                  alt={team.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback = e.currentTarget
                      .nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = "flex";
                  }}
                  className="w-full h-full object-cover"
                />
              ) : null}
              <span
                style={{ display: team.logoUrl ? "none" : "flex" }}
                className="w-full h-full items-center justify-center"
              >
                {(team.code || team.name || "KB").slice(0, 3).toUpperCase()}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-black text-lg sm:text-xl text-foreground uppercase tracking-tight truncate group-hover:text-brand-volt transition-colors">
                  {team.name}
                </h3>
                {team.isVerified && (
                  <BadgeCheck
                    className="w-4 h-4 text-brand-volt shrink-0"
                    title="Verified Club KastaBola"
                    aria-label="Verified Club KastaBola"
                  />
                )}
              </div>

              <p className="text-xs text-brand-muted flex items-center gap-1.5 mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span className="font-bold text-foreground/90 truncate">
                  {team.city || "Indonesia"}
                </span>
              </p>
            </div>
          </Link>
          {/* Jika nanti ada tombol aksi (mis. Follow / Share), taruh di sini di luar <Link> */}
        </div>

        {/* STATUS PILLS */}
        {/* <div className="flex flex-wrap items-center gap-1.5">
          {team.openSparring && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-brand-volt/10 text-brand-volt border border-brand-volt/25 px-2.5 py-0.5 rounded-md">
              <Swords className="w-3 h-3" /> OPEN SPARRING
            </span>
          )}
          {team.openRecruitment && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-brand-gold/10 text-brand-gold border border-brand-gold/25 px-2.5 py-0.5 rounded-md">
              <UserPlus className="w-3 h-3" /> OPEN REKRUTMEN
            </span>
          )}
          {!team.openSparring && !team.openRecruitment && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-subcard text-brand-muted border border-border-main px-2.5 py-0.5 rounded-md">
              <Shield className="w-3 h-3" /> SQUAD ROSTER CLOSED
            </span>
          )}
        </div> */}

        {/* STATS MATRIX */}
        <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-3.5">
          {/* 3-COLUMN KEY METRICS */}
          <div className="grid grid-cols-3 gap-2 text-center divide-x divide-border-main">
            <div className="px-1">
              <span className="text-[10px] text-brand-muted uppercase flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-brand-volt" /> WIN RATE
              </span>
              <p className="text-lg sm:text-xl font-black text-brand-volt mt-0.5">
                {team.winRate}%
              </p>
            </div>

            <div className="px-1">
              <span className="text-[10px] text-brand-muted uppercase flex items-center justify-center gap-1">
                <Users className="w-3 h-3 text-brand-gold" /> SKUAD
              </span>
              <p className="text-lg sm:text-xl font-black text-foreground mt-0.5">
                {team.totalSquad}
              </p>
            </div>

            <div className="px-1">
              <span className="text-[10px] text-brand-muted uppercase flex items-center justify-center gap-1">
                <Swords className="w-3 h-3 text-brand-muted" /> MATCH
              </span>
              <p className="text-lg sm:text-xl font-black text-foreground mt-0.5">
                {team.matchesPlayed}
              </p>
            </div>
          </div>

          {/* WIN RATE PROGRESS BAR & W-D-L RECORD */}
          <div className="space-y-1.5 pt-2 border-t border-border-main/80">
            <div className="flex items-center justify-between text-[10px] font-bold">
              <span className="text-brand-muted uppercase">
                REKOR: {team.wins}M • {team.draws}S • {team.losses}K
              </span>
              <span className="text-brand-gold">{team.goalsScored} GOL</span>
            </div>
            <div className="w-full h-1.5 bg-card rounded-full overflow-hidden border border-border-main">
              <div
                className="h-full bg-gradient-to-r from-brand-volt to-brand-gold rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(Math.max(team.winRate, 0), 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER SECTION: CAPTAIN & CTA */}
      <div className="pt-3 border-t border-border-main flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[9px] text-brand-muted uppercase block">
            CAPTAIN / MANAGER
          </span>
          <span className="text-xs font-bold text-foreground flex items-center gap-1 truncate">
            <Crown className="w-3 h-3 text-brand-gold shrink-0" />
            <span className="truncate">{team.captainName}</span>
          </span>
        </div>

        <Link
          href={`/t/${team.slug}`}
          className="bg-btn-volt-bg text-btn-volt-text font-black px-4 py-2.5 rounded-xl uppercase text-[11px] tracking-wider hover:opacity-90 transition-all shadow-md active:scale-[0.98] shrink-0"
        >
          DETAIL TIM ➔
        </Link>
      </div>
    </div>
  );
}
