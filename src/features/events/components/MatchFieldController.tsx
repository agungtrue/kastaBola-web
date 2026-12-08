"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Clock,
  Flag,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  LineupPlayerItem,
  MatchEventType,
  PlayerPosition,
  TeamSide,
} from "../../matches/api/matchEngineApi";
import {
  useMatchEngineMutations,
  useMatchEngineState,
} from "../../matches/hooks/useMatchEngine";
import { toast } from "sonner";

interface MatchFieldControllerProps {
  eventId: string;
  eventSlug: string;
  matchId: string;
}

interface DraftLineupRow {
  selected: boolean;
  teamId: string;
  playerId: string;
  playerName: string;
  jerseyNumber: string;
  position: PlayerPosition;
  isCaptain: boolean;
}

export default function MatchFieldController({
  eventId,
  eventSlug,
  matchId,
}: MatchFieldControllerProps) {
  const { data, isLoading } = useMatchEngineState(eventId, matchId);
  const { saveLineups, updatePeriod, recordEvent, undoLastEvent, deleteEvent } =
    useMatchEngineMutations(eventId, matchId);

  const [mode, setMode] = useState<"CONTROLLER" | "LINEUP">("CONTROLLER");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [draftLineups, setDraftLineups] = useState<
    Record<string, DraftLineupRow>
  >({});

  // State untuk One-Tap Action Sheet
  const [selectedTarget, setSelectedTarget] = useState<{
    teamSide: TeamSide;
    player: LineupPlayerItem;
  } | null>(null);
  const [actionStep, setActionStep] = useState<"ACTION" | "ASSIST">("ACTION");

  // Tick timer tiap 1 detik
  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Inisialisasi mode & draft lineup saat data dimuat
  useEffect(() => {
    if (!data) return;

    if (!data.hasSavedLineup && data.match.status === "SCHEDULED") {
      setMode("LINEUP");
    }

    const savedMap = new Map<string, LineupPlayerItem>();
    [...data.homeLineup, ...data.awayLineup].forEach((l) =>
      savedMap.set(`${l.teamId}:${l.playerId}`, l),
    );

    const nextDraft: Record<string, DraftLineupRow> = {};
    const allCandidates = [
      ...data.rosterCandidates.home,
      ...data.rosterCandidates.away,
    ];

    for (const cand of allCandidates) {
      const key = `${cand.teamId}:${cand.playerId}`;
      const saved = savedMap.get(key);
      nextDraft[key] = {
        selected: data.hasSavedLineup ? Boolean(saved) : true,
        teamId: cand.teamId,
        playerId: cand.playerId,
        playerName: cand.playerName,
        jerseyNumber:
          (saved?.jerseyNumber ?? cand.jerseyNumber) != null
            ? String(saved?.jerseyNumber ?? cand.jerseyNumber)
            : "",
        position: saved?.position ?? cand.position ?? "MF",
        isCaptain: saved?.isCaptain ?? false,
      };
    }

    setDraftLineups(nextDraft);
  }, [data]);

  const { elapsedFormatted, currentMinute } = useMemo(() => {
    const match = data?.match;
    if (!match) return { elapsedFormatted: "00:00", currentMinute: 1 };

    let totalSeconds = match.elapsedSecondsBeforePause ?? 0;
    if (
      match.periodStartedAt &&
      (match.currentPeriod === "1H" || match.currentPeriod === "2H")
    ) {
      totalSeconds += Math.max(
        0,
        Math.floor((nowMs - new Date(match.periodStartedAt).getTime()) / 1000),
      );
    }

    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return {
      elapsedFormatted: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
      currentMinute: Math.max(1, mins + 1),
    };
  }, [data?.match, nowMs]);

  // Hitung badge gol & kartu per pemain dari timeline events
  const playerBadges = useMemo(() => {
    const map = new Map<
      string,
      {
        goals: number;
        assists: number;
        saves: number;
        blocks: number;
        yellow: number;
        red: number;
      }
    >();

    const bump = (
      id: string | null,
      key: "goals" | "assists" | "saves" | "blocks" | "yellow" | "red",
    ) => {
      if (!id) return;
      const cur = map.get(id) ?? {
        goals: 0,
        assists: 0,
        saves: 0,
        blocks: 0,
        yellow: 0,
        red: 0,
      };
      cur[key] += 1;
      map.set(id, cur);
    };

    for (const ev of data?.events ?? []) {
      if (ev.type === "GOAL") {
        bump(ev.scorerPlayerId, "goals");
        bump(ev.assistPlayerId, "assists");
      } else if (ev.type === "SAVE") {
        bump(ev.targetPlayerId, "saves");
      } else if (ev.type === "BLOCK") {
        bump(ev.targetPlayerId, "blocks");
      } else if (ev.type === "CARD") {
        bump(ev.targetPlayerId, ev.cardType === "RED" ? "red" : "yellow");
      }
    }

    return map;
  }, [data?.events]);

  if (isLoading || !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-brand-volt font-mono space-y-2">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-xs font-bold uppercase">
          MEMUAT MATCH ENGINE...
        </span>
      </div>
    );
  }

  const { match, homeLineup, awayLineup, events } = data;
  const activeHomePlayers =
    homeLineup.length > 0 ? homeLineup : data.rosterCandidates.home;
  const activeAwayPlayers =
    awayLineup.length > 0 ? awayLineup : data.rosterCandidates.away;

  const handleSaveLineups = async () => {
    const selectedRows = Object.values(draftLineups)
      .filter((r) => r.selected)
      .map((r) => ({
        teamId: r.teamId,
        playerId: r.playerId,
        jerseyNumber:
          r.jerseyNumber.trim() !== "" ? Number(r.jerseyNumber) : null,
        position: r.position,
        isCaptain: r.isCaptain,
      }));

    if (selectedRows.length === 0) {
      toast.error("Pilih minimal 1 pemain di lineup.");
      return;
    }

    // Validasi instan di client sebelum hit API
    const seenPlayerIds = new Set<string>();
    const hasDuplicatePlayer = selectedRows.some((row) => {
      if (seenPlayerIds.has(row.playerId)) return true;
      seenPlayerIds.add(row.playerId);
      return false;
    });

    if (hasDuplicatePlayer) {
      toast.error(
        "Ada pemain yang dipilih di kedua tim sekaligus. Satu pemain hanya boleh masuk ke salah satu tim.",
        { duration: 5000 },
      );
      return;
    }

    try {
      await saveLineups.mutateAsync({ lineups: selectedRows });
      toast.success("LINEUP PERTANDINGAN DISIMPAN!");
      setMode("CONTROLLER");
    } catch (err: any) {
      const rawMessage =
        err?.response?.data?.message ||
        err?.data?.message ||
        err?.message ||
        "Gagal menyimpan lineup pertandingan.";

      const displayMessage = Array.isArray(rawMessage)
        ? rawMessage[0]
        : String(rawMessage);

      toast.error(displayMessage, { duration: 5000 });
    }
  };

  const handleOpenPlayerSheet = (
    teamSide: TeamSide,
    player: LineupPlayerItem,
  ) => {
    setSelectedTarget({ teamSide, player });
    setActionStep("ACTION");
  };

  const handleTriggerAction = async (
    type: MatchEventType,
    cardType?: "YELLOW" | "RED",
    assistPlayerId?: string,
  ) => {
    if (!selectedTarget) return;
    await recordEvent.mutateAsync({
      teamSide: selectedTarget.teamSide,
      minute: currentMinute,
      type,
      cardType,
      playerId: selectedTarget.player.playerId,
      assistPlayerId,
    });
    setSelectedTarget(null);
    setActionStep("ACTION");
  };

  const teammatesForAssist =
    selectedTarget?.teamSide === "HOME"
      ? activeHomePlayers.filter(
          (p) => p.playerId !== selectedTarget.player.playerId,
        )
      : activeAwayPlayers.filter(
          (p) => p.playerId !== selectedTarget?.player.playerId,
        );

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 pb-28 space-y-4 font-mono text-xs">
      {/* TOP NAVIGATION */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/e/${eventSlug}/manage`}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border-main text-brand-muted hover:text-foreground font-bold text-[11px] uppercase"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> KEMBALI
        </Link>

        <button
          type="button"
          onClick={() =>
            setMode((prev) => (prev === "LINEUP" ? "CONTROLLER" : "LINEUP"))
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-card border border-brand-volt/40 text-brand-volt font-black text-[11px] uppercase cursor-pointer"
        >
          <Users className="w-3.5 h-3.5" />
          {mode === "LINEUP" ? "KE FIELD CONTROLLER" : "ATUR LINEUP & NOMOR"}
        </button>
      </div>

      {/* LIVE SCOREBOARD & TIMER HEADER */}
      <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between text-[10px] text-brand-muted border-b border-border-main pb-2.5">
          <span className="font-bold text-brand-volt uppercase">
            MATCH #{match.matchNumber} • {match.round}
          </span>
          <span className="px-2 py-0.5 rounded bg-subcard border border-border-main font-black text-foreground">
            {match.currentPeriod} • {elapsedFormatted} ({currentMinute}&apos;)
          </span>
        </div>

        {/* SCORE */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="text-center space-y-1 min-w-0">
            <p className="font-black text-xs sm:text-sm text-foreground uppercase truncate">
              {match.homeTeamName}
            </p>
            <span className="text-[10px] text-brand-muted">HOME</span>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-subcard border border-brand-volt/30 flex items-center gap-3">
            <span className="text-2xl sm:text-3xl font-black text-brand-volt">
              {match.homeScore}
            </span>
            <span className="text-brand-muted font-black">:</span>
            <span className="text-2xl sm:text-3xl font-black text-brand-volt">
              {match.awayScore}
            </span>
          </div>

          <div className="text-center space-y-1 min-w-0">
            <p className="font-black text-xs sm:text-sm text-foreground uppercase truncate">
              {match.awayTeamName}
            </p>
            <span className="text-[10px] text-brand-muted">AWAY</span>
          </div>
        </div>

        {/* PERIOD CONTROL BUTTONS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            disabled={updatePeriod.isPending || match.currentPeriod === "1H"}
            onClick={() => updatePeriod.mutate("START_1H")}
            className="py-2 px-2.5 rounded-xl bg-brand-volt/15 border border-brand-volt/40 text-brand-volt font-black text-[10px] uppercase flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3 h-3" /> BABAK 1
          </button>
          <button
            type="button"
            disabled={updatePeriod.isPending || match.currentPeriod === "HT"}
            onClick={() => updatePeriod.mutate("HALF_TIME")}
            className="py-2 px-2.5 rounded-xl bg-yellow-500/15 border border-yellow-500/40 text-yellow-400 font-black text-[10px] uppercase flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <Pause className="w-3 h-3" /> HALF TIME
          </button>
          <button
            type="button"
            disabled={updatePeriod.isPending || match.currentPeriod === "2H"}
            onClick={() => updatePeriod.mutate("START_2H")}
            className="py-2 px-2.5 rounded-xl bg-brand-volt/15 border border-brand-volt/40 text-brand-volt font-black text-[10px] uppercase flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <Clock className="w-3 h-3" /> BABAK 2
          </button>
          <button
            type="button"
            disabled={updatePeriod.isPending || match.status === "FINISHED"}
            onClick={() => updatePeriod.mutate("FULL_TIME")}
            className="py-2 px-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-black text-[10px] uppercase flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <Flag className="w-3 h-3" /> FULL TIME
          </button>
        </div>
      </div>

      {/* MODE 1: SETUP LINEUP & JERSEY NUMBER */}
      {mode === "LINEUP" ? (
        <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-sm text-brand-volt uppercase">
                CEKLIS PEMAIN HADIR & NOMOR PUNGGUNG
              </h3>
              <p className="text-[11px] text-brand-muted">
                Sesuaikan nomor punggung / rompi sebelum pertandingan dimulai.
              </p>
            </div>
          </div>

          {[
            {
              title: match.homeTeamName,
              list: data.rosterCandidates.home,
            },
            {
              title: match.awayTeamName,
              list: data.rosterCandidates.away,
            },
          ].map((group) => (
            <div key={group.title} className="space-y-2">
              <p className="font-black text-xs text-foreground uppercase border-b border-border-main pb-1.5">
                {group.title}
              </p>
              <div className="space-y-2">
                {group.list.map((cand) => {
                  const key = `${cand.teamId}:${cand.playerId}`;
                  const row = draftLineups[key];
                  if (!row) return null;

                  return (
                    <div
                      key={key}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                        row.selected
                          ? "bg-subcard border-brand-volt/40"
                          : "bg-card border-border-main opacity-60"
                      }`}
                    >
                      <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={(e) =>
                            setDraftLineups((prev) => ({
                              ...prev,
                              [key]: { ...row, selected: e.target.checked },
                            }))
                          }
                          className="accent-brand-volt w-4 h-4 shrink-0"
                        />
                        <span className="font-bold text-foreground uppercase truncate">
                          {row.playerName}
                        </span>
                      </label>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          placeholder="#"
                          value={row.jerseyNumber}
                          onChange={(e) =>
                            setDraftLineups((prev) => ({
                              ...prev,
                              [key]: { ...row, jerseyNumber: e.target.value },
                            }))
                          }
                          className="w-14 px-2 py-1 rounded-lg bg-card border border-border-main text-center font-black text-brand-volt text-xs"
                        />
                        <select
                          value={row.position}
                          onChange={(e) =>
                            setDraftLineups((prev) => ({
                              ...prev,
                              [key]: {
                                ...row,
                                position: e.target.value as PlayerPosition,
                              },
                            }))
                          }
                          className="px-2 py-1 rounded-lg bg-card border border-border-main text-[10px] font-bold text-foreground"
                        >
                          <option value="GK">GK</option>
                          <option value="DF">DF</option>
                          <option value="MF">MF</option>
                          <option value="FW">FW</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={saveLineups.isPending}
            onClick={handleSaveLineups}
            className="w-full py-3 rounded-2xl bg-btn-volt-bg text-btn-volt-text font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            {saveLineups.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            SIMPAN LINEUP & MASUK KE FIELD CONTROLLER
          </button>
        </div>
      ) : (
        /* MODE 2: ONE-TAP FIELD CONTROLLER */
        <>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                side: "HOME" as TeamSide,
                teamName: match.homeTeamName,
                players: activeHomePlayers,
              },
              {
                side: "AWAY" as TeamSide,
                teamName: match.awayTeamName,
                players: activeAwayPlayers,
              },
            ].map((col) => (
              <div
                key={col.side}
                className="bg-card border border-border-main rounded-3xl p-3 space-y-2.5"
              >
                <p className="text-[10px] font-black text-brand-volt uppercase truncate text-center border-b border-border-main pb-2">
                  {col.teamName}
                </p>

                <div className="space-y-1.5">
                  {col.players.map((p) => {
                    const badge = playerBadges.get(p.playerId);
                    return (
                      <button
                        key={p.playerId}
                        type="button"
                        onClick={() => handleOpenPlayerSheet(col.side, p)}
                        className="w-full p-2.5 rounded-xl bg-subcard hover:bg-brand-volt/15 border border-border-main hover:border-brand-volt/40 flex items-center justify-between gap-1.5 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-card border border-border-main flex items-center justify-center text-[10px] font-black text-brand-volt shrink-0">
                            {p.jerseyNumber ?? "-"}
                          </span>
                          <span className="font-bold text-[11px] text-foreground uppercase truncate">
                            {p.playerName}
                          </span>
                        </div>

                        {badge && (
                          <div className="flex flex-wrap items-center justify-end gap-1 shrink-0 max-w-[46%]">
                            {badge.goals > 0 && (
                              <span
                                title={`${badge.goals} Gol`}
                                className="px-1.5 py-0.5 rounded-md bg-brand-volt/15 border border-brand-volt/35 text-brand-volt text-[9px] font-black leading-none tracking-tight"
                              >
                                {badge.goals}G
                              </span>
                            )}

                            {badge.assists > 0 && (
                              <span
                                title={`${badge.assists} Assist`}
                                className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-[9px] font-black leading-none tracking-tight"
                              >
                                {badge.assists}A
                              </span>
                            )}

                            {badge.saves > 0 && (
                              <span
                                title={`${badge.saves} Save`}
                                className="px-1.5 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/35 text-blue-400 text-[9px] font-black leading-none tracking-tight"
                              >
                                {badge.saves}S
                              </span>
                            )}

                            {badge.blocks > 0 && (
                              <span
                                title={`${badge.blocks} Block`}
                                className="px-1.5 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/35 text-purple-400 text-[9px] font-black leading-none tracking-tight"
                              >
                                {badge.blocks}B
                              </span>
                            )}

                            {badge.yellow > 0 && (
                              <span
                                title={`${badge.yellow} Kartu Kuning`}
                                className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-md bg-yellow-500/15 border border-yellow-500/35 text-yellow-400 text-[9px] font-black leading-none"
                              >
                                <span className="w-2 h-2.5 rounded-[1.5px] bg-yellow-400 inline-block" />
                                {badge.yellow > 1 && (
                                  <span>{badge.yellow}</span>
                                )}
                              </span>
                            )}

                            {badge.red > 0 && (
                              <span
                                title={`${badge.red} Kartu Merah`}
                                className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-md bg-red-500/15 border border-red-500/35 text-red-400 text-[9px] font-black leading-none"
                              >
                                <span className="w-2 h-2.5 rounded-[1.5px] bg-red-500 inline-block" />
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* LIVE TIMELINE LOG */}
          <div className="bg-card border border-border-main rounded-3xl p-4 space-y-3">
            <h4 className="font-black text-[11px] text-brand-muted uppercase">
              TIMELINE KEJADIAN ({events.length})
            </h4>

            {events.length === 0 ? (
              <p className="text-[11px] text-brand-muted text-center py-4">
                Ketuk nama pemain di atas untuk mencatat Gol, Assist, Save,
                Block, atau Kartu.
              </p>
            ) : (
              <div className="space-y-2">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2.5 rounded-xl bg-subcard border border-border-main flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-card border border-border-main font-black text-[10px] text-brand-volt shrink-0">
                        {ev.minute}&apos;
                      </span>
                      <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-card text-foreground shrink-0">
                        {ev.type === "CARD" ? `${ev.cardType} CARD` : ev.type}
                      </span>
                      <span className="font-bold text-foreground uppercase truncate">
                        {ev.scorerName ?? ev.targetName ?? "Tim"}
                        {ev.assistName && (
                          <span className="text-brand-muted font-normal">
                            {" "}
                            (Ast: {ev.assistName})
                          </span>
                        )}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={deleteEvent.isPending}
                      onClick={() => deleteEvent.mutate(ev.id)}
                      className="p-1.5 rounded-lg text-brand-muted hover:text-red-400 cursor-pointer shrink-0"
                      title="Hapus kejadian ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* STICKY 1-TAP UNDO BAR */}
      {mode === "CONTROLLER" && events.length > 0 && (
        <div className="fixed bottom-4 inset-x-0 px-4 z-30">
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              disabled={undoLastEvent.isPending}
              onClick={() => undoLastEvent.mutate()}
              className="w-full py-3 px-4 rounded-2xl bg-card/95 backdrop-blur-md border border-red-500/40 text-red-400 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-2xl hover:bg-red-500/10 cursor-pointer"
            >
              {undoLastEvent.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RotateCcw className="w-4 h-4" />
              )}
              UNDO AKSI TERAKHIR ({events[0].minute}&apos; {events[0].type})
            </button>
          </div>
        </div>
      )}

      {/* ONE-TAP BOTTOM ACTION SHEET */}
      {selectedTarget && (
        <div className="fixed inset-0 z-50 flex items-center sm:items-center justify-center bg-black/75 backdrop-blur-xs p-3">
          <div className="w-full max-w-md bg-card border border-border-main rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-main pb-3">
              <div>
                <span className="text-[10px] font-black text-brand-volt uppercase">
                  {selectedTarget.teamSide} • MENIT {currentMinute}&apos;
                </span>
                <h4 className="font-black text-sm text-foreground uppercase">
                  #{selectedTarget.player.jerseyNumber ?? "-"}{" "}
                  {selectedTarget.player.playerName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTarget(null)}
                className="p-1.5 rounded-xl bg-subcard border border-border-main text-brand-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionStep === "ACTION" ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={recordEvent.isPending}
                    onClick={() => setActionStep("ASSIST")}
                    className="py-3.5 px-2 rounded-2xl bg-btn-volt-bg text-btn-volt-text font-black text-xs uppercase flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trophy className="w-4 h-4" />
                    GOL
                  </button>
                  <button
                    type="button"
                    disabled={recordEvent.isPending}
                    onClick={() => handleTriggerAction("SAVE")}
                    className="py-3.5 px-2 rounded-2xl bg-blue-500/15 border border-blue-500/40 text-blue-400 font-black text-xs uppercase flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Shield className="w-4 h-4" />
                    SAVE
                  </button>
                  <button
                    type="button"
                    disabled={recordEvent.isPending}
                    onClick={() => handleTriggerAction("BLOCK")}
                    className="py-3.5 px-2 rounded-2xl bg-purple-500/15 border border-purple-500/40 text-purple-400 font-black text-xs uppercase flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    BLOCK
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={recordEvent.isPending}
                    onClick={() => handleTriggerAction("CARD", "YELLOW")}
                    className="py-2.5 px-2 rounded-xl bg-yellow-500/15 border border-yellow-500/40 text-yellow-400 font-black text-[10px] uppercase cursor-pointer"
                  >
                    KUNING
                  </button>
                  <button
                    type="button"
                    disabled={recordEvent.isPending}
                    onClick={() => handleTriggerAction("CARD", "RED")}
                    className="py-2.5 px-2 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 font-black text-[10px] uppercase cursor-pointer"
                  >
                    MERAH
                  </button>
                  <button
                    type="button"
                    disabled={recordEvent.isPending}
                    onClick={() => handleTriggerAction("OWN_GOAL")}
                    className="py-2.5 px-2 rounded-xl bg-subcard border border-border-main text-brand-muted hover:text-foreground font-black text-[10px] uppercase cursor-pointer"
                  >
                    OWN GOAL
                  </button>
                </div>
              </div>
            ) : (
              /* STEP 2: PILIH PEMBERI ASSIST */
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-brand-volt uppercase">
                  SIAPA PEMBERI ASSIST?
                </p>

                <button
                  type="button"
                  disabled={recordEvent.isPending}
                  onClick={() => handleTriggerAction("GOAL")}
                  className="w-full py-2.5 px-3 rounded-xl bg-btn-volt-bg text-btn-volt-text font-black text-[11px] uppercase cursor-pointer"
                >
                  TANPA ASSIST / SOLO GOAL
                </button>

                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {teammatesForAssist.map((tm) => (
                    <button
                      key={tm.playerId}
                      type="button"
                      disabled={recordEvent.isPending}
                      onClick={() =>
                        handleTriggerAction("GOAL", undefined, tm.playerId)
                      }
                      className="w-full p-2.5 rounded-xl bg-subcard hover:bg-brand-volt/15 border border-border-main flex items-center gap-2 text-left cursor-pointer"
                    >
                      <span className="w-6 h-6 rounded-lg bg-card border border-border-main flex items-center justify-center text-[10px] font-black text-brand-volt">
                        {tm.jerseyNumber ?? "-"}
                      </span>
                      <span className="font-bold text-foreground uppercase truncate">
                        {tm.playerName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
