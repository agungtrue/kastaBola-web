"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  RefreshCw,
  Wand2,
} from "lucide-react";
import ScheduleTimeBudgetBar from "./ScheduleTimeBudgetBar";
import MatchScoreModal, { ManageMatchModalItem } from "./MatchScoreModal";
import { PremiumEventBanner } from "@/features/subscriptions/components/PremiumEventBanner";

type ScheduleTimeSummaryProp = React.ComponentProps<
  typeof ScheduleTimeBudgetBar
>["summary"];

export interface ManageDrawingEventInfo {
  id: string;
  scheduleStatus?: string | null;
  maxSlots: number;
  eventType: string;
  isPremiumUnlocked: boolean;
}

export interface ManageScheduleMatchItem {
  id: string;
  matchNumber: number;
  round: string;
  time: string;
  pitch: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamId?: string | null;
  awayTeamId?: string | null;
  homeLogoUrl?: string | null;
  awayLogoUrl?: string | null;
  homeScore?: number | null;
  awayScore?: number | null;
  status: string;
}

interface ManageEventDrawingTabProps {
  isActivatingPremium?: boolean;
  onActivateEventPremium?: () => void;
  event: ManageDrawingEventInfo;
  eventSlug: string;
  confirmedCount: number;
  scheduleMatches: ManageScheduleMatchItem[];
  isScheduleLoading: boolean;
  scheduleTimeSummary?: ScheduleTimeSummaryProp | null;
  isApplyingAutoFit: boolean;
  onApplyAutoFit: (recommendedMinutes: number) => void;
  onOpenGeneratorModal: () => void;
  onOpenReDrawConfirmModal: () => void;
  onOpenPublishConfirmModal: () => void;
}

