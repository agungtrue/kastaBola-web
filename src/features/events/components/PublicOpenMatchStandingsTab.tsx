"use client";

import React from "react";
import { BarChart3, Loader2, Radio } from "lucide-react";
import { useOpenMatchRecap } from "@/features/events/hooks/useOpenMatch";

interface PublicOpenMatchStandingsTabProps {
  eventId: string;
  hasLiveMatch?: boolean;
  isEOView?: boolean;
  eventStatus?: string | null;
}

export default function PublicOpenMatchStandingsTab({
  eventId,
  hasLiveMatch = false,
  isEOView = false,
  eventStatus,
}: PublicOpenMatchStandingsTabProps) {
//   console.log({ hasLiveMatch })
  const { data: recap, isLoading } = useOpenMatchRecap(eventId, hasLiveMatch);
  const standings = recap?.standings ?? [];
  const totalMatches = recap?.totalMatches ?? 0;
  const finishedMatches = recap?.finishedMatches ?? 0;
  const isLive = Boolean(hasLiveMatch || recap?.hasLiveMatch);
  const isCompleted =
    eventStatus === "COMPLETED" ||
    (totalMatches > 0 && finishedMatches === totalMatches);

  const klasemenStatus = isCompleted ? "AKHIR" : "SEMENTARA";

  const getRankStatus = (rank: number) => {
    if (rank === 1 && standings[0]?.played > 0) {
      if (isCompleted) {
        return { isChampion: true, isQualified: false, label: "JUARA" };
      }
      return {
        isChampion: false,
        isQualified: true,
        label: "PUNCAK KLASEMEN",
      };
    }
    return null;
  };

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
            {!isCompleted && (
              <p className="text-[11px] text-brand-muted mt-0.5">
                Peringkat tim rompi diperbarui otomatis.
              </p>
            )}
          </div>

          {standings.length > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="px-3 py-1 rounded-xl bg-subcard border border-border-main text-[10px] font-bold text-foreground uppercase tabular-nums">
                LAGA: {finishedMatches} / {totalMatches}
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
        ) : standings.length === 0 ? (
          <div className="py-12 px-4 text-center font-mono text-xs text-brand-muted bg-subcard rounded-2xl border border-dashed border-border-main space-y-2">
            <BarChart3 className="w-8 h-8 mx-auto text-brand-muted/70 mb-1" />
            <p className="font-black text-foreground uppercase text-xs">
              KLASEMEN BELUM TERSEDIA
            </p>
            <p className="text-[11px] text-brand-muted max-w-md mx-auto leading-relaxed">
              {isEOView
                ? "Klasemen tim rompi akan otomatis muncul setelah Anda membagi tim dan memulai pertandingan di tab Tim Rompi."
                : "Klasemen tim rompi akan otomatis tampil setelah penyelenggara membagi tim dan memulai pertandingan."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border border-border-main">
              <table className="w-full text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-subcard border-b border-border-main text-[10px] text-brand-muted uppercase">
                    <th className="py-3 px-2.5 sm:px-3 text-center w-10">#</th>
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
                  {standings.map((row) => {
                    const rankStatus = getRankStatus(row.rank);
                    const form = row.form ?? [];

                    return (
                      <tr
                        key={row.squadId}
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

                        {/* NAMA & WARNA ROMPI */}
                        <td className="py-3 px-2.5 sm:px-3">
                          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                            <div
                              className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center font-bold text-[10px] text-white shrink-0"
                              style={{
                                backgroundColor: row.color || "#0A8F8A",
                              }}
                            >
                              {row.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-black text-foreground uppercase truncate">
                                  {row.name}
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
                        </td>

                        {/* STATISTIK PERTANDINGAN */}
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
                          {row.gf}
                        </td>
                        <td className="py-3 px-2 sm:px-2.5 text-center text-brand-muted">
                          {row.ga}
                        </td>
                        <td className="py-3 px-2 sm:px-2.5 text-center font-bold text-foreground">
                          {row.gd > 0 ? `+${row.gd}` : row.gd}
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

            {/* FOOTER LEGEND */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-brand-muted pt-1">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-sm inline-block ${
                    isCompleted ? "bg-brand-gold" : "bg-brand-volt"
                  }`}
                />
                <span>
                  {isCompleted
                    ? "Juara ditentukan dari peringkat #1 klasemen akhir"
                    : "Peringkat #1 Puncak Klasemen"}
                </span>
              </div>
              <span>
                Tie-Breaker: Poin &gt; Selisih Gol (GD) &gt; Gol Masuk (GF)
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}