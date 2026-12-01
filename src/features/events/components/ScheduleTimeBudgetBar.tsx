"use client";

import React from "react";
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Loader2,
} from "lucide-react";
import { ScheduleTimeSummary } from "../api/manageEventApi";

interface ScheduleTimeBudgetBarProps {
  summary: ScheduleTimeSummary;
  rawRecommendedDuration?: number;
  isApplyingAutoFit?: boolean;
  onApplyAutoFit?: (recommendedMinutes: number) => void;
}

export default function ScheduleTimeBudgetBar({
  summary,
  rawRecommendedDuration,
  isApplyingAutoFit = false,
  onApplyAutoFit,
}: ScheduleTimeBudgetBarProps) {
  const {
    rentalDurationMinutes,
    pitchCount,
    totalMatches,
    startTime,
    estimatedEndTime,
    matchDurationMinutes,
    totalUsedMinutes,
    remainingMinutes,
    isOvertime,
    recommendedMatchDuration,
  } = summary;

  const usagePct =
    rentalDurationMinutes > 0
      ? Math.min(100, Math.round((totalUsedMinutes / rentalDurationMinutes) * 100))
      : 0;

  const effectiveRawRec = rawRecommendedDuration ?? recommendedMatchDuration;
  const isTooDenseForMinDuration = totalMatches > 0 && effectiveRawRec < 5;

  // Tampilkan saran Auto-Fit jika durasi saat ini berbeda dengan rekomendasi optimal (>= 5 menit)
  const showAutoFitBanner =
    Boolean(onApplyAutoFit) &&
    totalMatches > 0 &&
    !isTooDenseForMinDuration &&
    recommendedMatchDuration !== matchDurationMinutes &&
    (isOvertime || remainingMinutes >= 5);

  return (
    <div
      className={`rounded-2xl border p-4 space-y-3 transition-colors ${
        isOvertime
          ? "bg-red-500/10 border-red-500/35"
          : remainingMinutes <= 10
            ? "bg-brand-volt/10 border-brand-volt/40"
            : "bg-subcard border-border-main"
      }`}
    >
      {/* HEADER STATUS */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isOvertime ? (
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-brand-volt shrink-0" />
          )}
          <span
            className={`text-[11px] font-black uppercase tracking-wide ${
              isOvertime ? "text-red-500" : "text-foreground"
            }`}
          >
            {isOvertime
              ? `OVERTIME +${Math.abs(remainingMinutes)} MENIT DARI WAKTU SEWA`
              : `KAPASITAS SEWA TERKENDALI (SISA ${remainingMinutes} MENIT)`}
          </span>
        </div>

        <span className="text-[10px] font-bold text-brand-muted flex items-center gap-1">
          <Clock className="w-3 h-3 text-brand-volt" />
          {startTime} – {estimatedEndTime} WIB ({pitchCount} Lapangan)
        </span>
      </div>

      {/* PROGRESS BAR */}
      <div className="space-y-1.5">
        <div className="w-full h-2.5 bg-card border border-border-main rounded-full overflow-hidden">
          <div
            style={{ width: `${usagePct}%` }}
            className={`h-full transition-all duration-300 rounded-full ${
              isOvertime
                ? "bg-red-500"
                : remainingMinutes <= 10
                  ? "bg-brand-volt"
                  : "bg-emerald-500"
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-brand-muted">
          <span>
            Terpakai:{" "}
            <strong className="text-foreground">
              {totalUsedMinutes} / {rentalDurationMinutes} menit
            </strong>{" "}
            ({totalMatches} match × {matchDurationMinutes} mnt)
          </span>
          <span>Utilisasi: {usagePct}%</span>
        </div>
      </div>

      {/* PERINGATAN JIKA TERLALU PADAT (< 5 MENIT/GAME) */}
      {isTooDenseForMinDuration && (
        <div className="bg-red-500/15 border border-red-500/30 rounded-xl p-2.5 text-[10px] text-red-400 leading-relaxed">
          Jumlah <strong>{totalMatches} pertandingan</strong> terlalu padat untuk
          durasi sewa <strong>{rentalDurationMinutes} menit</strong> (rata-rata
          kurang dari 5 menit/game). Tambahkan <b>Durasi Sewa</b>, tambah{" "}
          <b>Jumlah Lapangan</b>, atau ubah format ke <b>Sistem Gugur</b>.
        </div>
      )}

      {/* BANNER 1-KLIK AUTO-FIT */}
      {showAutoFitBanner && onApplyAutoFit && (
        <div className="bg-card border border-brand-volt/35 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-[10px] leading-relaxed">
            <span className="font-bold text-brand-volt uppercase block">
              REKOMENDASI OPTIMAL WAKTU SEWA:
            </span>
            <span className="text-brand-muted">
              {isOvertime ? (
                <>
                  Turunkan durasi ke{" "}
                  <strong className="text-foreground">
                    {recommendedMatchDuration} menit/game
                  </strong>{" "}
                  agar {totalMatches} match selesai sebelum jam sewa habis.
                </>
              ) : (
                <>
                  Optimalkan durasi ke{" "}
                  <strong className="text-foreground">
                    {recommendedMatchDuration} menit/game
                  </strong>{" "}
                  agar waktu sewa {rentalDurationMinutes} menit terpakai maksimal.
                </>
              )}
            </span>
          </div>

          <button
            type="button"
            disabled={isApplyingAutoFit}
            onClick={() => onApplyAutoFit(recommendedMatchDuration)}
            className="bg-btn-volt-bg text-btn-volt-text font-black px-3.5 py-2 rounded-xl text-[10px] uppercase flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer shrink-0 disabled:opacity-60"
          >
            {isApplyingAutoFit ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>AUTO-FIT {recommendedMatchDuration} MNT</span>
          </button>
        </div>
      )}
    </div>
  );
}