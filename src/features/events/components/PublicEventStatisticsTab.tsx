"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  Crown,
  Loader2,
  Shield,
  ShieldAlert,
  Target,
  Zap,
} from "lucide-react";
import { usePublicEventSchedule } from "../hooks/usePublicEventSchedule";
import { useEventStatistics } from "../../matches/hooks/useMatchEngine";
import {
  LeaderboardItem,
  MvpLeaderboardItem,
} from "../../matches/api/matchEngineApi";

type StatCategory =
  | "MVP"
  | "SCORERS"
  | "ASSISTS"
  | "GOALKEEPERS"
  | "DEFENDERS"
  | "CARDS";

interface PublicEventStatisticsTabProps {
  eventId?: string;
}

const CATEGORIES: {
  key: StatCategory;
  label: string;
  metricLabel: string;
  secondaryLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: "MVP",
    label: "MVP INDEX",
    metricLabel: "PTS",
    icon: Crown,
  },
  {
    key: "SCORERS",
    label: "TOP SKOR",
    metricLabel: "GOL",
    secondaryLabel: "AST",
    icon: Target,
  },
  {
    key: "ASSISTS",
    label: "TOP ASSIST",
    metricLabel: "AST",
    secondaryLabel: "GOL",
    icon: Zap,
  },
  {
    key: "GOALKEEPERS",
    label: "TOP KIPER",
    metricLabel: "SAVE",
    secondaryLabel: "CS",
    icon: Shield,
  },
  {
    key: "DEFENDERS",
    label: "TOP BEK",
    metricLabel: "BLOCK",
    secondaryLabel: "CS",
    icon: ShieldAlert,
  },
  {
    key: "CARDS",
    label: "KARTU",
    metricLabel: "POIN",
    secondaryLabel: "KM",
    icon: Award,
  },
];

