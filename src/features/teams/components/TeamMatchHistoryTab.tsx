"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  MapPin,
  Shield,
  Swords,
  Trophy,
  BadgeCheck,
} from "lucide-react";
import { useTeamMatches } from "../hooks/useTeams";
import {
  MatchOutcomeFilter,
  TeamMatchHistoryItem,
} from "../types/team-detail.types";
import { formatMatchDateWib } from "@/utils/dateFormat";

interface TeamMatchHistoryTabProps {
  mode?: "HISTORY" | "UPCOMING";
  slug: string;
  teamName: string;
  teamShortCode: string;
  teamLogoUrl?: string | null;
  statsSummary?: {
    totalMatches: number;
    wins: number;
    draws: number;
    losses: number;
  };
}

const FILTER_OPTIONS: { id: MatchOutcomeFilter; label: string }[] = [
  { id: "ALL", label: "SEMUA" },
  { id: "WIN", label: "MENANG (W)" },
  { id: "DRAW", label: "SERI (D)" },
  { id: "LOSS", label: "KALAH (L)" },
];

export function TeamMatchHistoryTab({
  mode = "HISTORY",
  slug,
  teamName,
  teamShortCode,
  teamLogoUrl,
  statsSummary,
}: TeamMatchHistoryTabProps) {
  const [resultFilter, setResultFilter] = useState<MatchOutcomeFilter>("ALL");
  const [page, setPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const isUpcoming = mode === "UPCOMING";
  const statusParam = isUpcoming ? "SCHEDULED,LIVE" : "FINISHED";
  const effectiveResultFilter = isUpcoming ? "ALL" : resultFilter;

  const { data, isLoading, isError, refetch } = useTeamMatches(
    slug,
    effectiveResultFilter,
    page,
    8,
    statusParam,
  );

  const matches = data?.items ?? [];
  const meta = data?.meta;

  const handleChangeFilter = (next: MatchOutcomeFilter) => {
    setResultFilter(next);
    setPage(1);
  };

  const toggleExpand = (matchId: string) => {
    setExpandedIds((prev) => ({ ...prev, [matchId]: !prev[matchId] }));
  };

  const getEventBadge = (ev: { type: string; cardType?: string | null }) => {
    switch (ev.type) {
      case "GOAL":
        return {
          label: "GOL",
          cls: "bg-brand-volt/15 text-brand-volt border-brand-volt/40",
        };
      case "OWN_GOAL":
        return {
          label: "OG",
          cls: "bg-rose-500/15 text-rose-400 border-rose-500/40",
        };
      case "SAVE":
        return {
          label: "SAVE",
          cls: "bg-sky-500/15 text-sky-400 border-sky-500/40",
        };
      case "BLOCK":
        return {
          label: "BLOCK",
          cls: "bg-indigo-500/15 text-indigo-400 border-indigo-500/40",
        };
      case "CARD": {
        const card = String(ev.cardType || "").toUpperCase();
        if (card === "RED") {
          return {
            label: "RED",
            cls: "bg-red-500/20 text-red-400 border-red-500/50",
          };
        }
        if (card === "SECOND_YELLOW" || card === "YELLOW_RED") {
          return {
            label: "2x YEL",
            cls: "bg-orange-500/20 text-orange-400 border-orange-500/50",
          };
        }
        return {
          label: "YELLOW",
          cls: "bg-amber-400/20 text-amber-300 border-amber-400/50",
        };
      }
      default:
        return {
          label: ev.type,
          cls: "bg-subcard text-brand-muted border-border-main",
        };
    }
  };

  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 shadow-xl space-y-6 animate-fade-in">
      {/* HEADER & FILTER BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border-main pb-5">
        <div>
          <h2 className="text-lg font-black text-foreground uppercase tracking-wider">
            {isUpcoming ? "JADWAL PERTANDINGAN" : "RIWAYAT PERTANDINGAN"}
          </h2>
          <p className="text-xs text-brand-muted font-mono mt-0.5">
            {isUpcoming
              ? `Jadwal laga mendatang dan pertandingan berlangsung ${teamName}.`
              : `Rekam jejak resmi pertandingan, skor akhir, dan pencetak gol ${teamName}.`}
          </p>
        </div>

        {/* FILTER CHIPS */}
        {!isUpcoming && (
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            {FILTER_OPTIONS.map((opt) => {
              const active = resultFilter === opt.id;
              const count =
                opt.id === "ALL"
                  ? statsSummary?.totalMatches
                  : opt.id === "WIN"
                    ? statsSummary?.wins
                    : opt.id === "DRAW"
                      ? statsSummary?.draws
                      : statsSummary?.losses;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChangeFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                      : "bg-subcard text-brand-muted border-border-main hover:text-foreground"
                  }`}
                >
                  <span>{opt.label}</span>
                  {typeof count === "number" && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        active
                          ? "bg-black/15 text-btn-volt-text"
                          : "bg-card text-foreground"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* LOADING STATE */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 bg-subcard border border-border-main rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center font-mono text-xs space-y-3">
          <p className="text-red-500 dark:text-red-400 font-bold">
            Gagal memuat riwayat pertandingan tim.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-xl bg-subcard border border-border-main text-foreground font-bold hover:border-brand-volt transition-colors cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-subcard border border-border-main rounded-2xl p-10 text-center font-mono text-xs text-brand-muted space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-card border border-border-main flex items-center justify-center mx-auto text-brand-muted">
            <Swords className="w-6 h-6" />
          </div>
          <p className="font-bold text-foreground uppercase text-sm">
            {isUpcoming
              ? "BELUM ADA JADWAL PERTANDINGAN"
              : "BELUM ADA RIWAYAT PERTANDINGAN"}
          </p>
          <p className="text-[11px] text-brand-muted max-w-md mx-auto">
            {isUpcoming
              ? "Jadwal pertandingan dari event atau sparring berikutnya akan otomatis muncul di sini."
              : resultFilter === "ALL"
                ? "Pertandingan yang sudah dimainkan pada event atau sparring KastaBola akan otomatis tercatat di sini."
                : "Tidak ada pertandingan dengan filter hasil tersebut."}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {matches.map((match: TeamMatchHistoryItem) => {
            const outcomeBadge =
              match.outcome === "WIN"
                ? {
                    label: "W • MENANG",
                    cls: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
                  }
                : match.outcome === "LOSS"
                  ? {
                      label: "L • KALAH",
                      cls: "bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/30",
                    }
                  : match.outcome === "DRAW"
                    ? {
                        label: "D • SERI",
                        cls: "bg-brand-gold/10 text-brand-gold border-brand-gold/30",
                      }
                    : match.outcome === "LIVE"
                      ? {
                          label: "LIVE",
                          cls: "bg-brand-volt/15 text-brand-volt border-brand-volt/40 animate-pulse",
                        }
                      : {
                          label: "JADWAL",
                          cls: "bg-card text-brand-muted border-border-main",
                        };

            const goalEvents = match.teamEvents.filter(
              (ev) =>
                ev.type === "GOAL" ||
                ev.type === "PENALTY_GOAL" ||
                ev.type === "OWN_GOAL",
            );

            const isExpanded = Boolean(expandedIds[match.id]);

            // Ringkasan default: hanya gol milik tim kita
            const myGoalEvents = match.teamEvents.filter(
              (ev) =>
                (ev.isMyTeam ?? true) &&
                (ev.type === "GOAL" ||
                  ev.type === "PENALTY_GOAL" ||
                  ev.type === "OWN_GOAL"),
            );

            // Semua event terurut berdasarkan menit untuk panel detail
            const allSortedEvents = [...match.teamEvents].sort(
              (a, b) => a.minute - b.minute,
            );

            return (
              <div
                key={match.id}
                className="bg-subcard border border-border-main hover:border-brand-volt/40 rounded-2xl p-4 sm:p-5 transition-all space-y-4"
              >
                {/* TOP META: EVENT / ROUND / TANGGAL / OUTCOME */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-main/60 pb-3 font-mono text-[10px] sm:text-[11px]">
                  <div className="flex flex-wrap items-center gap-2 text-brand-muted">
                    {match.event?.slug ? (
                      <Link
                        href={`/e/${match.event.slug}`}
                        className="inline-flex items-center gap-1 text-brand-volt font-bold hover:underline"
                      >
                        {/* <Trophy className="w-3 h-3" /> */}
                        <span>{match.event.title}</span>
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-foreground font-bold uppercase">
                        {/* <Swords className="w-3 h-3 text-brand-gold" /> */}
                        <span>{match.mode}</span>
                      </span>
                    )}

                    <span>•</span>
                    <span className="uppercase font-bold text-foreground/80">
                      {match.roundLabel}
                    </span>

                    <span className="hidden sm:inline">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatMatchDateWib(match.playedAt)}
                    </span>

                    {match.kickoffTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {match.kickoffTime}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {match.isVerifiedStats && (
                      <span
                        title="Statistik Terverifikasi Official"
                        className="inline-flex items-center gap-1 text-brand-volt text-[10px] font-bold"
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">VERIFIED</span>
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-black text-[10px] border ${outcomeBadge.cls}`}
                    >
                      {outcomeBadge.label}
                    </span>
                  </div>
                </div>

                {/* SCOREBOARD ROW: HOME KIRI - SKOR TENGAH - AWAY KANAN */}
                {(() => {
                  const homeSide = match.isHome
                    ? {
                        name: teamName,
                        shortCode: teamShortCode,
                        logoUrl: teamLogoUrl,
                        slug: null as string | null,
                        score: match.myScore,
                        penalty: match.myPenaltyScore,
                        isOurTeam: true,
                      }
                    : {
                        name: match.opponent.name,
                        shortCode: match.opponent.shortCode,
                        logoUrl: match.opponent.logoUrl,
                        slug: match.opponent.publicSlug,
                        teamType: match.opponent.teamType,
                        score: match.opponentScore,
                        penalty: match.opponentPenaltyScore,
                        isOurTeam: false,
                      };

                  const awaySide = match.isHome
                    ? {
                        name: match.opponent.name,
                        shortCode: match.opponent.shortCode,
                        logoUrl: match.opponent.logoUrl,
                        slug: match.opponent.publicSlug,
                        score: match.opponentScore,
                        teamType: match.opponent.teamType,
                        penalty: match.opponentPenaltyScore,
                        isOurTeam: false,
                      }
                    : {
                        name: teamName,
                        shortCode: teamShortCode,
                        logoUrl: teamLogoUrl,
                        slug: null as string | null,
                        score: match.myScore,
                        penalty: match.myPenaltyScore,
                        isOurTeam: true,
                      };

                  return (
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
                      {/* HOME TEAM (SELALU KIRI) */}
                      <div className="flex items-center justify-end gap-2.5 sm:gap-3 min-w-0 text-right">
                        <div className="min-w-0">
                          {homeSide.slug && homeSide.teamType === 'OFFICIAL' ? (
                            <Link
                              href={`/t/${homeSide.slug}`}
                              className="font-black text-xs sm:text-base uppercase text-foreground hover:text-brand-volt transition-colors truncate block"
                            >
                              {homeSide.name}
                            </Link>
                          ) : (
                            <p className="font-black text-xs sm:text-base uppercase text-foreground truncate">
                              {homeSide.name}
                            </p>
                          )}
                          <span className="font-mono text-[10px] text-brand-muted uppercase">
                            HOME ({homeSide.shortCode})
                          </span>
                        </div>

                        <div
                          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-card border flex items-center justify-center font-mono font-black text-xs overflow-hidden shrink-0 ${
                            homeSide.isOurTeam
                              ? "border-brand-volt/40 text-brand-volt"
                              : "border-border-main text-foreground"
                          }`}
                        >
                          {homeSide.logoUrl ? (
                            <img
                              src={homeSide.logoUrl}
                              alt={homeSide.name}
                              className="w-full h-full object-cover"
                            />
                          ) : homeSide.isOurTeam ? (
                            homeSide.shortCode
                          ) : (
                            <Shield className="w-4 h-4 text-brand-muted" />
                          )}
                        </div>
                      </div>

                      {/* SKOR TENGAH (HOME SCORE - AWAY SCORE) */}
                      <div className="px-3.5 sm:px-5 py-2 rounded-2xl bg-card border border-border-main text-center min-w-[92px] sm:min-w-[116px]">
                        {match.status === "SCHEDULED" ? (
                          <span className="font-mono font-black text-xs sm:text-sm text-brand-gold">
                            VS
                          </span>
                        ) : (
                          <>
                            <div className="font-mono font-black text-lg sm:text-2xl tracking-wider tabular-nums text-foreground">
                              <span>{homeSide.score}</span>
                              <span className="text-brand-muted mx-1.5">-</span>
                              <span>{awaySide.score}</span>
                            </div>
                            {homeSide.penalty !== null &&
                              awaySide.penalty !== null && (
                                <div className="font-mono text-[10px] text-brand-gold font-bold">
                                  PEN ({homeSide.penalty} - {awaySide.penalty})
                                </div>
                              )}
                          </>
                        )}
                      </div>

                      {/* AWAY TEAM (SELALU KANAN) */}
                      <div className="flex items-center justify-start gap-2.5 sm:gap-3 min-w-0 text-left">
                        <div
                          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-card border flex items-center justify-center font-mono font-black text-xs overflow-hidden shrink-0 ${
                            awaySide.isOurTeam
                              ? "border-brand-volt/40 text-brand-volt"
                              : "border-border-main text-foreground"
                          }`}
                        >
                          {awaySide.logoUrl ? (
                            <img
                              src={awaySide.logoUrl}
                              alt={awaySide.name}
                              className="w-full h-full object-cover"
                            />
                          ) : awaySide.isOurTeam ? (
                            awaySide.shortCode
                          ) : (
                            <Shield className="w-4 h-4 text-brand-muted" />
                          )}
                        </div>

                        <div className="min-w-0">
                          {awaySide.slug && awaySide.teamType === 'OFFICIAL' ? (
                            <Link
                              href={`/t/${awaySide.slug}`}
                              className="font-black text-xs sm:text-base uppercase text-foreground hover:text-brand-volt transition-colors truncate block"
                            >
                              {awaySide.name}
                            </Link>
                          ) : (
                            <p className="font-black text-xs sm:text-base uppercase text-foreground truncate">
                              {awaySide.name}
                            </p>
                          )}
                          <span className="font-mono text-[10px] text-brand-muted uppercase">
                            AWAY ({awaySide.shortCode})
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* FOOTER: VENUE & PENCETAK GOL TIM */}
                {(match.venueName ||
                  myGoalEvents.length > 0 ||
                  allSortedEvents.length > 0) && (
                  <div className="pt-2.5 border-t border-border-main/60 space-y-3 font-mono text-[11px] text-brand-muted">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      {/* VENUE */}
                      {match.venueName ? (
                        <div className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                          <span className="truncate">
                            {match.venueName}
                            {match.pitchName ? ` (${match.pitchName})` : ""}
                          </span>
                        </div>
                      ) : (
                        <div />
                      )}

                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
                        {/* RINGKASAN GOAL SAAT COLLAPSED */}
                        {!isExpanded && myGoalEvents.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {myGoalEvents.map((g) => (
                              <span
                                key={g.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-card border border-border-main text-foreground text-[10px]"
                              >
                                <span className="text-brand-volt text-[10px] font-bold">
                                  GOAL
                                </span>
                                <span className="font-bold">
                                  {g.scorerName || "Gol"}
                                </span>
                                <span className="text-brand-muted">
                                  {g.minute}&apos;
                                </span>
                                {g.type === "OWN_GOAL" && (
                                  <span className="text-red-400 font-bold">
                                    (OG)
                                  </span>
                                )}
                                {g.type === "PENALTY_GOAL" && (
                                  <span className="text-brand-gold font-bold">
                                    (P)
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* TOMBOL LIHAT DETAIL (MUNCUL JIKA ADA EVENT) */}
                        {allSortedEvents.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(match.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card border border-border-main hover:border-brand-volt/50 text-foreground text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                          >
                            <span>
                              {isExpanded
                                ? "Tutup Detail"
                                : `Lihat Detail (${allSortedEvents.length})`}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-brand-volt" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-brand-volt" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* EXPANDED PANEL: SEMUA EVENT LAGA (GOAL, ASSIST, KARTU, DLL) */}
                    {isExpanded && allSortedEvents.length > 0 && (
                      <div className="bg-card/80 border border-border-main rounded-xl p-3 sm:p-4 space-y-2 animate-fade-in">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-brand-muted pb-1.5 border-b border-border-main/60">
                          <span>TIMELINE KEJADIAN LAGA</span>
                          <span>{allSortedEvents.length} EVENT</span>
                        </div>

                        <div className="divide-y divide-border-main/40">
                          {allSortedEvents.map((ev) => {
                            const badge = getEventBadge(ev);
                            const playerName =
                              ev.targetName || ev.scorerName || "Pemain";
                            const isOpponentEvent = ev.isMyTeam === false;

                            // Posisi tim saat ini di header card (kiri = Home, kanan = Away)
                            const isHomeTeamCard = Boolean(match.isHome);
                            const isLeftSide = isHomeTeamCard
                              ? !isOpponentEvent
                              : isOpponentEvent;

                            const eventTeamName = isOpponentEvent
                              ? match.opponent.name
                              : teamName;
                            const eventTeamLogo = isOpponentEvent
                              ? match.opponent.logoUrl
                              : teamLogoUrl;

                            const subText =
                              ev.type === "GOAL" && ev.assistName
                                ? `(Assist: ${ev.assistName})`
                                : ev.type === "OWN_GOAL"
                                  ? "(Bunuh Diri)"
                                  : ev.type === "SAVE"
                                    ? "(Save GK)"
                                    : ev.type === "BLOCK"
                                      ? "(Blok Bertahan)"
                                      : null;

                            const renderTeamAvatar = () => (
                              <div
                                title={eventTeamName}
                                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center overflow-hidden shrink-0 border ${
                                  isOpponentEvent
                                    ? "bg-subcard border-border-main text-brand-muted"
                                    : "bg-card border-brand-volt/50 text-brand-volt ring-1 ring-brand-volt/20"
                                }`}
                              >
                                {eventTeamLogo ? (
                                  <img
                                    src={eventTeamLogo}
                                    alt={eventTeamName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Shield className="w-3 h-3" />
                                )}
                              </div>
                            );

                            return (
                              <div
                                key={ev.id}
                                className="py-2 first:pt-1 last:pb-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[11px]"
                              >
                                {/* KOLOM KIRI (HOME) */}
                                <div className="flex items-center justify-start gap-1.5 sm:gap-2 min-w-0">
                                  {isLeftSide && (
                                    <>
                                      {renderTeamAvatar()}
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-black border shrink-0 ${badge.cls}`}
                                      >
                                        {badge.label}
                                      </span>
                                      <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
                                        <span className="font-bold text-foreground truncate">
                                          {playerName}
                                        </span>
                                        {subText && (
                                          <span className="text-brand-muted text-[10px] truncate">
                                            {subText}
                                          </span>
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div>

                                {/* POROS TENGAH (MENIT) */}
                                <span className="px-2 py-0.5 rounded-full bg-subcard border border-border-main/60 font-black text-[10px] text-foreground tabular-nums shrink-0 text-center">
                                  {ev.minute}&apos;
                                </span>

                                {/* KOLOM KANAN (AWAY) */}
                                <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0 text-right">
                                  {!isLeftSide && (
                                    <>
                                      <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-end sm:gap-1.5">
                                        {subText && (
                                          <span className="text-brand-muted text-[10px] truncate order-2 sm:order-1">
                                            {subText}
                                          </span>
                                        )}
                                        <span className="font-bold text-foreground truncate order-1 sm:order-2">
                                          {playerName}
                                        </span>
                                      </div>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-black border shrink-0 ${badge.cls}`}
                                      >
                                        {badge.label}
                                      </span>
                                      {renderTeamAvatar()}
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* PAGINATION */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-border-main font-mono text-xs">
          <span className="text-brand-muted">
            Halaman <strong className="text-foreground">{meta.page}</strong>{" "}
            dari <strong className="text-foreground">{meta.totalPages}</strong>{" "}
            ({meta.totalItems} laga)
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl bg-subcard border border-border-main text-foreground hover:border-brand-volt disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!meta.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
              className="p-2 rounded-xl bg-subcard border border-border-main text-foreground hover:border-brand-volt disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
