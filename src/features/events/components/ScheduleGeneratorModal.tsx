"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  Shuffle,
  Check,
  Loader2,
  Clock,
  Layers,
  Trophy,
  Lightbulb,
} from "lucide-react";
import {
  DrawFormat,
  GenerateSchedulePayload,
  ScheduledMatchItem,
  ScheduleTimeSummary,
} from "../api/manageEventApi";
import ScheduleTimeBudgetBar from "./ScheduleTimeBudgetBar";
import { SmartInput } from "@/components/common/SmartInput";

interface ScheduleGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  confirmedTeamCount: number;
  eventDefaults?: {
    eventDate?: string | null;
    eventType?: string | null;
    durationMinutes?: number;
    pitchCount?: number;
    defaultMatchDuration?: number;
    defaultBreakMinutes?: number;
  };
  matches: ScheduledMatchItem[];
  timeSummary?: ScheduleTimeSummary | null;
  isGenerating: boolean;
  onGenerate: (payload: GenerateSchedulePayload) => void;
  onRequestPublish: () => void;
}

function extractWibStartTime(eventDate?: string | null): string {
  if (!eventDate) return "19:00";
  try {
    const d = new Date(eventDate);
    if (Number.isNaN(d.getTime())) return "19:00";
    const formatted = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(d);
    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(formatted) ? formatted : "19:00";
  } catch {
    return "19:00";
  }
}

