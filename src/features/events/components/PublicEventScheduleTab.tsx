"use client";

import React, { useMemo, useState } from "react";
import { Clock, HelpCircle, CalendarClock, Loader2 } from "lucide-react";
import { usePublicEventSchedule } from "../hooks/usePublicEventSchedule";
import PublicMatchDetailModal from "./PublicMatchDetailModal";

interface PublicEventScheduleTabProps {
  eventId?: string;
  eventScheduleStatus?: string | null;
  eventType?: string;
}

type StageFilter = "ALL" | "GROUP" | "KNOCKOUT";

export default function PublicEventScheduleTab({
  eventId,
  eventType,
}: PublicEventScheduleTabProps) {
  const [scheduleStageFilter, setScheduleStageFilter] =
    useState<StageFilter>("ALL");

  const [selectedMatch, setSelectedMatch] = useState<{
    id: string;
    status: string;
  } | null>(null);

  const { data, isLoading } = usePublicEventSchedule(eventId);

  const matches = data?.matches ?? [];
  const isPublished = data?.isPublished ?? false;

  const groupMatchesCount = useMemo(
    () => matches.filter((m) => m.stage === "GROUP").length,
    [matches],
  );

  const knockoutMatchesCount = useMemo(
    () => matches.filter((m) => m.stage === "KNOCKOUT").length,
    [matches],
  );

  const filteredMatches = useMemo(() => {
    if (scheduleStageFilter === "ALL") return matches;
    return matches.filter((m) => m.stage === scheduleStageFilter);
  }, [matches, scheduleStageFilter]);

  return (
    <div className="max-w-5xl mx-auto mt-6 space-y-6 font-mono text-xs">
      <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl">
        {/* HEADER SECTION & STAGE SUB-FILTER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-main pb-4">
          <div>
            <h2 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
              JADWAL & SKOR PERTANDINGAN
            </h2>
            <p className="text-[11px] text-brand-muted mt-0.5">
              Update real-time hasil skor & waktu kick-off pertandingan dari
              petugas lapangan.
            </p>
          </div>

          {/* PILL SUB-FILTER FOR STAGES */}
          {isPublished && eventType !== "SPARING" && matches.length > 0 && (
            <div className="flex items-center gap-1 bg-subcard p-1 rounded-xl border border-border-main self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setScheduleStageFilter("ALL")}
                className={`px-3 py-1 rounded-lg font-bold text-[10px] transition-colors cursor-pointer ${
                  scheduleStageFilter === "ALL"
                    ? "bg-btn-volt-bg text-btn-volt-text"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                SEMUA ({matches.length})
              </button>
              <button
                type="button"
                onClick={() => setScheduleStageFilter("GROUP")}
                className={`px-3 py-1 rounded-lg font-bold text-[10px] transition-colors cursor-pointer ${
                  scheduleStageFilter === "GROUP"
                    ? "bg-btn-volt-bg text-btn-volt-text"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                FASE GRUP ({groupMatchesCount})
              </button>
              <button
                type="button"
                onClick={() => setScheduleStageFilter("KNOCKOUT")}
                className={`px-3 py-1 rounded-lg font-bold text-[10px] transition-colors cursor-pointer ${
                  scheduleStageFilter === "KNOCKOUT"
                    ? "bg-btn-volt-bg text-btn-volt-text"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                BABAK GUGUR ({knockoutMatchesCount})
              </button>
            </div>
          )}
        </div>

        {/* CONTENT BODY */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-brand-volt space-y-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-[11px] font-bold uppercase">
              MEMUAT JADWAL PERTANDINGAN...
            </span>
          </div>
        ) : !isPublished || matches.length === 0 ? (
          <div className="py-12 px-4 text-center font-mono text-xs text-brand-muted bg-subcard rounded-2xl border border-dashed border-border-main space-y-2">
            <CalendarClock className="w-8 h-8 mx-auto text-brand-muted/70 mb-1" />
            <p className="font-black text-foreground uppercase text-xs">
              JADWAL PERTANDINGAN BELUM DIPUBLIKASIKAN
            </p>
            <p className="text-[11px] text-brand-muted max-w-md mx-auto leading-relaxed">
              Penyelenggara sedang menyiapkan drawing dan pembagian jam main.
              Jadwal resmi akan otomatis tampil di halaman ini setelah
              dipublikasikan.
            </p>
          </div>
        ) : filteredMatches.length > 0 ? (
          /* LIST MATCH CARDS - EQUAL 2-COL GRID */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredMatches.map((m) => {
              const isKnockout = m.stage === "KNOCKOUT";
              const isHomeTBD = !m.home && Boolean(m.placeholderHome);
              const isAwayTBD = !m.away && Boolean(m.placeholderAway);

              return (
                <div
                  key={m.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedMatch({ id: m.id, status: m.status })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedMatch({ id: m.id, status: m.status });
                    }
                  }}
                  className="bg-subcard border border-border-main hover:border-brand-volt/50 rounded-2xl p-4 space-y-2.5 transition-all cursor-pointer group"
                >
                  {/* MATCH META TOP BAR */}
                  <div className="flex justify-between items-center text-[10px] border-b border-border-main pb-2 gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-brand-muted font-black shrink-0">
                        #{m.matchNumber}
                      </span>
                      {isKnockout ? (
                        <span className="bg-brand-volt/10 text-brand-volt border border-brand-volt/30 px-2 py-0.5 rounded font-black uppercase text-[9px] truncate">
                          {m.round}
                        </span>
                      ) : (
                        <span className="text-brand-muted font-bold uppercase truncate flex items-center gap-1">
                          <Clock className="w-3 h-3 text-brand-gold shrink-0" />
                          {m.groupName ? `${m.groupName} • ` : ""}
                          {m.round}
                        </span>
                      )}
                      <span className="text-brand-muted shrink-0">
                        • {m.time}
                      </span>
                    </div>

                    <span
                      className={`font-black px-2 py-0.5 rounded uppercase text-[9px] shrink-0 ${
                        m.status === "LIVE"
                          ? "bg-brand-volt/10 text-brand-volt border border-brand-volt/30 animate-pulse"
                          : m.status === "FT"
                            ? "bg-card text-brand-muted border border-border-main"
                            : m.status === "CANCELLED"
                              ? "bg-red-500/10 text-red-500 border border-red-500/20"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>

                  {/* SCORE BOARD DISPLAY (GRID 3-COLUMN CENTERED: 1fr - auto - 1fr) */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1">
                    {/* HOME TEAM (LEFT ALIGNED) */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 overflow-hidden ${
                          isHomeTBD
                            ? "bg-card border border-dashed border-border-main text-brand-muted"
                            : "bg-card border border-brand-volt/30 text-brand-volt"
                        }`}
                      >
                        {isHomeTBD ? (
                          <HelpCircle className="w-3.5 h-3.5 text-brand-muted" />
                        ) : m.homeLogoUrl ? (
                          <img
                            src={m.homeLogoUrl}
                            alt={m.home ?? "Home"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (m.home ?? "TB").slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <span
                        className={`font-black text-xs uppercase truncate ${
                          isHomeTBD
                            ? "text-brand-muted italic"
                            : "text-foreground"
                        }`}
                        title={m.home || m.placeholderHome || undefined}
                      >
                        {m.home || m.placeholderHome}
                      </span>
                    </div>

                    {/* CENTER SCORE BADGE */}
                    <div className="px-3 py-1 bg-card border border-border-main rounded-xl font-black text-sm text-brand-volt tracking-wider shrink-0 text-center shadow-inner">
                      {m.homeScore ?? "-"} : {m.awayScore ?? "-"}
                    </div>

                    {/* AWAY TEAM (RIGHT ALIGNED) */}
                    <div className="flex items-center justify-end gap-2.5 text-right min-w-0">
                      <span
                        className={`font-black text-xs uppercase truncate ${
                          isAwayTBD
                            ? "text-brand-muted italic"
                            : "text-foreground"
                        }`}
                        title={m.away || m.placeholderAway || undefined}
                      >
                        {m.away || m.placeholderAway}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 overflow-hidden ${
                          isAwayTBD
                            ? "bg-card border border-dashed border-border-main text-brand-muted"
                            : "bg-card border border-border-main text-brand-muted"
                        }`}
                      >
                        {isAwayTBD ? (
                          <HelpCircle className="w-3.5 h-3.5 text-brand-muted" />
                        ) : m.awayLogoUrl ? (
                          <img
                            src={m.awayLogoUrl}
                            alt={m.away ?? "Away"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (m.away ?? "TB").slice(0, 2).toUpperCase()
                        )}
                      </div>
                    </div>
                  </div>

                  {/* LOCATION FOOTER */}
                  <div className="text-[10px] text-brand-muted pt-1.5 border-t border-border-main font-mono flex items-center justify-between">
                    <span>
                      {eventType === "SPARING" ? (
                        <b className="text-brand-gold uppercase">
                          FRIENDLY SPARING
                        </b>
                      ) : isKnockout ? (
                        <b className="text-brand-volt uppercase">
                          MATCH ELIMINASI
                        </b>
                      ) : (
                        <b className="text-brand-muted">FASE PENYISIHAN</b>
                      )}
                    </span>
                    <span>
                      Pitch:{" "}
                      <b className="text-foreground font-bold">{m.pitch}</b>
                    </span>
                  </div>

                  <div className="pt-2 border-t border-border-main/60 flex items-center justify-between text-[10px] text-brand-muted">
                    <span>
                      {m.status === "SCHEDULED"
                        ? "Info pertandingan"
                        : "Lihat pencetak gol & timeline"}
                    </span>
                    <span className="text-brand-volt font-bold group-hover:translate-x-0.5 transition-transform">
                      DETAIL →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center font-mono text-xs text-brand-muted bg-subcard rounded-2xl border border-border-main">
            Tidak ada pertandingan pada stage ini.
          </div>
        )}
      </div>

      <PublicMatchDetailModal
        eventId={eventId}
        matchId={selectedMatch?.id ?? null}
        initialStatus={selectedMatch?.status}
        onClose={() => setSelectedMatch(null)}
      />
    </div>
  );
}
