"use client";

import React from "react";
import Link from "next/link";
import { Loader2, BarChart3, Radio } from "lucide-react";
import { usePublicEventSchedule } from "../hooks/usePublicEventSchedule";
import { useEventStandings } from "../hooks/useEventStandings";
import { PremiumEventBanner } from "@/features/subscriptions/components/PremiumEventBanner";
interface ManageEventStandingsInfo {
  id: string;
  scheduleStatus?: string | null;
  maxSlots: number;
  eventType: string;
  isPremiumUnlocked?: boolean;
  status: string;
}
interface EventStandingsPanelProps {
  eventId?: string;
  isEOView?: boolean;
  event: ManageEventStandingsInfo;
}

export default function PublicEventStandingsTab({
  eventId,
  event,
  isEOView = false,
}: EventStandingsPanelProps) {
  // Cek apakah ada laga LIVE dari cache jadwal untuk mengaktifkan Smart Polling 10 detik
  const { data: scheduleData, isLoading: isScheduleLoading } =
    usePublicEventSchedule(eventId);
  const hasLiveMatch =
    scheduleData?.matches.some((m) => m.status === "LIVE") ?? false;

  const { data: standingData, isLoading: isStandingsLoading } =
    useEventStandings(eventId, hasLiveMatch);

  const isLoading = isScheduleLoading || isStandingsLoading;
  const isSchedulePublished = scheduleData?.isPublished ?? false;

  const standings = standingData?.standings ?? [];
  const isGroupStageCompleted = standingData?.isGroupStageCompleted;

  const hasStandings =
    isSchedulePublished && (standingData?.hasStandings ?? false);
  const qualificationSlots = standingData?.qualificationSlots ?? 4;

  const getRankStatus = (rank: number) => {
    if (isMultiGroup) {
      // Di mode multi-grup, yang lolos per grup adalah Top 2
      const perGroupQualifiers = 2;
      if (rank <= perGroupQualifiers) {
        const stageName =
          groupsToRender.length >= 4 ? "PEREMPAT FINAL" : "SEMIFINAL";
        return {
          label: isGroupStageCompleted
            ? `LOLOS ${stageName}`
            : `ZONA ${stageName}`,
          isChampion: false,
          isQualified: true,
        };
      }
      return null;
    }

    // Single group (logika lama tetap sama)
    if (qualificationSlots === 1) {
      if (rank === 1) {
        return {
          label: isGroupStageCompleted ? "CHAMPION" : "PUNCAK KLASEMEN",
          isChampion: isGroupStageCompleted,
          isQualified: true,
        };
      }
      return null;
    }

    if (qualificationSlots > 1 && rank <= qualificationSlots) {
      const stageName = qualificationSlots === 2 ? "FINAL" : "SEMIFINAL";
      return {
        label: isGroupStageCompleted
          ? `LOLOS ${stageName}`
          : `ZONA ${stageName}`,
        isChampion: false,
        isQualified: true,
      };
    }

    return null;
  };

  if (!event?.isPremiumUnlocked) {
    return (
      <div
        className={
          isEOView
            ? "w-full space-y-6 font-mono text-xs"
            : "max-w-5xl mx-auto mt-6 space-y-6 font-mono text-xs"
        }
      >
        <PremiumEventBanner
          featureName="Klasemen Real-time"
          description={
            isEOView
              ? undefined
              : "Fitur klasemen real-time belum diaktifkan oleh penyelenggara untuk event ini."
          }
          infoOnly={!isEOView}
        />
      </div>
    );
  }

  const groupsToRender =
    standingData?.groupStandings && standingData.groupStandings.length > 1
      ? standingData.groupStandings
      : [{ groupName: "", standings }];

  const isMultiGroup = groupsToRender.length > 1;
  const klasemenStatus = event?.status === "COMPLETED" ? "AKHIR" : "SEMENTARA";

  return (
    <div
      className={
        isEOView
          ? "w-full space-y-6 font-mono text-xs"
          : "max-w-5xl mx-auto mt-6 space-y-6 font-mono text-xs"
      }
    >
      <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h2 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
              KLASEMEN {klasemenStatus}
            </h2>
            {event?.status !== "COMPLETED" && (
              <p className="text-[11px] text-brand-muted mt-0.5">
                Peringkat diperbarui otomatis.
              </p>
            )}
          </div>

          {hasStandings && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {hasLiveMatch && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] font-black uppercase animate-pulse">
                  <Radio className="w-3 h-3" />
                  LIVE SYNC
                </span>
              )}
              <span className="px-3 py-1 rounded-xl bg-subcard border border-border-main text-[10px] font-bold text-foreground uppercase">
                LAGA GRUP: {standingData?.completedGroupMatches ?? 0} /{" "}
                {standingData?.totalGroupMatches ?? 0}
              </span>
            </div>
          )}
        </div>

        {/* BODY */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-brand-volt space-y-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-[11px] font-bold uppercase">
              MEMUAT TABEL KLASEMEN...
            </span>
          </div>
        ) : !hasStandings || standings.length === 0 ? (
          <div className="py-12 px-4 text-center font-mono text-xs text-brand-muted bg-subcard rounded-2xl border border-dashed border-border-main space-y-2">
            <BarChart3 className="w-8 h-8 mx-auto text-brand-muted/70 mb-1" />
            <p className="font-black text-foreground uppercase text-xs">
              KLASEMEN BELUM TERSEDIA
            </p>
            <p className="text-[11px] text-brand-muted max-w-md mx-auto leading-relaxed">
              {isEOView
                ? "Klasemen akan otomatis muncul setelah Anda mempublikasikan jadwal fase liga/grup di tab Jadwal & Bagan, atau tidak digunakan untuk sistem gugur langsung."
                : "Klasemen akan otomatis tampil setelah penyelenggara mempublikasikan jadwal fase liga/grup, atau tidak digunakan jika turnamen memakai sistem gugur langsung."}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-6">
              {groupsToRender.map((group) => (
                <div key={group.groupName || "SINGLE"} className="space-y-2.5">
                  {group.groupName && (
                    <h3 className="text-xs font-black text-brand-volt uppercase tracking-wider px-1">
                      GRUP {group.groupName}
                    </h3>
                  )}

                  <div className="overflow-x-auto rounded-2xl border border-border-main">
                    <table className="w-full text-left border-collapse tabular-nums">
                      <thead>
                        <tr className="bg-subcard border-b border-border-main text-[10px] text-brand-muted uppercase">
                          <th className="py-3 px-2.5 sm:px-3 text-center w-10">
                            #
                          </th>
                          <th className="py-3 px-2.5 sm:px-3 min-w-[140px] sm:min-w-[160px]">
                            TIM
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Main"
                          >
                            MP
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Menang"
                          >
                            W
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Seri"
                          >
                            D
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Kalah"
                          >
                            L
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Gol Masuk"
                          >
                            GF
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Gol Kebobolan"
                          >
                            GA
                          </th>
                          <th
                            className="py-3 px-2 sm:px-2.5 text-center"
                            title="Selisih Gol"
                          >
                            GD
                          </th>
                          <th className="py-3 px-2.5 sm:px-3 text-center text-brand-volt font-black">
                            PTS
                          </th>
                          <th className="py-3 px-3 text-center hidden md:table-cell">
                            LAGA
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-main text-xs">
                        {group.standings.map((row) => {
                          const rankStatus = getRankStatus(row.rank);
                          const form = row.form ?? [];

                          const teamContent = (
                            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-card border border-border-main flex items-center justify-center font-bold text-[10px] text-brand-volt shrink-0 overflow-hidden">
                                {row.teamLogoUrl ? (
                                  <img
                                    src={row.teamLogoUrl}
                                    alt={row.teamName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  row.teamName.slice(0, 2).toUpperCase()
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="font-black text-foreground uppercase truncate">
                                    {row.teamName}
                                  </p>
                                  {row.isPlayingLive && (
                                    <span className="px-1.5 py-0.5 rounded bg-brand-volt/15 border border-brand-volt/40 text-brand-volt text-[8px] font-black uppercase tracking-wider shrink-0 animate-pulse">
                                      LIVE
                                    </span>
                                  )}
                                </div>
                                {rankStatus && (
                                  <span
                                    className={`inline-block mt-0.5 text-[9px] font-black uppercase tracking-wider ${
                                      rankStatus.isChampion
                                        ? "text-brand-gold"
                                        : "text-brand-volt"
                                    }`}
                                  >
                                    {rankStatus.label}
                                  </span>
                                )}
                              </div>
                            </div>
                          );

                          return (
                            <tr
                              key={row.id}
                              className={`transition-colors ${
                                row.isPlayingLive
                                  ? "border-l-2 border-l-brand-volt"
                                  : ""
                              } ${
                                rankStatus?.isChampion
                                  ? "bg-brand-gold/10 hover:bg-brand-gold/15"
                                  : rankStatus?.isQualified
                                    ? "bg-brand-volt/5 hover:bg-brand-volt/10"
                                    : "bg-card hover:bg-subcard/70"
                              }`}
                            >
                              {/* RANK */}
                              <td className="py-3 px-2.5 sm:px-3 text-center font-black">
                                <span
                                  className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] ${
                                    rankStatus?.isChampion
                                      ? "bg-brand-gold text-black"
                                      : rankStatus?.isQualified
                                        ? "bg-brand-volt text-btn-volt-text"
                                        : "bg-subcard text-brand-muted"
                                  }`}
                                >
                                  {row.rank}
                                </span>
                              </td>

                              {/* NAMA & LOGO TIM */}
                              <td className="py-3 px-2.5 sm:px-3">
                                {row.teamSlug && row.teamType === 'OFFICIAL' ? (
                                  <Link
                                    href={`/t/${row.teamSlug}`}
                                    className="hover:opacity-80 transition-opacity block"
                                  >
                                    {teamContent}
                                  </Link>
                                ) : (
                                  teamContent
                                )}
                              </td>

                              {/* STATISTIK PERTANDINGAN (TERMASUK GF & GA DI MOBILE) */}
                              <td className="py-3 px-2 sm:px-2.5 text-center font-bold text-foreground">
                                {row.played}
                              </td>
                              <td className="py-3 px-2 sm:px-2.5 text-center text-emerald-500 dark:text-emerald-400 font-bold">
                                {row.won}
                              </td>
                              <td className="py-3 px-2 sm:px-2.5 text-center text-brand-muted font-bold">
                                {row.drawn}
                              </td>
                              <td className="py-3 px-2 sm:px-2.5 text-center text-red-500 dark:text-red-400 font-bold">
                                {row.lost}
                              </td>
                              <td className="py-3 px-2 sm:px-2.5 text-center text-brand-muted">
                                {row.goalsFor}
                              </td>
                              <td className="py-3 px-2 sm:px-2.5 text-center text-brand-muted">
                                {row.goalsAgainst}
                              </td>
                              <td className="py-3 px-2 sm:px-2.5 text-center font-bold text-foreground">
                                {row.goalDifference > 0
                                  ? `+${row.goalDifference}`
                                  : row.goalDifference}
                              </td>

                              {/* POIN */}
                              <td className="py-3 px-2.5 sm:px-3 text-center">
                                <span className="font-black text-sm text-brand-volt">
                                  {row.points}
                                </span>
                              </td>

                              {/* 5 LAGA TERAKHIR */}
                              <td className="py-3 px-3 hidden md:table-cell">
                                <div className="flex items-center justify-center gap-1">
                                  {form.length > 0 ? (
                                    form.map((res, idx) => (
                                      <span
                                        key={idx}
                                        className={`w-5 h-5 rounded text-[9px] font-black flex items-center justify-center ${
                                          res === "W"
                                            ? "bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/30"
                                            : res === "L"
                                              ? "bg-red-500/20 text-red-500 dark:text-red-400 border border-red-500/30"
                                              : "bg-subcard text-brand-muted border border-border-main"
                                        }`}
                                      >
                                        {res}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[10px] text-brand-muted">
                                      -
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            {/* FOOTER LEGEND */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-brand-muted pt-1">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-sm inline-block ${
                    qualificationSlots === 1 && isGroupStageCompleted
                      ? "bg-brand-gold"
                      : "bg-brand-volt"
                  }`}
                />
                <span>
                  {isMultiGroup
                    ? "Top tiap grup otomatis lolos ke fase gugur"
                    : qualificationSlots > 1
                      ? `Top ${qualificationSlots} Klasemen otomatis lolos ke ${
                          qualificationSlots === 2 ? "Final" : "Semifinal"
                        }`
                      : isGroupStageCompleted
                        ? "Juara ditentukan dari peringkat #1 klasemen akhir"
                        : "Peringkat #1 Puncak Klasemen"}
                </span>
              </div>
              <span>
                Tie-Breaker: Poin &gt; Selisih Gol (GD) &gt; Gol Masuk (GF) &gt;
                Head-to-Head
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
