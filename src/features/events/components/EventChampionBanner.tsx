"use client";

import React from "react";
import { ArrowRight, Crown } from "lucide-react";
import { useEventKnockoutBracket } from "../hooks/useEventKnockoutBracket";
import { useEventStandings } from "../hooks/useEventStandings";
import { useOpenMatchRecap } from "../hooks/useOpenMatch";
import { useEventStatistics } from "@/features/matches/hooks/useMatchEngine";

interface EventChampionBannerProps {
  eventId?: string;
  eventType?: string;
  onNavigateTab?: (tab: "STANDINGS" | "KNOCKOUT" | "STATS") => void;
}

export default function EventChampionBanner({
  eventId,
  eventType,
  onNavigateTab,
}: EventChampionBannerProps) {
  const isOpenMatch = eventType === "OPEN_MATCH";

  // Disable hook yang tidak dipakai sesuai mode event
  const { data: knockoutData } = useEventKnockoutBracket(
    isOpenMatch ? undefined : eventId,
  );
  const { data: standingData } = useEventStandings(
    isOpenMatch ? undefined : eventId,
  );
  const { data: openMatchRecap } = useOpenMatchRecap(
    isOpenMatch ? eventId : undefined,
    false,
  );
  const { data: statsData } = useEventStatistics(eventId);

  // 1. Juara Team Mode: Babak Gugur (Knockout / Mini League)
  const knockoutChampion = !isOpenMatch
    ? (knockoutData?.champion ?? null)
    : null;

  // 2. Juara Team Mode: Klasemen Akhir (Trofeo / Liga Penuh)
  const isLeagueOnlyFinished =
    !isOpenMatch &&
    knockoutData?.hasKnockoutStage === false &&
    standingData?.isGroupStageCompleted === true &&
    (standingData?.standings?.length ?? 0) > 0;

  const leagueChampion = isLeagueOnlyFinished
    ? standingData!.standings[0]
    : null;

  // 3. Juara Open Match: Peringkat #1 klasemen tim rompi saat semua laga selesai
  const isOpenMatchCompleted =
    isOpenMatch &&
    (openMatchRecap?.totalMatches ?? 0) > 0 &&
    openMatchRecap?.finishedMatches === openMatchRecap?.totalMatches &&
    (openMatchRecap?.standings?.length ?? 0) > 0 &&
    (openMatchRecap?.standings?.[0]?.played ?? 0) > 0;

  const openMatchChampion = isOpenMatchCompleted
    ? openMatchRecap!.standings[0]
    : null;

  if (!knockoutChampion && !leagueChampion && !openMatchChampion) {
    return null;
  }

  const championName =
    knockoutChampion?.teamName ??
    leagueChampion?.teamName ??
    openMatchChampion?.name ??
    "";
  const championLogo =
    knockoutChampion?.teamLogo ?? leagueChampion?.teamLogoUrl ?? null;

  const targetTab = knockoutChampion ? "KNOCKOUT" : "STANDINGS";
  const targetLabel = knockoutChampion
    ? "LIHAT BAGAN FINAL"
    : "LIHAT KLASEMEN";

  const topMvp = statsData?.mvpLeaderboard?.[0];
  const topScorer = statsData?.topScorers?.[0];

  return (
    <div className="bg-gradient-to-br from-brand-volt/15 via-card to-brand-gold/10 border border-brand-volt/45 rounded-3xl p-5 sm:p-6 shadow-xl font-mono space-y-4">
      {/* BARIS UTAMA: IDENTITAS JUARA + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-3xl bg-brand-volt text-btn-volt-text flex items-center justify-center font-black text-base shrink-0 shadow-md overflow-hidden"
            style={
              openMatchChampion?.color
                ? { backgroundColor: openMatchChampion.color, color: "#fff" }
                : undefined
            }
          >
            {championLogo ? (
              <img
                src={championLogo}
                alt={championName}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <Crown className="w-6 h-6 sm:w-7 sm:h-7" />
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-volt/15 border border-brand-volt/30 text-brand-volt text-[9px] sm:text-[10px] font-black uppercase tracking-wider">
              CHAMPION
            </span>
            <h3 className="font-black text-base sm:text-xl text-foreground uppercase truncate">
              {championName}
            </h3>
          </div>
        </div>

        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab(targetTab)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[10px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-[0.99] transition-all shrink-0 cursor-pointer"
          >
            <span>{targetLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* BARIS BAWAH: PENGHARGAAN INDIVIDU (MVP & TOP SKOR) */}
      {(topMvp || topScorer) && (
        <div className="pt-3.5 border-t border-border-main/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[10px]">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {topMvp && (
              <span className="px-2.5 py-1 rounded-lg bg-subcard border border-border-main text-foreground font-bold inline-flex items-center gap-1.5">
                <span>
                  MVP:{" "}
                  <b className="text-brand-volt uppercase">
                    {topMvp.playerName}
                  </b>
                </span>
              </span>
            )}
            {topScorer && (
              <span className="px-2.5 py-1 rounded-lg bg-subcard border border-border-main text-foreground font-bold">
                TOP SKOR:{" "}
                <b className="text-brand-volt uppercase">
                  {topScorer.playerName}
                </b>
              </span>
            )}
          </div>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab("STATS")}
              className="self-start sm:self-auto text-brand-volt font-black uppercase hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>STATISTIK LENGKAP</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}