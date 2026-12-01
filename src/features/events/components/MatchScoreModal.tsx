"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Plus,
  Minus,
  Play,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  Trophy,
} from "lucide-react";
import {
  MatchOperationStatus,
  MatchSide,
} from "../api/standingsApi";
import { useUpdateMatchScore } from "../hooks/useEventStandings";

export interface ManageMatchModalItem {
  id: string;
  matchNumber: number;
  round: string;
  time: string;
  pitch: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
}

interface MatchScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  match: ManageMatchModalItem | null;
}

const KNOCKOUT_KEYWORDS = [
  "SEMIFINAL",
  "FINAL",
  "PEREBUTAN JUARA",
  "PEREMPAT FINAL",
  "BABAK ",
  "KNOCKOUT",
];

export default function MatchScoreModal({
  isOpen,
  onClose,
  eventId,
  match,
}: MatchScoreModalProps) {
  const [status, setStatus] = useState<MatchOperationStatus>("LIVE");
  const [homeScore, setHomeScore] = useState<number>(0);
  const [awayScore, setAwayScore] = useState<number>(0);
  const [isWalkover, setIsWalkover] = useState<boolean>(false);
  const [walkoverWinner, setWalkoverWinner] = useState<MatchSide>("HOME");
  const [penaltyWinner, setPenaltyWinner] = useState<MatchSide | undefined>(
    undefined,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { mutateAsync: updateScore, isPending } = useUpdateMatchScore(eventId);

  useEffect(() => {
    if (!match) return;
    const initialStatus: MatchOperationStatus =
      match.status === "FINISHED"
        ? "FINISHED"
        : match.status === "LIVE"
          ? "LIVE"
          : "LIVE";
    setStatus(initialStatus);
    setHomeScore(match.homeScore ?? 0);
    setAwayScore(match.awayScore ?? 0);
    setIsWalkover(false);
    setWalkoverWinner("HOME");
    setPenaltyWinner(undefined);
    setErrorMsg(null);
  }, [match]);

  if (!isOpen || !match) return null;

  const isKnockout = KNOCKOUT_KEYWORDS.some((kw) =>
    (match.round || "").toUpperCase().includes(kw),
  );

  const isKnockoutDrawOnFinish =
    isKnockout &&
    status === "FINISHED" &&
    !isWalkover &&
    homeScore === awayScore;

  const handleToggleWalkover = (checked: boolean) => {
    setIsWalkover(checked);
    if (checked) {
      setStatus("FINISHED");
      setHomeScore(walkoverWinner === "HOME" ? 3 : 0);
      setAwayScore(walkoverWinner === "AWAY" ? 3 : 0);
    }
  };

  const handleSelectWalkoverWinner = (side: MatchSide) => {
    setWalkoverWinner(side);
    setHomeScore(side === "HOME" ? 3 : 0);
    setAwayScore(side === "AWAY" ? 3 : 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isKnockoutDrawOnFinish && !penaltyWinner) {
      setErrorMsg(
        "Laga babak gugur imbang. Pilih pemenang adu penalti sebelum mengunci skor.",
      );
      return;
    }

    try {
      await updateScore({
        matchId: match.id,
        payload: {
          status,
          homeScore,
          awayScore,
          isWalkover,
          walkoverWinner: isWalkover ? walkoverWinner : undefined,
          penaltyWinner: isKnockoutDrawOnFinish ? penaltyWinner : undefined,
        },
      });
      onClose();
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { message?: string } } };
      setErrorMsg(
        apiError?.response?.data?.message ||
          "Gagal memperbarui skor pertandingan.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-mono">
      <div className="w-full max-w-md bg-card border border-border-main rounded-3xl shadow-2xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-main bg-subcard">
          <div>
            <span className="text-[10px] font-black text-brand-volt uppercase tracking-wider">
              MATCH #{match.matchNumber} • {match.round}
            </span>
            <p className="text-[11px] text-brand-muted mt-0.5">
              {match.time} WIB • {match.pitch}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-card border border-border-main text-brand-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* STATUS SELECTOR */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-brand-muted uppercase block">
              STATUS PERTANDINGAN
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsWalkover(false);
                  setStatus("SCHEDULED");
                }}
                className={`py-2 px-2.5 rounded-xl border text-[10px] font-black uppercase transition-colors cursor-pointer ${
                  status === "SCHEDULED"
                    ? "bg-blue-500/15 border-blue-500 text-blue-400"
                    : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                }`}
              >
                TERJADWAL
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsWalkover(false);
                  setStatus("LIVE");
                }}
                className={`py-2 px-2.5 rounded-xl border text-[10px] font-black uppercase flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  status === "LIVE"
                    ? "bg-brand-volt/15 border-brand-volt text-brand-volt"
                    : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                }`}
              >
                <Play className="w-3 h-3" />
                LIVE
              </button>
              <button
                type="button"
                onClick={() => setStatus("FINISHED")}
                className={`py-2 px-2.5 rounded-xl border text-[10px] font-black uppercase flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  status === "FINISHED"
                    ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                    : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                SELESAI (FT)
              </button>
            </div>
          </div>

          {/* SCORE STEPPER */}
          <div className="bg-subcard border border-border-main rounded-2xl p-4">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              {/* HOME */}
              <div className="text-center space-y-2.5 min-w-0">
                <p
                  className="text-xs font-black text-foreground uppercase truncate"
                  title={match.homeTeam}
                >
                  {match.homeTeam}
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={status === "SCHEDULED" || isWalkover}
                    onClick={() => setHomeScore((prev) => Math.max(0, prev - 1))}
                    className="w-8 h-8 rounded-xl bg-card border border-border-main flex items-center justify-center text-foreground disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-2xl font-black text-brand-volt">
                    {status === "SCHEDULED" ? "-" : homeScore}
                  </span>
                  <button
                    type="button"
                    disabled={status === "SCHEDULED" || isWalkover}
                    onClick={() => setHomeScore((prev) => prev + 1)}
                    className="w-8 h-8 rounded-xl bg-card border border-border-main flex items-center justify-center text-foreground disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <span className="text-sm font-black text-brand-muted">:</span>

              {/* AWAY */}
              <div className="text-center space-y-2.5 min-w-0">
                <p
                  className="text-xs font-black text-foreground uppercase truncate"
                  title={match.awayTeam}
                >
                  {match.awayTeam}
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={status === "SCHEDULED" || isWalkover}
                    onClick={() => setAwayScore((prev) => Math.max(0, prev - 1))}
                    className="w-8 h-8 rounded-xl bg-card border border-border-main flex items-center justify-center text-foreground disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-2xl font-black text-brand-volt">
                    {status === "SCHEDULED" ? "-" : awayScore}
                  </span>
                  <button
                    type="button"
                    disabled={status === "SCHEDULED" || isWalkover}
                    onClick={() => setAwayScore((prev) => prev + 1)}
                    className="w-8 h-8 rounded-xl bg-card border border-border-main flex items-center justify-center text-foreground disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* OPSI WALKOVER (WO) */}
          <div className="bg-subcard border border-border-main rounded-2xl p-3 space-y-2.5">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[10px] font-bold text-foreground uppercase flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-brand-gold" />
                KEMENANGAN WALKOVER (WO 3 - 0)
              </span>
              <input
                type="checkbox"
                checked={isWalkover}
                onChange={(e) => handleToggleWalkover(e.target.checked)}
                className="accent-brand-volt w-4 h-4 cursor-pointer"
              />
            </label>

            {isWalkover && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectWalkoverWinner("HOME")}
                  className={`py-1.5 px-2.5 rounded-xl border text-[10px] font-bold uppercase truncate cursor-pointer ${
                    walkoverWinner === "HOME"
                      ? "bg-brand-volt/15 border-brand-volt text-brand-volt"
                      : "bg-card border-border-main text-brand-muted"
                  }`}
                >
                  MENANG WO: {match.homeTeam}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectWalkoverWinner("AWAY")}
                  className={`py-1.5 px-2.5 rounded-xl border text-[10px] font-bold uppercase truncate cursor-pointer ${
                    walkoverWinner === "AWAY"
                      ? "bg-brand-volt/15 border-brand-volt text-brand-volt"
                      : "bg-card border-border-main text-brand-muted"
                  }`}
                >
                  MENANG WO: {match.awayTeam}
                </button>
              </div>
            )}
          </div>

          {/* PENENTU ADU PENALTI (KHUSUS BABAK GUGUR IMBANG) */}
          {isKnockoutDrawOnFinish && (
            <div className="bg-brand-volt/10 border border-brand-volt/40 rounded-2xl p-3 space-y-2">
              <p className="text-[10px] font-black text-brand-volt uppercase flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                PILIH PEMENANG ADU PENALTI (BABAK GUGUR)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPenaltyWinner("HOME")}
                  className={`py-2 px-2.5 rounded-xl border text-[10px] font-black uppercase truncate cursor-pointer ${
                    penaltyWinner === "HOME"
                      ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                      : "bg-card border-border-main text-foreground"
                  }`}
                >
                  {match.homeTeam}
                </button>
                <button
                  type="button"
                  onClick={() => setPenaltyWinner("AWAY")}
                  className={`py-2 px-2.5 rounded-xl border text-[10px] font-black uppercase truncate cursor-pointer ${
                    penaltyWinner === "AWAY"
                      ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                      : "bg-card border-border-main text-foreground"
                  }`}
                >
                  {match.awayTeam}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          {/* ACTION BUTTONS */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-subcard border border-border-main text-[11px] font-bold text-brand-muted hover:text-foreground uppercase cursor-pointer"
            >
              BATAL
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              SIMPAN SKOR
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}