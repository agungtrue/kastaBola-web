"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, ChevronRight, Users } from "lucide-react";
import { AddPlayerDialog } from "@/features/teams/components/AddPlayerDialog";
import {
  DisplayPlayer,
  calculatePlayerKprRating,
} from "../types/team-detail.types";

interface TeamRosterTabProps {
  teamId: string;
  players: DisplayPlayer[];
  isOwner: boolean;
}

export function TeamRosterTab({
  teamId,
  players,
  isOwner,
}: TeamRosterTabProps) {
  const router = useRouter();

  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 shadow-xl space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-black text-foreground uppercase tracking-wider">
            DAFTAR PEMAIN
          </h2>
          <p className="text-xs text-brand-muted font-mono mt-0.5">
            {isOwner
              ? "Pemain terdaftar yang dapat dipilih saat menyusun Lineup Laga."
              : "Skuad resmi terdaftar pada tim ini. Klik baris pemain untuk melihat statistik individu."}
          </p>
        </div>

        {isOwner && <AddPlayerDialog teamId={teamId} />}
      </div>

      {players.length === 0 ? (
        <div className="bg-subcard border border-border-main rounded-2xl p-10 text-center font-mono text-xs text-brand-muted space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-card border border-border-main flex items-center justify-center mx-auto text-brand-muted">
            <Users className="w-6 h-6" />
          </div>
          <p className="font-bold text-foreground uppercase text-sm">
            BELUM ADA PEMAIN TERDAFTAR
          </p>
          <p className="text-[11px] text-brand-muted">
            {isOwner
              ? "Klik tombol tambah pemain di atas untuk mulai mengisi roster tim."
              : "Kapten tim belum menambahkan anggota skuad."}
          </p>
        </div>
      ) : (
        <div className="bg-subcard border border-border-main rounded-2xl overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="text-brand-muted border-b border-border-main uppercase tracking-widest bg-card/80 text-[10px] sm:text-[11px]">
                  <th className="py-3.5 px-3 sm:px-4 sticky left-0 z-20 bg-card/95 backdrop-blur-sm">
                    PEMAIN
                  </th>
                  <th className="py-3.5 px-3 text-center">POSISI</th>
                  <th className="py-3.5 px-3 text-center">MATCH</th>
                  <th className="py-3.5 px-3 text-center text-brand-gold">
                    GOL
                  </th>
                  <th className="py-3.5 px-3 text-center text-brand-volt">
                    ASSIST
                  </th>
                  <th className="py-3.5 px-3 text-center text-blue-500 dark:text-blue-400">
                    CLEAN SHEET
                  </th>
                  <th className="py-3.5 px-3 text-center text-brand-volt">
                    RATING
                  </th>
                  <th className="py-3.5 px-3 sm:px-4 text-center">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-main/60 text-foreground">
                {players.map((p) => {
                  const rating = calculatePlayerKprRating(p);
                  const isDefensive =
                    p.position === "GK" || p.position === "DF";
                  const playerHref = `/p/${encodeURIComponent(
                    p.nickname || p.username || p.id,
                  )}`;

                  return (
                    <tr
                      key={p.id}
                      role="link"
                      tabIndex={0}
                      onClick={() => router.push(playerHref)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(playerHref);
                        }
                      }}
                      className="group hover:bg-card/80 active:bg-card focus-visible:outline-none focus-visible:bg-card transition-colors cursor-pointer"
                    >
                      {/* KOLOM PEMAIN (AVATAR ROUNDED-FULL + NOMOR + NAMA + VERIFIED) */}
                      <td className="py-3 px-3 sm:px-4 whitespace-nowrap sticky left-0 z-10 bg-subcard group-hover:bg-card transition-colors">
                        <div className="flex items-center gap-3">
                          {/* AVATAR ROUNDED-FULL + BADGE NOMOR PUNGGUNG */}
                          <div className="relative shrink-0">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-background border border-border-main ring-1 ring-brand-volt/25 group-hover:ring-brand-volt/60 flex items-center justify-center font-mono font-black text-xs text-brand-volt overflow-hidden transition-all shadow-sm">
                              {p.avatarUrl ? (
                                <img
                                  src={p.avatarUrl}
                                  alt={p.nickname || p.fullName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="tabular-nums">
                                  #{p.number}
                                </span>
                              )}
                            </div>

                            {/* PILL NOMOR PUNGGUNG (SAAT MEMAKAI AVATAR) */}
                            {p.avatarUrl && (
                              <span className="absolute -bottom-1 -left-1 px-1.5 py-0.5 rounded-full bg-background text-foreground border border-border-main font-mono font-black text-[9px] leading-none tabular-nums shadow">
                                #{p.number}
                              </span>
                            )}

                            {/* BADGE KAPTEN */}
                            {p.isCaptain && (
                              <span
                                title="Team Captain"
                                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-gold text-brand-dark font-black font-mono text-[9px] flex items-center justify-center border border-subcard shadow-sm"
                              >
                                C
                              </span>
                            )}
                          </div>

                          {/* NAMA PANGGILAN & NAMA LENGKAP */}
                          <div className="font-sans min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-xs sm:text-sm text-foreground group-hover:text-brand-volt transition-colors truncate max-w-[130px] sm:max-w-[190px]">
                                {p.nickname}
                              </span>

                              {p.isVerified && (
                                <BadgeCheck
                                  className="w-3.5 h-3.5 text-brand-volt shrink-0"
                                  title="Verified Player"
                                />
                              )}
                            </div>

                            {p.fullName && p.fullName !== p.nickname && (
                              <span className="block text-[10px] sm:text-[11px] font-mono text-brand-muted truncate max-w-[130px] sm:max-w-[190px]">
                                {p.fullName}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* POSISI */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center min-w-[38px] px-2 py-0.5 rounded-md font-mono font-black text-[10px] tracking-wider ${
                            p.position === "GK"
                              ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/25"
                              : p.position === "DF"
                                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25"
                                : p.position === "MF"
                                  ? "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/25"
                                  : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/25"
                          }`}
                        >
                          {p.position}
                        </span>
                      </td>

                      {/* MATCH */}
                      <td className="py-3 px-3 text-center font-mono font-bold text-xs sm:text-sm text-foreground tabular-nums">
                        {p.matchesPlayed}
                      </td>

                      {/* GOL */}
                      <td className="py-3 px-3 text-center font-mono font-bold text-xs sm:text-sm text-brand-gold tabular-nums">
                        {p.goalsCount}
                      </td>

                      {/* ASSIST */}
                      <td className="py-3 px-3 text-center font-mono font-bold text-xs sm:text-sm text-brand-volt tabular-nums">
                        {p.assistsCount}
                      </td>

                      {/* CLEAN SHEET */}
                      <td className="py-3 px-3 text-center font-mono font-bold text-xs sm:text-sm text-blue-500 dark:text-blue-400 tabular-nums">
                        {isDefensive ? p.cleanSheetsCount : "-"}
                      </td>

                      {/* RATING */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center min-w-[44px] px-2.5 py-1 rounded-lg bg-brand-volt/10 border border-brand-volt/25 group-hover:border-brand-volt/50 font-mono font-black text-xs text-brand-volt tabular-nums transition-colors">
                          {rating}
                        </span>
                      </td>

                      {/* STATUS & CHEVRON */}
                      <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                              p.isActive
                                ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                                : "bg-card text-brand-muted border-border-main"
                            }`}
                          >
                            {p.isActive ? "AKTIF" : "NONAKTIF"}
                          </span>
                          <ChevronRight className="w-4 h-4 text-brand-muted/60 group-hover:text-brand-volt group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