function addMinutesToTime(startTime: string, minutesToAdd: number): string {
  const [h, m] = startTime.split(":").map(Number);
  const base = (h || 0) * 60 + (m || 0);
  const total = (((base + minutesToAdd) % 1440) + 1440) % 1440;
  const hh = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const mm = (total % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function ScheduleGeneratorModal({
  isOpen,
  onClose,
  confirmedTeamCount,
  eventDefaults,
  matches,
  timeSummary,
  isGenerating,
  onGenerate,
  onRequestPublish,
}: ScheduleGeneratorModalProps) {
  const [format, setFormat] = useState<DrawFormat>("ROUND_ROBIN");
  const [rentalDurationMinutes, setRentalDurationMinutes] = useState(120);
  const [startTime, setStartTime] = useState("19:00");
  const [matchDurationMinutes, setMatchDurationMinutes] = useState(20);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [pitchCount, setPitchCount] = useState(1);
  const [matchesPerTeam, setMatchesPerTeam] = useState(3);
  const [includeThirdPlace, setIncludeThirdPlace] = useState(false);
  const [groupCount, setGroupCount] = useState(1);
  const [rounds, setRounds] = useState<number>(1);

  // Sinkronkan form dengan data tersimpan di server saat modal dibuka / setelah Auto-Fit
  useEffect(() => {
    if (!isOpen) return;

    if (timeSummary && matches.length > 0) {
      setRentalDurationMinutes(timeSummary.rentalDurationMinutes);
      setStartTime(timeSummary.startTime);
      setMatchDurationMinutes(timeSummary.matchDurationMinutes);
      setBreakMinutes(timeSummary.breakMinutes);
      setPitchCount(timeSummary.pitchCount);
    } else {
      setRentalDurationMinutes(eventDefaults?.durationMinutes ?? 120);
      setStartTime(extractWibStartTime(eventDefaults?.eventDate));
      setMatchDurationMinutes(eventDefaults?.defaultMatchDuration ?? 20);
      setBreakMinutes(eventDefaults?.defaultBreakMinutes ?? 5);
      setPitchCount(eventDefaults?.pitchCount ?? 1);
      if (eventDefaults?.eventType === "KNOCKOUT") {
        setFormat("KNOCKOUT");
      }
    }
  }, [isOpen, timeSummary, matches.length, eventDefaults]);

  // Kalkulasi live preview kapasitas waktu sewa sesuai rumus backend
  const liveAnalysis = useMemo(() => {
    const n = Math.max(0, confirmedTeamCount);
    const safeMatchesPerTeam = Math.max(1, Number(matchesPerTeam) || 3);
    let expectedMatches = 0;

    if (n >= 2) {
      if (format === "LEAGUE_KNOCKOUT") {
        const safeGroupCount = Math.max(
          1,
          Math.min(Number(groupCount) || 1, Math.floor(n / 2)),
        );
        const groupMatches = Math.floor((n * safeMatchesPerTeam) / 2);

        // Fase gugur mengikuti jumlah grup
        let koMatches = 0;
        if (safeGroupCount === 4) {
          // 4 Perempat Final + 2 Semifinal + 1 Final (+1 Juara 3 jika aktif)
          koMatches = includeThirdPlace ? 8 : 7;
        } else {
          // 1, 2, atau 3 grup: 2 Semifinal + 1 Final (+1 Juara 3 jika aktif)
          koMatches = includeThirdPlace ? 4 : 3;
        }
        expectedMatches = groupMatches + koMatches;
      } else if (format === "KNOCKOUT") {
        expectedMatches = n - 1;
      } else if (format === "DOUBLE_ROUND_ROBIN") {
        const effectiveRounds = Math.max(2, Number(rounds) || 2);
        expectedMatches = ((n * (n - 1)) / 2) * effectiveRounds;
      } else {
        const effectiveRounds = Math.max(1, Number(rounds) || 1);
        expectedMatches = ((n * (n - 1)) / 2) * effectiveRounds;
      }
    }

    const safePitches = Math.max(1, Number(pitchCount) || 1);
    const safeRental = Math.max(30, Number(rentalDurationMinutes) || 120);
    const safeMatchDur = Math.max(1, Number(matchDurationMinutes) || 20);
    const safeBreak = Math.max(0, Number(breakMinutes) || 0);

    const totalTimeSlots =
      expectedMatches > 0 ? Math.ceil(expectedMatches / safePitches) : 0;

    const totalUsedMinutes =
      totalTimeSlots > 0
        ? totalTimeSlots * safeMatchDur +
          Math.max(0, totalTimeSlots - 1) * safeBreak
        : 0;

    const remainingMinutes = safeRental - totalUsedMinutes;
    const isOvertime = remainingMinutes < 0;

    const rawRecommended =
      totalTimeSlots > 0
        ? Math.floor(
            (safeRental - Math.max(0, totalTimeSlots - 1) * safeBreak) /
              totalTimeSlots,
          )
        : safeMatchDur;

    const recommendedMatchDuration = Math.max(5, rawRecommended);
    const estimatedEndTime = addMinutesToTime(startTime, totalUsedMinutes);

    const summary: ScheduleTimeSummary = {
      rentalDurationMinutes: safeRental,
      pitchCount: safePitches,
      totalMatches: expectedMatches,
      totalTimeSlots,
      startTime,
      estimatedEndTime,
      matchDurationMinutes: safeMatchDur,
      breakMinutes: safeBreak,
      totalUsedMinutes,
      remainingMinutes,
      isOvertime,
      recommendedMatchDuration,
    };

    return {
      summary,
      rawRecommended,
    };
  }, [
    confirmedTeamCount,
    format,
    rounds,
    matchesPerTeam,
    includeThirdPlace,
    rentalDurationMinutes,
    startTime,
    matchDurationMinutes,
    breakMinutes,
    pitchCount,
    groupCount,
  ]);

  if (!isOpen) return null;

  const buildPayload = (
    shuffle: boolean,
    overrideDuration?: number,
    autoFitDuration = false,
  ): GenerateSchedulePayload => ({
    format,
    rentalDurationMinutes: Math.max(30, Number(rentalDurationMinutes) || 120),
    startTime,
    matchDurationMinutes:
      overrideDuration ?? Math.max(5, Number(matchDurationMinutes) || 20),
    breakMinutes: Math.max(0, Number(breakMinutes) || 0),
    pitchCount: Math.max(1, Number(pitchCount) || 1),
    ...(format === "ROUND_ROBIN" || format === "DOUBLE_ROUND_ROBIN"
      ? {
          rounds:
            format === "DOUBLE_ROUND_ROBIN"
              ? Math.max(2, Number(rounds) || 2)
              : Math.max(1, Number(rounds) || 1),
        }
      : {}),
    ...(format === "LEAGUE_KNOCKOUT"
      ? {
          groupCount: Math.max(1, Number(groupCount) || 1),
          matchesPerTeam: Math.max(1, Number(matchesPerTeam) || 3),
          includeThirdPlace,
        }
      : {}),
    autoFitDuration,
    shuffle,
  });

  const handleApplyAutoFit = (recommendedMinutes: number) => {
    setMatchDurationMinutes(recommendedMinutes);
    // Pertahankan urutan tim jika draft sudah ada (shuffle: false), atau acak jika belum ada
    onGenerate(buildPayload(matches.length === 0, recommendedMinutes, true));
  };

  // Saran format cerdas berdasarkan sisa waktu sewa
  const showDoubleRoundRobinHint =
    format === "ROUND_ROBIN" &&
    rounds === 1 &&
    confirmedTeamCount >= 2 &&
    confirmedTeamCount <= 4 &&
    liveAnalysis.summary.remainingMinutes >= 35;

  const showKnockoutHint =
    format !== "KNOCKOUT" &&
    confirmedTeamCount >= 5 &&
    liveAnalysis.rawRecommended < 12;

  return (
    <div
      onClick={() => {
        if (!isGenerating) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-background/80 backdrop-blur-md p-0 sm:p-4 font-mono select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-card border border-border-main rounded-t-3xl sm:rounded-3xl max-h-[92dvh] sm:max-h-[90dvh] flex flex-col shadow-2xl animate-fade-in overflow-hidden"
      >
        {/* STICKY HEADER */}
        <div className="shrink-0 flex items-start justify-between gap-3 border-b border-border-main px-5 py-4 sm:px-7 sm:py-5 bg-card">
          <div>
            <span className="font-bold text-xs uppercase tracking-wider text-brand-volt flex items-center gap-1.5">
              SMART SCHEDULE & TIME BUDGET ENGINE
            </span>
            <p className="text-[11px] text-brand-muted mt-0.5">
              Sesuaikan durasi sewa lapangan ({confirmedTeamCount} tim
              terkonfirmasi) agar seluruh laga selesai tepat waktu.
            </p>
          </div>
          <button
            type="button"
            disabled={isGenerating}
            onClick={onClose}
            className="text-brand-muted hover:text-foreground p-1.5 rounded-xl bg-subcard border border-border-main cursor-pointer transition-colors disabled:opacity-50 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5 space-y-5 overscroll-contain">
          {/* LIVE TIME BUDGET INDICATOR + TOMBOL AUTO-FIT */}
          <ScheduleTimeBudgetBar
            summary={liveAnalysis.summary}
            rawRecommendedDuration={liveAnalysis.rawRecommended}
            isApplyingAutoFit={isGenerating}
            onApplyAutoFit={handleApplyAutoFit}
          />

          {/* FORMAT SELECTOR */}
          <div className="space-y-2">
            <label className="text-[10px] text-brand-muted uppercase font-bold flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-brand-gold" /> FORMAT
              KOMPETISI
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  value: "ROUND_ROBIN" as const,
                  title: "ROUND-ROBIN",
                  desc: "Trofeo / Liga (1× – 4× Ketemu)",
                },
                {
                  value: "KNOCKOUT" as const,
                  title: "SISTEM GUGUR",
                  desc: "Bracket / Auto-BYE",
                },
                {
                  value: "LEAGUE_KNOCKOUT" as const,
                  title: "SISTEM PENYISIHAN",
                  desc: "Mini Liga & Masuk Semi Final",
                },
              ].map((opt) => {
                const active =
                  opt.value === "ROUND_ROBIN"
                    ? format === "ROUND_ROBIN" ||
                      format === "DOUBLE_ROUND_ROBIN"
                    : format === opt.value;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      if (opt.value === "ROUND_ROBIN") {
                        setFormat(
                          rounds === 2 ? "DOUBLE_ROUND_ROBIN" : "ROUND_ROBIN",
                        );
                      } else {
                        setFormat(opt.value);
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? "bg-brand-volt/10 border-brand-volt text-foreground"
                        : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                    }`}
                  >
                    <p
                      className={`text-[11px] font-black uppercase ${
                        active ? "text-brand-volt" : "text-foreground"
                      }`}
                    >
                      {opt.title}
                    </p>
                    <p className="text-[10px] text-brand-muted mt-0.5">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* SMART FORMAT HINT */}
            {showDoubleRoundRobinHint && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-brand-gold/10 border border-brand-gold/30 rounded-xl px-3.5 py-2.5 text-[10px]">
                <div className="flex items-start gap-2 min-w-0">
                  <Lightbulb className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                  <p className="text-foreground leading-relaxed">
                    Waktu sewa masih sisa{" "}
                    <strong className="font-black text-foreground">
                      {liveAnalysis.summary.remainingMinutes} menit
                    </strong>
                    . Coba 2× ketemu agar lebih puas main!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFormat("DOUBLE_ROUND_ROBIN");
                    setRounds(2);
                  }}
                  className="text-brand-gold font-black underline shrink-0 self-start sm:self-center pl-5.5 sm:pl-0 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  PAKAI 2X KETEMU
                </button>
              </div>
            )}

            {showKnockoutHint && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-brand-gold/10 border border-brand-gold/30 rounded-xl px-3.5 py-2.5 text-[10px]">
                <div className="flex items-start gap-2 min-w-0">
                  <Lightbulb className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                  <p className="text-foreground leading-relaxed">
                    {confirmedTeamCount} tim dengan Round-Robin membuat durasi
                    per game sangat singkat. Gunakan Sistem Gugur agar lebih
                    ideal.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setFormat("KNOCKOUT")}
                  className="text-brand-gold font-black underline shrink-0 self-start sm:self-center pl-5.5 sm:pl-0 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  UBAH KE GUGUR
                </button>
              </div>
            )}
          </div>

          {/* JUMLAH PERTEMUAN (ROUND-ROBIN / TROFEO) */}
          {(format === "ROUND_ROBIN" || format === "DOUBLE_ROUND_ROBIN") && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-subcard border border-brand-volt/30 rounded-2xl px-3.5 py-2.5">
              <div>
                <p className="text-[10px] font-black text-foreground uppercase">
                  Jumlah Pertemuan (Putaran)
                </p>
                <p className="text-[9px] text-brand-muted">
                  Pilih 3× Ketemu untuk Trofeo 3 tim (9 match).
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4].map((r) => {
                  const active =
                    (format === "DOUBLE_ROUND_ROBIN" ? 2 : rounds) === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRounds(r);
                        setFormat(
                          r === 2 ? "DOUBLE_ROUND_ROBIN" : "ROUND_ROBIN",
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer ${
                        active
                          ? "bg-brand-volt text-black"
                          : "bg-card border border-border-main text-brand-muted hover:text-foreground"
                      }`}
                    >
                      {r}×
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {format === "LEAGUE_KNOCKOUT" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-subcard border border-brand-volt/30 rounded-2xl p-3.5">
              <div>
                <label className="text-[9px] text-brand-muted uppercase block font-bold">
                  JUMLAH GRUP
                </label>
                <SmartInput
                  type="number"
                  min={1}
                  max={Math.max(1, Math.floor(confirmedTeamCount / 2))}
                  step={1}
                  emptyNumberFallback={1}
                  value={groupCount}
                  onValueChange={setGroupCount}
                  className="w-full bg-card border border-border-main rounded-xl px-2.5 py-1.5 text-xs font-bold text-foreground outline-none mt-1 focus:border-brand-volt transition-colors"
                />
                <p className="text-[9px] text-brand-muted mt-1">
                  1 = Liga tunggal, 2 = Grup A-B, 4 = Grup A-D (QF).
                </p>
              </div>

              <div>
                <label className="text-[9px] text-brand-muted uppercase block font-bold">
                  MAIN PER TIM (FASE GRUP)
                </label>
                <SmartInput
                  type="number"
                  min={1}
                  max={Math.max(
                    1,
                    Math.ceil(confirmedTeamCount / Math.max(1, groupCount)) - 1,
                  )}
                  step={1}
                  emptyNumberFallback={1}
                  value={matchesPerTeam}
                  onValueChange={setMatchesPerTeam}
                  className="w-full bg-card border border-border-main rounded-xl px-2.5 py-1.5 text-xs font-bold text-foreground outline-none mt-1 focus:border-brand-volt transition-colors"
                />
                <p className="text-[9px] text-brand-muted mt-1">
                  Jumlah laga tiap tim di dalam grupnya (maks tim/grup - 1).
                </p>
              </div>

              <div className="flex flex-col justify-center">
                <label className="text-[9px] text-brand-muted uppercase block font-bold mb-1.5">
                  PEREBUTAN JUARA 3
                </label>
                <button
                  type="button"
                  onClick={() => setIncludeThirdPlace((prev) => !prev)}
                  className={`w-full py-2 px-3 rounded-xl border text-[10px] font-bold uppercase text-left transition-colors cursor-pointer ${
                    includeThirdPlace
                      ? "bg-brand-volt/10 border-brand-volt text-brand-volt"
                      : "bg-card border-border-main text-foreground"
                  }`}
                >
                  {includeThirdPlace
                    ? "AKTIF (ADA LAGA JUARA 3)"
                    : "NONAKTIF (JUARA 3 BERSAMA)"}
                </button>
                <p className="text-[9px] text-brand-muted mt-1">
                  Nonaktifkan untuk hemat 1 slot waktu (Juara 3 Bersama).
                </p>
              </div>
            </div>
          )}

          {/* PARAMETER WAKTU SEWA & LAPANGAN */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 bg-subcard p-4 rounded-2xl border border-border-main">
            <div>
              <label className="text-[9px] text-brand-muted uppercase block font-bold">
                SEWA (MENIT)
              </label>
              <SmartInput
                type="number"
                min={30}
                max={720}
                step={15}
                emptyNumberFallback={30}
                value={rentalDurationMinutes}
                onValueChange={setRentalDurationMinutes}
                className="w-full bg-card border border-brand-volt/40 rounded-xl px-2.5 py-1.5 text-xs font-black text-brand-volt outline-none mt-1 focus:border-brand-volt transition-colors"
              />
            </div>

            <div>
              <label className="text-[9px] text-brand-muted uppercase block font-bold">
                KICK-OFF AWAL
              </label>
              <SmartInput
                type="time"
                value={startTime}
                onValueChange={setStartTime}
                className="w-full bg-card border border-border-main rounded-xl px-2 py-1.5 text-xs font-bold text-foreground outline-none mt-1 focus:border-brand-volt transition-colors"
              />
            </div>

            <div>
              <label className="text-[9px] text-brand-muted uppercase block font-bold">
                PER GAME (MNT)
              </label>
              <SmartInput
                type="number"
                min={5}
                max={120}
                step={1}
                emptyNumberFallback={5}
                value={matchDurationMinutes}
                onValueChange={setMatchDurationMinutes}
                className="w-full bg-card border border-border-main rounded-xl px-2.5 py-1.5 text-xs font-bold text-foreground outline-none mt-1 focus:border-brand-volt transition-colors"
              />
            </div>

            <div>
              <label className="text-[9px] text-brand-muted uppercase block font-bold">
                JEDA (MENIT)
              </label>
              <SmartInput
                type="number"
                min={0}
                max={60}
                step={1}
                emptyNumberFallback={0}
                value={breakMinutes}
                onValueChange={setBreakMinutes}
                className="w-full bg-card border border-border-main rounded-xl px-2.5 py-1.5 text-xs font-bold text-foreground outline-none mt-1 focus:border-brand-volt transition-colors"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="text-[9px] text-brand-muted uppercase block font-bold">
                JML LAPANGAN
              </label>
              <SmartInput
                type="number"
                min={1}
                max={10}
                step={1}
                emptyNumberFallback={1}
                value={pitchCount}
                onValueChange={setPitchCount}
                className="w-full bg-card border border-border-main rounded-xl px-2.5 py-1.5 text-xs font-bold text-foreground outline-none mt-1 focus:border-brand-volt transition-colors"
              />
            </div>

            {matches.length > 0 && (
              <div className="col-span-2 sm:col-span-5 pt-1">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onGenerate(buildPayload(false))}
                  className="w-full bg-card border border-border-main hover:border-brand-volt/40 text-foreground font-bold py-2.5 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Clock className="w-3.5 h-3.5 text-brand-volt" />
                  <span>TERAPKAN WAKTU SAJA (TANPA ACAK ULANG)</span>
                </button>
              </div>
            )}
          </div>

          {/* PREVIEW MATCH LIST */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-brand-volt" />
                PRATINJAU JADWAL ({matches.length} PERTANDINGAN)
              </span>
              {matches.length > 0 && (
                <span className="text-[9px] font-bold text-yellow-500 bg-yellow-500/10 border border-yellow-500/25 px-2 py-0.5 rounded-full">
                  DRAFT TERSIMPAN
                </span>
              )}
            </div>

            {matches.length > 0 ? (
              <div className="space-y-2">
                {matches.map((m) => {
                  const homeLogo = m.homeLogoUrl || null;
                  const awayLogo = m.awayLogoUrl || null;
                  const homeName =
                    typeof m.homeTeam === "string"
                      ? m.homeTeam
                      : m.homeTeam || "-";
                  const awayName =
                    typeof m.awayTeam === "string"
                      ? m.awayTeam
                      : m.awayTeam || "-";

                  return (
                    <div
                      key={m.id}
                      className="bg-subcard border border-border-main rounded-2xl p-3.5 space-y-2.5 text-xs font-mono"
                    >
                      {/* Header: Match Number, Round & Kickoff Time */}
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase border-b border-border-main pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-brand-volt">
                            #{m.matchNumber}
                          </span>
                          <span className="text-foreground">{m.round}</span>
                        </div>
                        <span className="text-brand-muted flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3 text-brand-volt" /> {m.time}{" "}
                          WIB
                        </span>
                      </div>

                      {/* Matchup: Home Logo + Name vs Away Name + Logo */}
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 font-black text-foreground uppercase">
                        {/* Home Team */}
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-card border border-border-main overflow-hidden flex items-center justify-center shrink-0 text-[10px] text-brand-gold">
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
                          <span className="truncate text-[11px] sm:text-xs">
                            {homeName}
                          </span>
                        </div>

                        {/* VS Badge */}
                        <span className="text-brand-muted text-[10px] font-bold px-2 py-0.5 bg-card rounded-md border border-border-main shrink-0">
                          VS
                        </span>

                        {/* Away Team */}
                        <div className="flex items-center justify-end gap-2 min-w-0">
                          <span className="truncate text-right text-[11px] sm:text-xs">
                            {awayName}
                          </span>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-card border border-border-main overflow-hidden flex items-center justify-center shrink-0 text-[10px] text-brand-gold">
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
                  );
                })}
              </div>
            ) : (
              <div className="bg-subcard/50 border border-dashed border-border-main rounded-2xl p-6 text-center text-[11px] text-brand-muted">
                Tekan tombol <b>&quot;GENERATE / ACAK JADWAL&quot;</b> di bawah
                untuk menyusun pertandingan.
              </div>
            )}
          </div>
        </div>

        {/* STICKY FOOTER (SELALU TERLIHAT DI MOBILE & DESKTOP) */}
        <div className="shrink-0 px-5 py-3.5 sm:px-7 sm:py-4 border-t border-border-main bg-card space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => onGenerate(buildPayload(true))}
              className="w-full bg-subcard hover:bg-brand-volt/10 border border-brand-volt/40 text-foreground hover:text-brand-volt font-black py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-brand-volt" />
                  <span>MEMPROSES JADWAL...</span>
                </>
              ) : (
                <>
                  <Shuffle className="w-4 h-4 text-brand-gold" />
                  <span>
                    {matches.length > 0
                      ? "ACAK ULANG JADWAL"
                      : "GENERATE JADWAL"}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isGenerating || matches.length === 0}
              onClick={onRequestPublish}
              className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 hover:opacity-90 shadow-lg shadow-brand-volt/10 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>PUBLISH KE PUBLIK</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