export default function PublicEventStatisticsTab({
  eventId,
}: PublicEventStatisticsTabProps) {
  const [activeCategory, setActiveCategory] = useState<StatCategory>("MVP");

  const { data: scheduleData } = usePublicEventSchedule(eventId);
  const hasLiveMatch =
    scheduleData?.matches.some((m) => m.status === "LIVE") ?? false;

  const { data, isLoading } = useEventStatistics(eventId, hasLiveMatch);

  const currentMeta =
    CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];

  const rows: (LeaderboardItem | MvpLeaderboardItem)[] = (() => {
    if (!data) return [];
    switch (activeCategory) {
      case "MVP":
        return data.mvpLeaderboard ?? [];
      case "SCORERS":
        return data.topScorers;
      case "ASSISTS":
        return data.topAssists;
      case "GOALKEEPERS":
        return data.topGoalkeepers;
      case "DEFENDERS":
        return data.topDefenders;
      case "CARDS":
        return data.discipline;
    }
  })();

  const hasAnyStats =
    (data?.mvpLeaderboard?.length ?? 0) > 0 ||
    (data?.topScorers.length ?? 0) > 0 ||
    (data?.topAssists.length ?? 0) > 0 ||
    (data?.topGoalkeepers.length ?? 0) > 0 ||
    (data?.topDefenders.length ?? 0) > 0 ||
    (data?.discipline.length ?? 0) > 0;

  const topMvp = data?.mvpLeaderboard?.[0];

  const renderMvpChips = (item: MvpLeaderboardItem) => (
    <div className="flex flex-wrap items-center gap-1 mt-1">
      {item.goals > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-brand-volt/15 text-brand-volt text-[9px] font-black">
          {item.goals}G
        </span>
      )}
      {item.assists > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[9px] font-black">
          {item.assists}A
        </span>
      )}
      {item.saves > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 text-[9px] font-black">
          {item.saves}S
        </span>
      )}
      {item.blocks > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 text-[9px] font-black">
          {item.blocks}B
        </span>
      )}
      {item.cleanSheets > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 text-[9px] font-black">
          {item.cleanSheets}CS
        </span>
      )}
      {item.wins > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-card border border-border-main text-brand-muted text-[9px] font-bold">
          {item.wins}W
        </span>
      )}
    </div>
  );

  const isCardCategory = currentMeta.secondaryLabel === "KM";
  const showSecondaryColumn =
    !isCardCategory &&
    Boolean(currentMeta.secondaryLabel) &&
    currentMeta.secondaryLabel !== "MP";

  const renderStatHeaders = () => {
    if (isCardCategory) {
      return (
        <>
          <th className="py-3 px-2.5 text-center text-amber-500 font-black w-14">
            KK
          </th>
          <th className="py-3 px-2.5 text-center text-red-500 font-black w-14">
            KM
          </th>
        </>
      );
    }

    return (
      <>
        {showSecondaryColumn && (
          <th className="py-3 px-2.5 text-center">
            {currentMeta.secondaryLabel}
          </th>
        )}
        <th className="py-3 px-3 text-center text-brand-volt font-black">
          {currentMeta.metricLabel}
        </th>
      </>
    );
  };

  const renderStatCells = (item: (typeof rows)[number]) => {
    if (isCardCategory) {
      return (
        <>
          <td className="py-3 px-2.5 text-center">
            <span className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-500 font-black text-xs">
              {item.count ?? 0}
            </span>
          </td>
          <td className="py-3 px-2.5 text-center">
            <span className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-md bg-red-500/15 border border-red-500/30 text-red-500 font-black text-xs">
              {item.secondaryCount ?? 0}
            </span>
          </td>
        </>
      );
    }

    return (
      <>
        {showSecondaryColumn && (
          <td className="py-3 px-2.5 text-center font-bold text-brand-muted">
            {item.secondaryCount ?? 0}
          </td>
        )}
        <td className="py-3 px-3 text-center font-black text-sm text-brand-volt">
          {item.count}
        </td>
      </>
    );
  };

  return (
    <div className="max-w-5xl mx-auto mt-6 space-y-6 font-mono text-xs">
      <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h2 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-brand-gold" />
              STATISTIK & LEADERBOARD PEMAIN
            </h2>
            <p className="text-[11px] text-brand-muted mt-0.5">
              Rekapitulasi MVP Index dan performa individu dari pertandingan
              terverifikasi.
            </p>
          </div>

          {(data?.verifiedMatchesCount ?? 0) > 0 && (
            <span className="self-start sm:self-auto px-3 py-1 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] font-black uppercase">
              VERIFIED STATS • {data?.verifiedMatchesCount} LAGA
            </span>
          )}
        </div>

        {/* SPOTLIGHT KANDIDAT #1 MVP */}
        {activeCategory === "MVP" && topMvp && (
          <div className="bg-gradient-to-r from-brand-volt/15 via-subcard to-subcard border border-brand-volt/40 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* AVATAR PEMAIN ROUNDED-FULL + CROWN BADGE */}
              <div className="relative shrink-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-background border-2 border-brand-volt ring-2 ring-brand-volt/25 flex items-center justify-center font-mono font-black text-sm text-brand-volt overflow-hidden shadow-md">
                  {topMvp.avatarUrl ? (
                    <img
                      src={topMvp.avatarUrl}
                      alt={topMvp.playerName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>
                      {(topMvp.playerName || "MV")
                        .trim()
                        .split(/\s+/)
                        .map((w: string) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                </div>

                {/* BADGE MAHKOTA RANK #1 */}
                <span
                  title="Pemimpin Klasemen MVP"
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center border-2 border-subcard shadow"
                >
                  <Crown className="w-3 h-3 stroke-[2.5]" />
                </span>
              </div>

              {/* INFO PEMAIN & TIM */}
              <div className="min-w-0 space-y-0.5">
                <span className="inline-flex items-center gap-1 text-[9px] font-mono font-black text-brand-volt uppercase tracking-widest">
                  TOP PLAYER
                </span>

                {topMvp.playerSlug ? (
                  <Link
                    href={`/p/${encodeURIComponent(topMvp.playerSlug)}`}
                    className="block font-black text-sm sm:text-base text-foreground hover:text-brand-volt uppercase truncate transition-colors"
                  >
                    {topMvp.playerName}
                  </Link>
                ) : (
                  <p className="font-black text-sm sm:text-base text-foreground uppercase truncate">
                    {topMvp.playerName}
                  </p>
                )}

                {/* NAMA TIM + LOGO KLUB */}
                <div className="flex items-center gap-1.5 min-w-0">
                  {topMvp.teamLogoUrl && (
                    <img
                      src={topMvp.teamLogoUrl}
                      alt={topMvp.teamName}
                      referrerPolicy="no-referrer"
                      className="w-3.5 h-3.5 rounded-full object-cover border border-border-main shrink-0"
                    />
                  )}
                  {topMvp.teamSlug ? (
                    <Link
                      href={`/t/${encodeURIComponent(topMvp.teamSlug)}`}
                      className="text-[10px] sm:text-[11px] font-mono text-brand-muted hover:text-brand-volt uppercase truncate transition-colors"
                    >
                      {topMvp.teamName}
                    </Link>
                  ) : (
                    <p className="text-[10px] sm:text-[11px] font-mono text-brand-muted uppercase truncate">
                      {topMvp.teamName}
                    </p>
                  )}
                </div>

                {renderMvpChips(topMvp)}
              </div>
            </div>

            {/* SKOR MVP */}
            <div className="text-center shrink-0 px-3.5 py-2 rounded-xl bg-card/90 border border-brand-volt/35 shadow-inner font-mono">
              <p className="text-lg sm:text-xl font-black text-brand-volt leading-none tabular-nums">
                {topMvp.mvpPoints}
              </p>
              <span className="text-[9px] font-bold text-brand-muted uppercase tracking-wider mt-1 block">
                MVP PTS
              </span>
            </div>
          </div>
        )}

        {/* SUB-TAB KATEGORI */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            // const Icon = cat.icon;
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`px-3.5 py-2 rounded-xl border text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                    : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                }`}
              >
                {/* <Icon className="w-3.5 h-3.5" /> */}
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* BODY */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-brand-volt space-y-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-[11px] font-bold uppercase">
              MEMUAT STATISTIK PEMAIN...
            </span>
          </div>
        ) : !hasAnyStats ? (
          <div className="py-12 px-4 text-center bg-subcard rounded-2xl border border-dashed border-border-main space-y-2">
            <BarChart3 className="w-8 h-8 mx-auto text-brand-muted/70 mb-1" />
            <p className="font-black text-foreground uppercase text-xs">
              STATISTIK INDIVIDU BELUM TERSEDIA
            </p>
            <p className="text-[11px] text-brand-muted max-w-md mx-auto leading-relaxed">
              Leaderboard MVP, Top Skor, Assist, Kiper, dan Bek akan otomatis
              tampil saat penyelenggara menggunakan Match Engine di lapangan.
            </p>
          </div>
        ) : rows.length === 0 ? (
          <div className="py-10 px-4 text-center bg-subcard rounded-2xl border border-dashed border-border-main">
            <p className="text-[11px] text-brand-muted uppercase">
              Belum ada catatan untuk kategori{" "}
              <b className="text-foreground">{currentMeta.label}</b>.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border-main">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-subcard border-b border-border-main text-[10px] text-brand-muted uppercase">
                  <th className="py-3 px-3 text-center w-10">#</th>
                  <th className="py-3 px-3 min-w-[150px] sm:min-w-[200px]">
                    PEMAIN
                  </th>
                  {renderStatHeaders()}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-main text-xs">
                {rows.map((item) => {
                  const isTop1 = item.rank === 1;
                  const isMvpItem = "mvpPoints" in item;
                  const playerHref = item.playerSlug
                    ? `/p/${encodeURIComponent(item.playerSlug)}`
                    : null;

                  const playerCellContent = (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-subcard border border-border-main group-hover:border-brand-volt/50 flex items-center justify-center font-black text-[10px] text-brand-volt shrink-0 overflow-hidden transition-colors">
                        {item.avatarUrl ? (
                          <img
                            src={item.avatarUrl}
                            alt={item.playerName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          item.playerName.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-foreground group-hover:text-brand-volt uppercase truncate transition-colors">
                          {item.playerName}
                        </p>
                        <p className="text-[10px] text-brand-muted uppercase truncate">
                          {item.teamName}
                        </p>
                        {activeCategory === "MVP" &&
                          isMvpItem &&
                          renderMvpChips(item)}
                      </div>
                    </div>
                  );

                  return (
                    <tr
                      key={item.playerId}
                      className={
                        isTop1
                          ? "bg-brand-volt/5 hover:bg-brand-volt/10 transition-colors"
                          : "bg-card hover:bg-subcard/70 transition-colors"
                      }
                    >
                      <td className="py-3 px-3 text-center font-black">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] ${
                            isTop1
                              ? "bg-brand-volt text-btn-volt-text"
                              : "bg-subcard text-brand-muted"
                          }`}
                        >
                          {item.rank}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {playerHref ? (
                          <Link
                            href={playerHref}
                            className="group block focus-visible:outline-none"
                          >
                            {playerCellContent}
                          </Link>
                        ) : (
                          playerCellContent
                        )}
                      </td>
                      {renderStatCells(item)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
