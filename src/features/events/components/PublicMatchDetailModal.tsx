"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Shield,
  ShieldAlert,
  Trophy,
  LucideGoal,
  LucideBrickWall,
  Users,
  X,
} from "lucide-react";
import {
  PublicLineupItem,
  PublicMatchEventItem,
} from "../../matches/api/matchEngineApi";
import { usePublicMatchDetail } from "../../matches//hooks/useMatchEngine";

interface PublicMatchDetailModalProps {
  eventId?: string;
  matchId: string | null;
  initialStatus?: string;
  onClose: () => void;
}

export default function PublicMatchDetailModal({
  eventId,
  matchId,
  initialStatus,
  onClose,
}: PublicMatchDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"TIMELINE" | "LINEUP">("TIMELINE");

  const { data, isLoading } = usePublicMatchDetail(
    eventId,
    matchId,
    initialStatus === "LIVE",
  );

  if (!matchId) return null;

  const match = data?.match;
  const events = data?.events ?? [];
  const homeLineup = data?.homeLineup ?? [];
  const awayLineup = data?.awayLineup ?? [];
  const hasLineups = homeLineup.length > 0 || awayLineup.length > 0;

  const hasScore =
    match?.status === "LIVE" ||
    match?.status === "FINISHED" ||
    (match?.homeScore != null && match?.awayScore != null);

  const renderEventContent = (
    ev: PublicMatchEventItem,
    align: "left" | "right",
  ) => {
    const isRight = align === "right";
    const playerName = ev.scorerName ?? ev.targetName ?? "Pemain";
    const playerSlug = ev.scorerSlug ?? ev.targetSlug;

    const icon = (() => {
      switch (ev.type) {
        case "GOAL":
          return (
            <span className="px-1.5 py-0.5 rounded bg-brand-volt/15 text-brand-volt text-[9px] font-black uppercase shrink-0">
              Goal
            </span>
          );
        case "OWN_GOAL":
          return (
            <span className="px-1 py-0.5 rounded bg-red-500/20 text-red-400 text-[9px] font-black shrink-0">
              OG
            </span>
          );
        case "CARD":
          return (
            <span
              className={`w-2.5 h-3.5 rounded-xs shrink-0 ${
                ev.cardType === "RED" ? "bg-red-500" : "bg-yellow-400"
              }`}
            />
          );
        case "SAVE":
          return <Shield className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
        case "BLOCK":
          return (
            <ShieldAlert className="w-3.5 h-3.5 text-purple-400 shrink-0" />
          );
      }
    })();

    const subLabel = (() => {
      if (ev.type === "GOAL" && ev.assistName) {
        return `Ast: ${ev.assistName}`;
      }
      if (ev.type === "OWN_GOAL") return "Own Goal";
      if (ev.type === "SAVE") return "Save";
      if (ev.type === "BLOCK") return "Block";
      return null;
    })();

    return (
      <div
        className={`flex items-center gap-2 min-w-0 ${
          isRight ? "justify-end text-right" : "justify-start text-left"
        }`}
      >
        {!isRight && icon}
        <div className="min-w-0">
          {playerSlug ? (
            <Link
              href={`/p/${playerSlug}`}
              onClick={onClose}
              className="font-black text-[11px] text-foreground uppercase truncate block hover:text-brand-volt transition-colors"
            >
              {playerName}
            </Link>
          ) : (
            <p className="font-black text-[11px] text-foreground uppercase truncate">
              {playerName}
            </p>
          )}
          {subLabel && (
            <p className="text-[10px] text-brand-muted truncate">{subLabel}</p>
          )}
        </div>
        {isRight && icon}
      </div>
    );
  };

  const renderLineupColumn = (title: string, list: PublicLineupItem[]) => (
    <div className="bg-subcard border border-border-main rounded-2xl p-3 space-y-2">
      <p className="font-black text-[10px] text-brand-volt uppercase truncate border-b border-border-main pb-1.5">
        {title} ({list.length})
      </p>
      {list.length === 0 ? (
        <p className="text-[10px] text-brand-muted py-2">Belum ada lineup.</p>
      ) : (
        <div className="space-y-1.5">
          {list.map((p) => (
            <div
              key={p.id ?? p.playerId}
              className="flex items-center justify-between gap-1.5 text-[11px]"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded bg-card border border-border-main flex items-center justify-center text-[9px] font-black text-brand-volt shrink-0">
                  {p.jerseyNumber ?? "-"}
                </span>
                {p.playerSlug ? (
                  <Link
                    href={`/p/${p.playerSlug}`}
                    onClick={onClose}
                    className="font-bold text-foreground uppercase truncate hover:text-brand-volt"
                  >
                    {p.playerName}
                  </Link>
                ) : (
                  <span className="font-bold text-foreground uppercase truncate">
                    {p.playerName}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-bold text-brand-muted shrink-0">
                {p.position}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-3 font-mono text-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card border border-border-main rounded-3xl overflow-hidden shadow-2xl max-h-[88vh] flex flex-col"
      >
        {/* TOP HEADER */}
        <div className="px-5 py-3.5 border-b border-border-main flex items-center justify-between gap-2 bg-subcard/60">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-black text-[10px] text-brand-volt uppercase truncate">
              {match
                ? `#${match.matchNumber} • ${match.round}`
                : "DETAIL PERTANDINGAN"}
            </span>
            {match?.isVerifiedStats && (
              <span className="px-1.5 py-0.5 rounded bg-brand-volt/15 text-brand-volt text-[9px] font-black uppercase inline-flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5" /> VERIFIED
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-card border border-border-main text-brand-muted hover:text-foreground cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BODY */}
        {isLoading || !match ? (
          <div className="py-16 flex flex-col items-center justify-center text-brand-volt space-y-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-[11px] font-bold uppercase">
              MEMUAT DATA PERTANDINGAN...
            </span>
          </div>
        ) : (
          <div className="p-5 overflow-y-auto space-y-5">
            {/* SCOREBOARD */}
            <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-center">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                    match.status === "LIVE"
                      ? "bg-brand-volt/20 text-brand-volt animate-pulse"
                      : match.status === "FINISHED"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-card text-brand-muted border border-border-main"
                  }`}
                >
                  {match.status === "FINISHED"
                    ? "FULL TIME"
                    : match.status === "LIVE"
                      ? `LIVE`
                      : match.time
                        ? `${match.time} WIB`
                        : "SCHEDULED"}
                </span>
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                {/* HOME TEAM */}
                <div className="flex flex-col items-center text-center gap-1.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-card border border-border-main flex items-center justify-center font-black text-xs text-brand-volt overflow-hidden">
                    {match.homeTeamLogo ? (
                      <img
                        src={match.homeTeamLogo}
                        alt={match.homeTeamName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      match.homeTeamName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  {match.homeTeamSlug && match.homeTeamType !== 'CUSTOM_TEMP' ? (
                    <Link
                      href={`/t/${match.homeTeamSlug}`}
                      onClick={onClose}
                      className="font-black text-xs text-foreground uppercase line-clamp-2 hover:text-brand-volt"
                    >
                      {match.homeTeamName}
                    </Link>
                  ) : (
                    <p className="font-black text-xs text-foreground uppercase line-clamp-2">
                      {match.homeTeamName}
                    </p>
                  )}
                </div>

                {/* SCORE */}
                <div className="px-4 py-2 rounded-2xl bg-card border border-brand-volt/30 flex items-center gap-2.5">
                  {hasScore ? (
                    <>
                      <span className="text-2xl font-black text-brand-volt">
                        {match.homeScore ?? 0}
                      </span>
                      <span className="text-brand-muted font-black">:</span>
                      <span className="text-2xl font-black text-brand-volt">
                        {match.awayScore ?? 0}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs font-black text-brand-muted px-2">
                      VS
                    </span>
                  )}
                </div>

                {/* AWAY TEAM */}
                <div className="flex flex-col items-center text-center gap-1.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-card border border-border-main flex items-center justify-center font-black text-xs text-brand-volt overflow-hidden">
                    {match.awayTeamLogo ? (
                      <img
                        src={match.awayTeamLogo}
                        alt={match.awayTeamName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      match.awayTeamName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  {match.awayTeamSlug && match.awayTeamType !== 'CUSTOM_TEMP' ? (
                    <Link
                      href={`/t/${match.awayTeamSlug}`}
                      onClick={onClose}
                      className="font-black text-xs text-foreground uppercase line-clamp-2 hover:text-brand-volt"
                    >
                      {match.awayTeamName}
                    </Link>
                  ) : (
                    <p className="font-black text-xs text-foreground uppercase line-clamp-2">
                      {match.awayTeamName}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* SUB-TAB (MUNCUL JIKA ADA LINEUP) */}
            {hasLineups && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("TIMELINE")}
                  className={`py-2 rounded-xl font-black text-[10px] uppercase border cursor-pointer ${
                    activeTab === "TIMELINE"
                      ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                      : "bg-subcard text-brand-muted border-border-main"
                  }`}
                >
                  TIMELINE ({events.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("LINEUP")}
                  className={`py-2 rounded-xl font-black text-[10px] uppercase border flex items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "LINEUP"
                      ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                      : "bg-subcard text-brand-muted border-border-main"
                  }`}
                >
                  <Users className="w-3 h-3" /> LINEUP PEMAIN
                </button>
              </div>
            )}

            {/* KONTEN TIMELINE ATAU LINEUP */}
            {activeTab === "LINEUP" && hasLineups ? (
              <div className="grid grid-cols-2 gap-2.5">
                {renderLineupColumn(match.homeTeamName, homeLineup)}
                {renderLineupColumn(match.awayTeamName, awayLineup)}
              </div>
            ) : events.length === 0 ? (
              <div className="py-8 px-4 text-center bg-subcard rounded-2xl border border-dashed border-border-main space-y-1.5">
                <p className="font-black text-foreground uppercase text-[11px]">
                  {match.status === "SCHEDULED"
                    ? "PERTANDINGAN BELUM DIMULAI"
                    : !match.isVerifiedStats
                      ? "MODE SKOR CEPAT (TANPA LOG PEMAIN)"
                      : "BELUM ADA KEJADIAN TERCATAT"}
                </p>
                <p className="text-[10px] text-brand-muted">
                  {match.status === "SCHEDULED"
                    ? "Catatan gol, assist, dan kartu akan tampil saat pertandingan berlangsung."
                    : !match.isVerifiedStats
                      ? "Penyelenggara mencatat skor akhir tanpa detail pencetak gol."
                      : "Belum ada gol, penyelamatan, maupun kartu yang tercatat di laga ini."}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {events.map((ev) => {
                  // Own Goal ditampilkan di sisi tim yang mendapat keuntungan gol
                  const displaySide =
                    ev.type === "OWN_GOAL"
                      ? ev.teamSide === "HOME"
                        ? "AWAY"
                        : "HOME"
                      : ev.teamSide;

                  return (
                    <div
                      key={ev.id}
                      className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 bg-subcard border border-border-main rounded-xl px-3 py-2"
                    >
                      <div>
                        {displaySide === "HOME"
                          ? renderEventContent(ev, "left")
                          : null}
                      </div>

                      <span className="px-2 py-0.5 rounded-lg bg-card border border-border-main text-[10px] font-black text-brand-volt">
                        {ev.minute}&apos;
                      </span>

                      <div>
                        {displaySide === "AWAY"
                          ? renderEventContent(ev, "right")
                          : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
