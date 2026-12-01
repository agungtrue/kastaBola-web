"use client";

import React from "react";
import Link from "next/link";
import {
  DisplayPlayer,
  TeamStatsSummary,
  calculatePlayerKprRating,
} from "../types/team-detail.types";

interface TeamStatsTabProps {
  statsSummary: TeamStatsSummary;
  topPerformers: DisplayPlayer[];
}

export function TeamStatsTab({
  statsSummary,
  topPerformers,
}: TeamStatsTabProps) {
  const total = Math.max(statsSummary.totalMatches, 1);
  const winPct =
    statsSummary.totalMatches > 0
      ? Math.round((statsSummary.wins / total) * 100)
      : 0;
  const drawPct =
    statsSummary.totalMatches > 0
      ? Math.round((statsSummary.draws / total) * 100)
      : 0;
  const lossPct =
    statsSummary.totalMatches > 0
      ? Math.max(0, 100 - winPct - drawPct)
      : 0;

  return (
    <div className="space-y-6 font-mono animate-fade-in">
      {/* 1. 6-CARD TEAM MATCH METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        <div className="bg-card border border-border-main p-4 rounded-2xl text-center">
          <span className="text-[10px] text-brand-muted block uppercase">
            TOTAL MATCH
          </span>
          <span className="text-2xl font-black text-foreground mt-1 block tabular-nums">
            {statsSummary.totalMatches}
          </span>
        </div>

        <div className="bg-card border border-border-main p-4 rounded-2xl text-center">
          <span className="text-[10px] text-brand-muted block uppercase">
            WIN RATE
          </span>
          <span className="text-2xl font-black text-brand-volt mt-1 block tabular-nums">
            {statsSummary.winRate}%
          </span>
        </div>

        <div className="bg-card border border-border-main p-4 rounded-2xl text-center">
          <span className="text-[10px] text-brand-muted block uppercase">
            GOL (GF)
          </span>
          <span className="text-2xl font-black text-brand-gold mt-1 block tabular-nums">
            {statsSummary.goalsFor}
          </span>
        </div>

        <div className="bg-card border border-border-main p-4 rounded-2xl text-center">
          <span className="text-[10px] text-brand-muted block uppercase">
            KEBOBOLAN (GA)
          </span>
          <span className="text-2xl font-black text-red-500 dark:text-red-400 mt-1 block tabular-nums">
            {statsSummary.goalsAgainst}
          </span>
        </div>

        <div className="bg-card border border-border-main p-4 rounded-2xl text-center">
          <span className="text-[10px] text-brand-muted block uppercase">
            SELISIH GOL
          </span>
          <span className="text-2xl font-black text-brand-volt mt-1 block tabular-nums">
            {statsSummary.goalDifference > 0
              ? `+${statsSummary.goalDifference}`
              : statsSummary.goalDifference}
          </span>
        </div>

        <div className="bg-card border border-border-main p-4 rounded-2xl text-center">
          <span className="text-[10px] text-brand-muted block uppercase">
            CLEAN SHEETS
          </span>
          <span className="text-2xl font-black text-blue-500 dark:text-blue-400 mt-1 block tabular-nums">
            {statsSummary.cleanSheets}
          </span>
        </div>
      </div>

      {/* 2. W-D-L DISTRIBUTION BAR */}
      <div className="bg-card border border-border-main rounded-3xl p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold uppercase tracking-wider text-foreground">
            DISTRIBUSI HASIL PERTANDINGAN
          </span>
          <div className="flex items-center gap-4 text-[11px] font-bold">
            <span className="text-green-500">
              MENANG: {statsSummary.wins} ({winPct}%)
            </span>
            <span className="text-yellow-500">
              SERI: {statsSummary.draws} ({drawPct}%)
            </span>
            <span className="text-red-500">
              KALAH: {statsSummary.losses} ({lossPct}%)
            </span>
          </div>
        </div>

        <div className="w-full h-3 bg-subcard rounded-full overflow-hidden flex border border-border-main">
          {statsSummary.totalMatches > 0 ? (
            <>
              <div
                className="bg-green-500 h-full transition-all"
                style={{ width: `${winPct}%` }}
              />
              <div
                className="bg-yellow-500 h-full transition-all"
                style={{ width: `${drawPct}%` }}
              />
              <div
                className="bg-red-500 h-full transition-all"
                style={{ width: `${lossPct}%` }}
              />
            </>
          ) : null}
        </div>
      </div>

      {/* 3. TOP 3 PERFORMERS SPOTLIGHT */}
      {/* <div className="bg-card border border-border-main rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="mb-6 pb-4 border-b border-border-main flex items-center justify-between">
          <div>
            <span className="text-brand-volt text-[10px] font-bold uppercase tracking-widest bg-brand-volt/10 px-2.5 py-0.5 rounded border border-brand-volt/20">
              TOP PERFORMERS
            </span>
            <h2 className="text-xl font-black uppercase tracking-tight text-foreground font-sans mt-1">
              PEMAIN KONTRIBUSI TERBAIK
            </h2>
          </div>
          <span className="text-xs text-brand-muted">KPR RATING</span>
        </div>

        {topPerformers.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-4">
            {topPerformers.map((player, idx) => {
              const isRankOne = idx === 0;
              const rankBadgeColor =
                idx === 0
                  ? "bg-brand-gold text-brand-dark border-brand-gold"
                  : idx === 1
                    ? "bg-gray-300 text-slate-900 border-gray-300"
                    : "bg-[#CD7F32] text-white border-[#CD7F32]";

              const isDefensivePos =
                player.position === "GK" || player.position === "DF";
              const rating = calculatePlayerKprRating(player);
              const playerHref = `/p/${player.slug || player.username || player.id}`;

              return (
                <Link
                  key={player.id}
                  href={playerHref}
                  className={`bg-subcard border rounded-2xl p-5 flex flex-col justify-between gap-5 relative overflow-hidden transition-all duration-300 group ${
                    isRankOne
                      ? "border-brand-gold/60 shadow-lg shadow-brand-gold/5 hover:border-brand-gold"
                      : "border-border-main hover:border-brand-volt/40"
                  }`}
                >
                  {isRankOne && (
                    <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-transparent via-brand-gold to-transparent" />
                  )}

                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-card border border-border-main flex items-center justify-center overflow-hidden font-bold text-brand-volt">
                        {player.avatarUrl ? (
                          <img
                            src={player.avatarUrl}
                            alt={player.nickname}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          `#${player.number}`
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-card text-brand-muted border border-border-main">
                            {player.position}
                          </span>
                          {player.isCaptain && (
                            <span className="bg-brand-gold text-brand-dark font-black text-[8px] px-1 py-0.5 rounded">
                              CAP
                            </span>
                          )}
                        </div>
                        <h3
                          className="text-base font-black uppercase text-foreground font-sans truncate max-w-[130px] group-hover:text-brand-volt transition-colors"
                          title={player.fullName}
                        >
                          {player.nickname}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`w-6 h-6 rounded-full font-black text-[11px] flex items-center justify-center border shadow-md ${rankBadgeColor}`}
                    >
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs bg-card p-3 rounded-xl border border-border-main">
                    <div>
                      <span className="text-[9px] text-brand-muted block uppercase">
                        MATCH
                      </span>
                      <span className="font-black text-foreground tabular-nums">
                        {player.matchesPlayed}
                      </span>
                    </div>
                    {isDefensivePos ? (
                      <>
                        <div>
                          <span className="text-[9px] text-brand-volt block uppercase">
                            CLEAN
                          </span>
                          <span className="font-black text-brand-volt tabular-nums">
                            {player.cleanSheetsCount}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-red-500 dark:text-red-400 block uppercase">
                            BOBOL
                          </span>
                          <span className="font-black text-red-500 dark:text-red-400 tabular-nums">
                            {player.goalsConcededCount}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="text-[9px] text-brand-gold block uppercase">
                            GOL
                          </span>
                          <span className="font-black text-brand-gold tabular-nums">
                            {player.goalsCount}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-brand-volt block uppercase">
                            ASSIST
                          </span>
                          <span className="font-black text-brand-volt tabular-nums">
                            {player.assistsCount}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="bg-brand-volt/10 border border-brand-volt/30 px-4 py-2.5 rounded-xl flex items-center justify-between">
                    <span className="text-[10px] font-bold text-brand-volt uppercase tracking-wider">
                      KPR RATING
                    </span>
                    <span className="text-xl font-black text-brand-volt tabular-nums">
                      {rating}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-brand-muted">
            BELUM ADA PEMAIN TERDAFTAR DI TIM INI.
          </div>
        )}
      </div> */}
    </div>
  );
}