export default function ManageEventDrawingTab({
  onActivateEventPremium,
  isActivatingPremium,
  event,
  eventSlug,
  confirmedCount,
  scheduleMatches,
  isScheduleLoading,
  scheduleTimeSummary,
  isApplyingAutoFit,
  onApplyAutoFit,
  onOpenGeneratorModal,
  onOpenReDrawConfirmModal,
  onOpenPublishConfirmModal,
}: ManageEventDrawingTabProps) {
  const [selectedMatchForScore, setSelectedMatchForScore] =
    useState<ManageMatchModalItem | null>(null);

  const isSparingMode = event.eventType === "SPARING";

  const isScheduleLocked = useMemo(
    () =>
      scheduleMatches.some(
        (m) => m.status === "LIVE" || m.status === "FINISHED",
      ),
    [scheduleMatches],
  );

  // HIDE KONTEN JADWAL & BAGAN SEPENUHNYA JIKA BELUM UNLOCKED
  if (!event?.isPremiumUnlocked) {
    return (
      <div className="space-y-6 font-mono text-xs">
        <PremiumEventBanner
          featureName="Generator Jadwal & Bagan Pertandingan"
          description="Fitur ini adalah bagian dari Premium Event KastaBola. Aktifkan untuk menggunakan kuota paket aktif Anda dan membuka jadwal otomatis, klasemen real-time, Match Engine, serta Final Draw."
          onAction={onActivateEventPremium}
          isLoading={isActivatingPremium}
          ctaLabel="AKTIFKAN JADWAL & BAGAN (PRO)"
        />
      </div>
    );
  }

  // MODE SPARING: HANYA TAMPILKAN KARTU PERTANDINGAN & AKSI MATCH ENGINE / SKOR CEPAT
  if (isSparingMode) {
    return (
      <>
        <div className="space-y-6 font-mono text-xs">
          <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-7 space-y-4 shadow-xl">
            {isScheduleLoading ? (
              <div className="py-10 flex items-center justify-center text-brand-volt">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : scheduleMatches.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {scheduleMatches.map((m) => {
                  const isMatchFinished =
                    m.status?.toUpperCase() === "FINISHED";
                  const isMatchReadyToScore = Boolean(
                    m.homeTeamId && m.awayTeamId,
                  );
                  const hasScore = m.status === "LIVE" || isMatchFinished;

                  return (
                    <div
                      key={m.id}
                      className={`bg-subcard border rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between transition-colors ${
                        m.status === "LIVE"
                          ? "border-brand-volt/60"
                          : isMatchFinished
                            ? "border-emerald-500/30"
                            : "border-border-main"
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-center text-[10px] text-brand-muted border-b border-border-main pb-2 gap-2">
                          <span className="text-brand-volt font-bold uppercase truncate">
                            {m.round || "SPARING MATCH"}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span>{m.time} WIB</span>
                            <span
                              className={`px-1.5 py-0.5 rounded font-black text-[9px] uppercase ${
                                m.status === "LIVE"
                                  ? "bg-brand-volt/15 text-brand-volt animate-pulse"
                                  : isMatchFinished
                                    ? "bg-emerald-500/15 text-emerald-500 dark:text-emerald-400"
                                    : "bg-card text-brand-muted border border-border-main"
                              }`}
                            >
                              {isMatchFinished ? "FT" : m.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-xs sm:text-sm font-bold pt-3">
                          <span className="text-foreground uppercase truncate max-w-[38%]">
                            {m.homeTeam}
                          </span>

                          {hasScore ? (
                            <span className="text-brand-volt font-black text-xs sm:text-sm px-3 py-1 bg-card rounded-lg border border-brand-volt/30 tracking-wider">
                              {m.homeScore ?? 0} : {m.awayScore ?? 0}
                            </span>
                          ) : (
                            <span className="text-brand-muted text-[10px] px-2.5 py-1 bg-card rounded border border-border-main">
                              VS
                            </span>
                          )}

                          <span className="text-foreground uppercase truncate max-w-[38%] text-right">
                            {m.awayTeam}
                          </span>
                        </div>
                      </div>

                      {/* FOOTER AKSI INPUT SKOR EO */}
                      <div className="pt-3 border-t border-border-main">
                        {isMatchFinished ? (
                          <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>PERTANDINGAN SELESAI</span>
                          </div>
                        ) : isMatchReadyToScore ? (
                          <div className="grid grid-cols-2 gap-2.5">
                            <Link
                              href={`/e/${eventSlug}/manage/match/${m.id}`}
                              className="py-2.5 px-3 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                            >
                              MATCH ENGINE
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedMatchForScore({
                                  id: m.id,
                                  matchNumber: m.matchNumber,
                                  round: m.round,
                                  time: m.time,
                                  pitch: m.pitch,
                                  homeTeam: m.homeTeam,
                                  awayTeam: m.awayTeam,
                                  homeScore: m.homeScore ?? null,
                                  awayScore: m.awayScore ?? null,
                                  status: m.status,
                                })
                              }
                              className="py-2.5 px-3 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-brand-volt/20 transition-colors cursor-pointer"
                            >
                              SKOR CEPAT
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-brand-muted italic flex items-center gap-1.5">
                            <Lock className="w-3 h-3 shrink-0" /> Menunggu tim
                            lawan terkonfirmasi
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-subcard border border-dashed border-border-main rounded-2xl p-8 text-center text-brand-muted space-y-1.5">
                <p className="font-bold text-foreground uppercase">
                  BELUM ADA PERTANDINGAN SPARING
                </p>
                <p className="text-[11px] text-brand-muted">
                  Pastikan tim lawan sudah terkonfirmasi di tab Peserta untuk
                  memulai Match Engine atau input skor.
                </p>
              </div>
            )}
          </div>
        </div>

        <MatchScoreModal
          isOpen={Boolean(selectedMatchForScore)}
          onClose={() => setSelectedMatchForScore(null)}
          eventId={event.id}
          match={selectedMatchForScore}
        />
      </>
    );
  }

  return (
    <>
      <div className="space-y-6 font-mono text-xs">
        <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          {/* STATUS HEADER CONTROL */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-main pb-5">
            <div>
              <h3 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
                <span>GENERATOR JADWAL & BAGAN PERTANDINGAN</span>
              </h3>
              <p className="text-[11px] text-brand-muted mt-0.5">
                Buat dan acak ulang (re-draw) jadwal pertandingan otomatis
                sebelum dipublikasikan ke publik.
              </p>
            </div>

            {/* ACTION TRIGGER BUTTONS (AUTO-HIDE RE-DRAW SAAT LAGA BERJALAN) */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {event.scheduleStatus === "PUBLISHED" ? (
                !isScheduleLocked && (
                  <button
                    type="button"
                    onClick={onOpenReDrawConfirmModal}
                    className="bg-subcard text-yellow-600 dark:text-yellow-400 hover:text-foreground border border-yellow-500/30 px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" /> RE-DRAW / ACAK ULANG
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={onOpenGeneratorModal}
                  className="bg-btn-volt-bg text-btn-volt-text font-black px-5 py-2.5 rounded-xl uppercase text-xs flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-brand-volt/10 cursor-pointer"
                >
                  {event.scheduleStatus === "DRAFT"
                    ? "BUKA PREVIEW & EDIT DRAFT"
                    : "GENERATE DRAFT JADWAL"}
                </button>
              )}
            </div>
          </div>

          {/* DRAWING STATUS OVERVIEW BANNER */}
          <div className="bg-subcard border border-border-main p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-card border border-brand-volt/30 flex items-center justify-center text-brand-volt shrink-0 font-bold">
                {confirmedCount}/{event.maxSlots}
              </div>
              <div>
                <p className="text-foreground font-bold uppercase text-xs">
                  TIM TERKONFIRMASI ({confirmedCount} TIM)
                </p>
                <p className="text-[10px] text-brand-muted">
                  {confirmedCount >= 2
                    ? "Syarat minimal tim terpenuhi. Siap membuat acakan jadwal."
                    : "Butuh minimal 2 tim terkonfirmasi untuk generate jadwal."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-[10px] text-brand-muted font-bold uppercase">
                STATUS:
              </span>
              {event.scheduleStatus === "PUBLISHED" ? (
                <span className="bg-brand-volt/10 text-brand-volt border border-brand-volt/30 px-3 py-1 rounded-full font-bold text-[10px] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> PUBLISHED (AKTIF)
                </span>
              ) : event.scheduleStatus === "DRAFT" ? (
                <span className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/30 px-3 py-1 rounded-full font-bold text-[10px]">
                  DRAFT (PREVIEW)
                </span>
              ) : (
                <span className="bg-card text-brand-muted border border-border-main px-3 py-1 rounded-full text-[10px]">
                  BELUM DIGENERATE
                </span>
              )}
            </div>
          </div>

          {/* TIME BUDGET BAR (HIDDEN SAAT JADWAL SUDAH TERKUNCI LAGA BERJALAN) */}
          {scheduleTimeSummary &&
            scheduleMatches.length > 0 &&
            !isScheduleLocked && (
              <ScheduleTimeBudgetBar
                summary={scheduleTimeSummary}
                isApplyingAutoFit={isApplyingAutoFit}
                onApplyAutoFit={onApplyAutoFit}
              />
            )}

          {/* DISPLAY SCHEDULE MATCHES FROM DB */}
          {isScheduleLoading ? (
            <div className="py-10 flex items-center justify-center text-brand-volt">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : scheduleMatches.length > 0 ? (
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-foreground uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-brand-volt" />
                  DAFTAR PERTANDINGAN ({scheduleMatches.length} MATCHES)
                </span>

                {event.scheduleStatus !== "PUBLISHED" && (
                  <button
                    type="button"
                    onClick={onOpenPublishConfirmModal}
                    className="bg-btn-volt-bg text-btn-volt-text font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> PUBLISH JADWAL KE PUBLIK
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {scheduleMatches.map((m) => {
                  const isMatchFinished =
                    m.status?.toUpperCase() === "FINISHED";
                  const isMatchReadyToScore =
                    event.scheduleStatus === "PUBLISHED" &&
                    Boolean(m.homeTeamId && m.awayTeamId);
                  const hasScore = m.status === "LIVE" || isMatchFinished;

                  const homeLogo =
                    m.homeLogoUrl ||
                    null;
                  const awayLogo =
                    m.awayLogoUrl ||
                    null;
                  const homeName = m.homeTeam || "TBD";
                  const awayName = m.awayTeam || "TBD";

                  return (
                    <div
                      key={m.id}
                      className={`bg-subcard border rounded-3xl p-4 sm:p-5 space-y-3.5 flex flex-col justify-between shadow-sm transition-colors font-mono ${
                        m.status === "LIVE"
                          ? "border-brand-volt/60 bg-brand-volt/[0.03]"
                          : isMatchFinished
                            ? "border-emerald-500/30"
                            : "border-border-main"
                      }`}
                    >
                      <div className="space-y-3.5">
                        {/* HEADER: MATCH NUMBER, ROUND, TIME & STATUS */}
                        <div className="flex items-center justify-between gap-2 text-[10px] text-brand-muted border-b border-border-main pb-2.5">
                          <span className="text-brand-volt font-black uppercase truncate">
                            #{m.matchNumber} • {m.round}
                          </span>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-bold">
                              {m.time} WIB
                              {scheduleTimeSummary &&
                              scheduleTimeSummary.pitchCount > 1
                                ? ` • ${m.pitch}`
                                : ""}
                            </span>
                            {event.scheduleStatus === "PUBLISHED" && (
                              <span
                                className={`px-2 py-0.5 rounded-full font-black text-[9px] uppercase tracking-wider ${
                                  m.status === "LIVE"
                                    ? "bg-brand-volt/15 text-brand-volt border border-brand-volt/30 animate-pulse"
                                    : isMatchFinished
                                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25"
                                      : "bg-card text-brand-muted border border-border-main"
                                }`}
                              >
                                {isMatchFinished ? "FT" : m.status}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* MATCHUP: HOME LOGO + NAME | SCORE / VS | AWAY NAME + LOGO */}
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
                          {/* Home Team */}
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-card border border-border-main ring-1 ring-brand-gold/20 overflow-hidden flex items-center justify-center shrink-0 text-[10px] font-black text-brand-gold">
                              {homeLogo ? (
                                <img
                                  src={homeLogo}
                                  alt={homeName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                homeName.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <span className="font-black text-foreground uppercase text-[11px] sm:text-xs leading-tight line-clamp-2">
                              {homeName}
                            </span>
                          </div>

                          {/* Center Score / VS Badge */}
                          <div className="shrink-0 flex items-center justify-center">
                            {hasScore ? (
                              <span className="text-brand-volt font-black text-xs sm:text-sm px-2.5 sm:px-3 py-1 bg-card rounded-xl border border-brand-volt/30 tracking-wider tabular-nums shadow-inner">
                                {m.homeScore ?? 0} : {m.awayScore ?? 0}
                              </span>
                            ) : (
                              <span className="text-brand-muted font-bold text-[10px] px-2.5 py-1 bg-card rounded-lg border border-border-main">
                                VS
                              </span>
                            )}
                          </div>

                          {/* Away Team */}
                          <div className="flex items-center justify-end gap-2 min-w-0">
                            <span className="font-black text-foreground uppercase text-[11px] sm:text-xs leading-tight line-clamp-2 text-right">
                              {awayName}
                            </span>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-card border border-border-main ring-1 ring-brand-gold/20 overflow-hidden flex items-center justify-center shrink-0 text-[10px] font-black text-brand-gold">
                              {awayLogo ? (
                                <img
                                  src={awayLogo}
                                  alt={awayName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                awayName.slice(0, 2).toUpperCase()
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* FOOTER AKSI INPUT SKOR EO */}
                      {event.scheduleStatus === "PUBLISHED" && (
                        <div className="pt-3 border-t border-border-main">
                          {isMatchFinished ? (
                            <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>PERTANDINGAN SELESAI</span>
                            </div>
                          ) : isMatchReadyToScore ? (
                            <div className="grid grid-cols-2 gap-2">
                              <Link
                                href={`/e/${eventSlug}/manage/match/${m.id}`}
                                className="py-2.5 px-3 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shadow-sm"
                              >
                                <span>MATCH ENGINE</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedMatchForScore({
                                    id: m.id,
                                    matchNumber: m.matchNumber,
                                    round: m.round,
                                    time: m.time,
                                    pitch: m.pitch,
                                    homeTeam: m.homeTeam,
                                    awayTeam: m.awayTeam,
                                    homeScore: m.homeScore ?? null,
                                    awayScore: m.awayScore ?? null,
                                    status: m.status,
                                  })
                                }
                                className="py-2.5 px-3 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-brand-volt/20 transition-colors cursor-pointer"
                              >
                                <span>SKOR CEPAT</span>
                              </button>
                            </div>
                          ) : (
                            <div className="w-full py-2 px-3 rounded-xl bg-card/60 border border-border-main text-[10px] text-brand-muted italic flex items-center justify-center gap-1.5">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>Menunggu hasil babak sebelumnya</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-subcard border border-dashed border-border-main rounded-2xl p-10 text-center text-brand-muted space-y-2">
              <Wand2 className="w-8 h-8 mx-auto text-brand-muted mb-2" />
              <p className="font-bold text-foreground">
                JADWAL PERTANDINGAN BELUM DIGENERATE
              </p>
              <p className="text-[11px] text-brand-muted max-w-sm mx-auto">
                Klik tombol <b>&quot;GENERATE DRAFT JADWAL&quot;</b> di atas
                untuk membuat urutan pertandingan dan melakukan pratinjau
                sebelum dipublikasikan.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL INPUT SKOR EO */}
      <MatchScoreModal
        isOpen={Boolean(selectedMatchForScore)}
        onClose={() => setSelectedMatchForScore(null)}
        eventId={event.id}
        match={selectedMatchForScore}
      />
    </>
  );
}
