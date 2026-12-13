"use client";

import React from "react";
import {
  Activity,
  Trophy,
  Target,
  ShieldCheck,
  Shield,
  TrendingUp,
} from "lucide-react";
import { PlayerStatsSummary } from "@/features/players/api/playersApi";

interface PlayerStatsTabProps {
  stats?: PlayerStatsSummary;
}

export function PlayerStatsTab({ stats }: PlayerStatsTabProps) {
  if (!stats) {
    return (
      <div className="bg-card border border-border-main rounded-2xl p-8 text-center font-mono text-xs text-brand-muted">
        Data statistik pemain belum tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-4 font-mono text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.rating !== null && (
          <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
            <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
              RATING
            </span>
            <span className="text-2xl font-black text-brand-volt block">
              {stats.rating}
            </span>
          </div>
        )}
        <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
          <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
            TOTAL MATCH
          </span>
          <span className="text-2xl font-black text-foreground block">
            {stats.totalMatches}
          </span>
        </div>

        {stats.winRate !== null && (
          <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
            <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
              WIN RATE
            </span>
            <span className="text-2xl font-black text-brand-volt block">
              {stats.winRate}%
            </span>
          </div>
        )}

        <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
          <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
            TOTAL GOL
          </span>
          <span className="text-2xl font-black text-brand-gold block">
            {stats.goals}
          </span>
        </div>

        <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
          <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
            TOTAL ASSIST
          </span>
          <span className="text-2xl font-black text-brand-gold block">
            {stats.assists}
          </span>
        </div>

        <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
          <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
            SAVE
          </span>
          <span className="text-2xl font-black text-brand-volt block">
            {stats.saves ?? 0}
          </span>
        </div>

        <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
          <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
            BLOCK
          </span>
          <span className="text-2xl font-black text-brand-volt block">
            {stats.blocks ?? 0}
          </span>

        </div>
        <div className="bg-card p-4 rounded-2xl border border-border-main text-center shadow-md space-y-1">
          <span className="text-[10px] text-brand-muted flex items-center justify-center gap-1 uppercase">
            CLEAN SHEETS
          </span>
          <span className="text-2xl font-black text-brand-volt block">
            {stats.cleanSheets ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
}