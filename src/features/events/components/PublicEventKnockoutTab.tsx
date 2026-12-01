"use client";

import React, { useState } from "react";
import { Crown, Loader2, Shield, Trophy } from "lucide-react";
import { KnockoutMatchNode } from "../api/knockoutApi";
import { useEventKnockoutBracket } from "../hooks/useEventKnockoutBracket";
import PublicMatchDetailModal from "./PublicMatchDetailModal";

interface PublicEventKnockoutTabProps {
  eventId?: string;
}

export default function PublicEventKnockoutTab({
  eventId,
}: PublicEventKnockoutTabProps) {
  const { data, isLoading } = useEventKnockoutBracket(eventId);
  const [selectedMatch, setSelectedMatch] = useState<{
    id: string;
    status: string;
  } | null>(null);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto mt-6 bg-card border border-border-main rounded-3xl p-12 flex flex-col items-center justify-center text-brand-volt font-mono space-y-2">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-[11px] font-bold uppercase">
          MEMUAT BAGAN BABAK GUGUR...
        </span>
      </div>
    );
  }

  if (!data || !data.hasKnockoutStage) {
    return null;
  }

  const { semifinals, thirdPlace, grandFinal, champion, eventName } = data;

  const renderStatusPill = (node: KnockoutMatchNode) => {
    if (node.status === "FINISHED") {
      return (
        <span className="text-[10px] font-black text-emerald-400 uppercase">
          FT
        </span>
      );
    }
    if (node.status === "LIVE") {
      return (
        <span className="px-2 py-0.5 rounded bg-brand-volt/20 text-brand-volt text-[9px] font-black uppercase animate-pulse">
          LIVE
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold text-brand-gold uppercase">
        {node.time ? `${node.time} WIB` : "SCHEDULED"}
      </span>
    );
  };

  const renderSemifinalCard = (node: KnockoutMatchNode) => {
    const showScore =
      node.status === "LIVE" ||
      node.status === "FINISHED" ||
      (node.homeScore != null && node.awayScore != null);

    const isHomeWinner =
      node.status === "FINISHED" && node.winnerTeamId === node.homeTeamId;
    const isAwayWinner =
      node.status === "FINISHED" && node.winnerTeamId === node.awayTeamId;

    return (
      <div
        key={node.id}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedMatch({ id: node.id, status: node.status })}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setSelectedMatch({ id: node.id, status: node.status });
          }
        }}
        className={`bg-subcard border rounded-2xl p-4 space-y-3 transition-all cursor-pointer group ${
          node.status === "LIVE"
            ? "border-brand-volt/60 shadow-lg shadow-brand-volt/5"
            : "border-border-main hover:border-brand-volt/50"
        }`}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-bold text-brand-muted uppercase">
            {node.stageLabel} • MATCH #{node.matchNumber}
          </span>
          {renderStatusPill(node)}
        </div>

        <div className="space-y-2">
          {/* HOME ROW */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`font-black text-xs uppercase truncate ${
                  isHomeWinner || node.status !== "FINISHED"
                    ? "text-foreground"
                    : "text-brand-muted"
                }`}
              >
                {node.homeTeamName}
              </span>
            </div>
            <span
              className={`font-black text-sm shrink-0 ${
                isHomeWinner || node.status === "LIVE"
                  ? "text-brand-volt"
                  : "text-brand-muted"
              }`}
            >
              {showScore ? (node.homeScore ?? 0) : "-"}
            </span>
          </div>

          {/* AWAY ROW */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`font-black text-xs uppercase truncate ${
                  isAwayWinner || node.status !== "FINISHED"
                    ? "text-foreground"
                    : "text-brand-muted"
                }`}
              >
                {node.awayTeamName}
              </span>
            </div>
            <span
              className={`font-black text-sm shrink-0 ${
                isAwayWinner || node.status === "LIVE"
                  ? "text-brand-volt"
                  : "text-brand-muted"
              }`}
            >
              {showScore ? (node.awayScore ?? 0) : "-"}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto mt-6 space-y-6 font-mono text-xs">
      <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-8 space-y-6 shadow-2xl">
        {/* TOP HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h2 className="font-black text-sm sm:text-base text-brand-volt uppercase tracking-wider">
              BAGAN BABAK GUGUR &amp; GRAND FINAL
            </h2>
            <p className="text-[11px] text-brand-muted mt-0.5">
              Bagan eliminasi tim yang berhasil lolos dari penyisihan Klasemen
              Grup.
            </p>
          </div>
        </div>

        {/* CHAMPION HIGHLIGHT (MUNCUL SAAT GRAND FINAL SELESAI) */}
        {champion && (
          <div className="bg-gradient-to-r from-brand-volt/20 via-brand-gold/15 to-subcard border border-brand-volt/50 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* LOGO CHAMPION ROUNDED-FULL + CROWN BADGE */}
              <div className="relative shrink-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-background border-2 border-brand-volt ring-2 ring-brand-gold/40 flex items-center justify-center overflow-hidden shadow-lg">
                  {champion.teamLogo ? (
                    <img
                      src={champion.teamLogo}
                      alt={champion.teamName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Shield className="w-6 h-6 text-brand-volt" />
                  )}
                </div>

                <span
                  title="Juara Turnamen"
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center border-2 border-subcard shadow"
                >
                  <Crown className="w-3 h-3 stroke-[2.5]" />
                </span>
              </div>

              <div className="min-w-0 space-y-0.5">
                <span className="text-[10px] font-black text-brand-volt uppercase tracking-widest block">
                  CHAMPION • JUARA TURNAMEN
                </span>
                <p className="font-black text-base sm:text-lg text-foreground uppercase truncate">
                  {champion.teamName}
                </p>
                <p className="text-[10px] text-brand-muted uppercase tabular-nums">
                  Skor Final: {champion.finalScore}
                </p>
              </div>
            </div>

            <Trophy className="w-8 h-8 text-brand-gold shrink-0 hidden sm:block" />
          </div>
        )}

        {/* BRACKET GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1.15fr] gap-5 items-center">
          {/* STAGE 1: SEMIFINAL */}
          <div className="space-y-3">
            <p className="text-[11px] font-black text-brand-muted uppercase tracking-wider">
              STAGE 1: SEMIFINAL
            </p>
            <div className="space-y-3">
              {semifinals.map((sf) => renderSemifinalCard(sf))}
            </div>
          </div>

          {/* CONNECTOR LINE (DESKTOP) */}
          {grandFinal && semifinals.length > 0 && (
            <div className="hidden lg:flex flex-col items-center justify-center h-44 w-8">
              <div className="w-full h-full border-y-2 border-r-2 border-border-main rounded-r-2xl relative">
                <div className="w-4 h-0.5 bg-brand-volt/60 absolute right-[-16px] top-1/2 -translate-y-1/2" />
              </div>
            </div>
          )}

          {/* STAGE 2: GRAND FINAL (+ OPTIONAL 3RD PLACE) */}
          <div className="space-y-4">
            {grandFinal && (
              <div className="space-y-3">
                <p className="text-[11px] font-black text-brand-volt uppercase tracking-wider">
                  STAGE 2: GRAND FINAL
                </p>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedMatch({
                      id: grandFinal.id,
                      status: grandFinal.status,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedMatch({
                        id: grandFinal.id,
                        status: grandFinal.status,
                      });
                    }
                  }}
                  className="bg-subcard border-2 border-brand-volt/60 hover:border-brand-volt rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl shadow-brand-volt/5 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between border-b border-border-main pb-3">
                    <span className="font-black text-[11px] text-brand-volt uppercase tracking-wider">
                      GRAND FINAL • MATCH #{grandFinal.matchNumber}
                    </span>
                    {renderStatusPill(grandFinal)}
                  </div>

                  {/* FINALIST VS FINALIST DENGAN LOGO */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
                    {/* HOME FINALIST */}
                    <div className="flex flex-col items-center text-center gap-2 min-w-0">
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-background border-2 flex items-center justify-center overflow-hidden shadow-md shrink-0 ${
                          grandFinal.winnerTeamId === grandFinal.homeTeamId
                            ? "border-brand-volt ring-2 ring-brand-volt/30"
                            : "border-border-main"
                        }`}
                      >
                        {grandFinal.homeTeamLogo ? (
                          <img
                            src={grandFinal.homeTeamLogo}
                            alt={grandFinal.homeTeamName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Shield className="w-5 h-5 text-brand-muted" />
                        )}
                      </div>

                      <p
                        className={`font-black text-xs sm:text-sm uppercase line-clamp-2 ${
                          grandFinal.winnerTeamId === grandFinal.homeTeamId
                            ? "text-brand-volt"
                            : "text-foreground"
                        }`}
                      >
                        {grandFinal.homeTeamName}
                      </p>
                    </div>

                    {/* SKOR / VS */}
                    <div className="px-3.5 py-1.5 rounded-xl bg-card border border-brand-volt/40 flex items-center gap-2 shrink-0 tabular-nums">
                      {grandFinal.status === "LIVE" ||
                      grandFinal.status === "FINISHED" ? (
                        <>
                          <span className="font-black text-base text-brand-volt">
                            {grandFinal.homeScore ?? 0}
                          </span>
                          <span className="text-brand-muted font-black">:</span>
                          <span className="font-black text-base text-brand-volt">
                            {grandFinal.awayScore ?? 0}
                          </span>
                        </>
                      ) : (
                        <span className="font-black text-[11px] text-brand-volt px-1">
                          VS
                        </span>
                      )}
                    </div>

                    {/* AWAY FINALIST */}
                    <div className="flex flex-col items-center text-center gap-2 min-w-0">
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-background border-2 flex items-center justify-center overflow-hidden shadow-md shrink-0 ${
                          grandFinal.winnerTeamId === grandFinal.awayTeamId
                            ? "border-brand-volt ring-2 ring-brand-volt/30"
                            : "border-border-main"
                        }`}
                      >
                        {grandFinal.awayTeamLogo ? (
                          <img
                            src={grandFinal.awayTeamLogo}
                            alt={grandFinal.awayTeamName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Shield className="w-5 h-5 text-brand-muted" />
                        )}
                      </div>

                      <p
                        className={`font-black text-xs sm:text-sm uppercase line-clamp-2 ${
                          grandFinal.winnerTeamId === grandFinal.awayTeamId
                            ? "text-brand-volt"
                            : "text-foreground"
                        }`}
                      >
                        {grandFinal.awayTeamName}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-border-main pt-3 text-center">
                    <span className="text-[10px] font-bold text-brand-muted uppercase tracking-widest">
                      {eventName}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* OPTIONAL: PEREBUTAN JUARA 3 */}
            {thirdPlace && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-black text-brand-muted uppercase tracking-wider">
                  PEREBUTAN JUARA 3
                </p>
                {renderSemifinalCard(thirdPlace)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL DETAIL MATCH (GOL, ASSIST, KARTU, LINEUP) */}
      <PublicMatchDetailModal
        eventId={eventId}
        matchId={selectedMatch?.id ?? null}
        initialStatus={selectedMatch?.status}
        onClose={() => setSelectedMatch(null)}
      />
    </div>
  );
}
