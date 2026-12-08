"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  Trophy,
  Target,
  ShieldCheck,
  Shield,
  ExternalLink,
} from "lucide-react";
import { PlayerMatchHistoryItem } from "@/features/players/api/playersApi";

interface PlayerMatchHistoryTabProps {
  matchHistory: PlayerMatchHistoryItem[];
}

function formatMatchDateWib(rawDate?: string | Date | null): string {
  if (!rawDate) return "";

  if (typeof rawDate === "string") {
    const dateOnlyMatch = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
      const [, y, m, d] = dateOnlyMatch;
      return new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0).toLocaleDateString(
        "id-ID",
        { day: "2-digit", month: "short", year: "numeric" },
      );
    }
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export function PlayerMatchHistoryTab({
  matchHistory,
}: PlayerMatchHistoryTabProps) {
  if (matchHistory.length === 0) {
    return (
      <div className="bg-card border border-border-main rounded-2xl p-8 text-center font-mono text-xs text-brand-muted">
        Belum ada riwayat pertandingan selesai untuk pemain ini.
      </div>
    );
  }

  const getTeamInitials = (name?: string | null) =>
    (name || "TIM")
      .trim()
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 3)
      .toUpperCase() || "TIM";

  return (
    <div className="space-y-3 font-mono">
      {matchHistory.map((m) => {
        const hasContributions =
          (m.goals ?? 0) > 0 ||
          (m.assists ?? 0) > 0 ||
          (m.saves ?? 0) > 0 ||
          (m.blocks ?? 0) > 0;

        const homeLogoEl = (
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-subcard border border-border-main ring-1 ring-brand-gold/25 flex items-center justify-center font-black text-[10px] text-brand-gold overflow-hidden shrink-0">
            {m.homeTeamLogo ? (
              <img
                src={m.homeTeamLogo}
                alt={m.homeTeamName}
                className="w-full h-full object-cover"
              />
            ) : (
              getTeamInitials(m.homeTeamName)
            )}
          </div>
        );

        const awayLogoEl = (
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-subcard border border-border-main ring-1 ring-brand-gold/25 flex items-center justify-center font-black text-[10px] text-brand-gold overflow-hidden shrink-0">
            {m.awayTeamLogo ? (
              <img
                src={m.awayTeamLogo}
                alt={m.awayTeamName}
                className="w-full h-full object-cover"
              />
            ) : (
              getTeamInitials(m.awayTeamName)
            )}
          </div>
        );

        return (
          <div
            key={m.id}
            className="bg-card border border-border-main hover:border-border-hover rounded-2xl p-4 sm:p-5 space-y-3.5 transition-colors shadow-md"
          >
            {/* TOP BAR: EVENT LINK, META & RESULT BADGE */}
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] text-brand-muted uppercase min-w-0">
                {m.eventTitle &&
                  (m.eventSlug ? (
                    <Link
                      href={`/e/${encodeURIComponent(m.eventSlug)}`}
                      className="inline-flex items-center gap-1 bg-brand-volt/10 hover:bg-brand-volt/20 text-brand-volt border border-brand-volt/30 px-2 py-0.5 rounded-md font-bold transition-colors max-w-full"
                    >
                      <span className="truncate">{m.eventTitle}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </Link>
                  ) : (
                    <span className="bg-subcard text-foreground border border-border-main px-2 py-0.5 rounded-md font-bold truncate max-w-full">
                      {m.eventTitle}
                    </span>
                  ))}
{/* 
                <span className="text-brand-muted/90">
                  {m.mode}
                  {m.roundLabel ? ` • ${m.roundLabel}` : ""}
                </span> */}

                {m.date && (
                  <span className="inline-flex items-center gap-1 text-brand-muted">
                    <Calendar className="w-3 h-3 shrink-0" />
                    {formatMatchDateWib(m.date)}
                  </span>
                )}
              </div>

              {m.result && (
                <span
                  className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black uppercase tracking-wider shrink-0 ${
                    m.result === "WIN"
                      ? "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/25"
                      : m.result === "DRAW"
                        ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/25"
                        : "bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/25"
                  }`}
                >
                  {m.result}
                </span>
              )}
            </div>

            {/* CENTER + RIGHT: SIMETRIS SCOREBOARD & PLAYER STATS */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 uppercase">
              {/* SCOREBOARD GRID (MOBILE: SYMMETRIC 3-COL | DESKTOP: INLINE) */}
              <div className="grid grid-cols-[1fr_auto_1fr] md:flex items-center gap-2.5 sm:gap-3.5 w-full md:w-auto">
                {/* HOME TEAM */}
                {m.homeTeamSlug ? (
                  <Link
                    href={`/t/${encodeURIComponent(m.homeTeamSlug)}`}
                    className="group flex items-center justify-end md:justify-start gap-2 min-w-0 text-right md:text-left"
                  >
                    <span className="font-bold text-xs sm:text-sm text-foreground group-hover:text-brand-volt underline decoration-border-main group-hover:decoration-brand-volt underline-offset-4 truncate transition-colors">
                      {m.homeTeamName}
                    </span>
                    {homeLogoEl}
                  </Link>
                ) : (
                  <div className="flex items-center justify-end md:justify-start gap-2 min-w-0 text-right md:text-left">
                    <span className="font-bold text-xs sm:text-sm text-foreground truncate">
                      {m.homeTeamName}
                    </span>
                    {homeLogoEl}
                  </div>
                )}

                {/* SCORE PILL */}
                <div className="bg-subcard border border-border-main px-3 py-1 rounded-xl text-brand-volt font-black text-xs sm:text-sm tabular-nums tracking-wider text-center shrink-0 shadow-inner">
                  {m.homeScore} - {m.awayScore}
                </div>

                {/* AWAY TEAM */}
                {m.awayTeamSlug ? (
                  <Link
                    href={`/t/${encodeURIComponent(m.awayTeamSlug)}`}
                    className="group flex items-center justify-start gap-2 min-w-0 text-left"
                  >
                    {awayLogoEl}
                    <span className="font-bold text-xs sm:text-sm text-foreground/90 group-hover:text-brand-volt underline decoration-border-main group-hover:decoration-brand-volt underline-offset-4 truncate transition-colors">
                      {m.awayTeamName}
                    </span>
                  </Link>
                ) : (
                  <div className="flex items-center justify-start gap-2 min-w-0 text-left">
                    {awayLogoEl}
                    <span className="font-bold text-xs sm:text-sm text-brand-muted truncate">
                      {m.awayTeamName}
                    </span>
                  </div>
                )}
              </div>

              {/* PLAYER MATCH CONTRIBUTIONS (ONLY RENDERED IF > 0) */}
              {hasContributions && (
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto border-t md:border-t-0 border-border-main pt-3 md:pt-0 text-[11px] shrink-0">
                  {(m.goals ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 bg-brand-gold/10 text-brand-gold border border-brand-gold/30 px-2.5 py-0.5 rounded-md font-bold">
                      {m.goals} Gol
                    </span>
                  )}
                  {(m.assists ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 bg-brand-volt/10 text-brand-volt border border-brand-volt/30 px-2.5 py-0.5 rounded-md font-bold">
                      {m.assists} Assist
                    </span>
                  )}
                  {(m.saves ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-md font-bold">
                      {m.saves} Save
                    </span>
                  )}
                  {(m.blocks ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 bg-purple-500/10 text-purple-500 dark:text-purple-400 border border-purple-500/30 px-2.5 py-0.5 rounded-md font-bold">
                      {m.blocks} Block
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
