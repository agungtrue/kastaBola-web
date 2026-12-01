"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  CheckCircle2,
  Loader2,
  Shield,
  Sparkles,
  Radio,
} from "lucide-react";
import { useUpdateBasicScoreMutation } from "../hooks/useSparing";

export interface BasicScoreMatchItem {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeLogoUrl?: string | null;
  awayLogoUrl?: string | null;
  homeScore?: number | null;
  awayScore?: number | null;
  status: string;
}

interface ScoreOnlyModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: BasicScoreMatchItem | null;
  eventSlug?: string;
  eventId?: string;
  isPremiumUnlocked?: boolean;
}

export default function ScoreOnlyModal({
  isOpen,
  onClose,
  match,
  eventSlug,
  eventId,
  isPremiumUnlocked = false,
}: ScoreOnlyModalProps) {
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);

  const updateScoreMutation = useUpdateBasicScoreMutation(eventSlug, eventId);

  useEffect(() => {
    if (match) {
      setHomeScore(match.homeScore ?? 0);
      setAwayScore(match.awayScore ?? 0);
    }
  }, [match]);

  if (!isOpen || !match) return null;

  const handleSave = (finalize: boolean) => {
    updateScoreMutation.mutate(
      {
        matchId: match.id,
        payload: {
          homeScore: Math.max(0, homeScore),
          awayScore: Math.max(0, awayScore),
          finalize,
        },
      },
      {
        onSuccess: () => onClose(),
      },
    );
  };

  return (
    <div
      onClick={() => {
        if (!updateScoreMutation.isPending) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 font-mono select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 space-y-5 shadow-2xl"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-subcard border border-border-main text-foreground px-2.5 py-1 rounded-full">
              BASIC SCORE • GRATIS
            </span>
          </div>

          <button
            type="button"
            disabled={updateScoreMutation.isPending}
            onClick={onClose}
            className="text-brand-muted hover:text-foreground p-1 rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PAPAN SKOR INTERAKTIF */}
        <div className="grid grid-cols-11 items-center gap-2 py-2">
          {/* HOME TEAM */}
          <div className="col-span-5 flex flex-col items-center text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-subcard border border-brand-volt/30 flex items-center justify-center font-black text-sm text-brand-volt overflow-hidden">
              {match.homeLogoUrl ? (
                <img
                  src={match.homeLogoUrl}
                  alt={match.homeTeam}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Shield className="w-5 h-5" />
              )}
            </div>
            <p className="text-xs font-black uppercase text-foreground line-clamp-2 min-h-[2rem]">
              {match.homeTeam}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHomeScore((s) => Math.max(0, s - 1))}
                className="w-9 h-9 rounded-xl bg-subcard hover:bg-card border border-border-main flex items-center justify-center text-foreground cursor-pointer active:scale-95"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-3xl font-black text-brand-volt">
                {homeScore}
              </span>
              <button
                type="button"
                onClick={() => setHomeScore((s) => s + 1)}
                className="w-9 h-9 rounded-xl bg-btn-volt-bg text-btn-volt-text flex items-center justify-center cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* VS */}
          <div className="col-span-1 text-center font-black text-xs text-brand-muted">
            VS
          </div>

          {/* AWAY TEAM */}
          <div className="col-span-5 flex flex-col items-center text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-subcard border border-brand-gold/30 flex items-center justify-center font-black text-sm text-brand-gold overflow-hidden">
              {match.awayLogoUrl ? (
                <img
                  src={match.awayLogoUrl}
                  alt={match.awayTeam}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Shield className="w-5 h-5" />
              )}
            </div>
            <p className="text-xs font-black uppercase text-foreground line-clamp-2 min-h-[2rem]">
              {match.awayTeam}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAwayScore((s) => Math.max(0, s - 1))}
                className="w-9 h-9 rounded-xl bg-subcard hover:bg-card border border-border-main flex items-center justify-center text-foreground cursor-pointer active:scale-95"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-3xl font-black text-brand-gold">
                {awayScore}
              </span>
              <button
                type="button"
                onClick={() => setAwayScore((s) => s + 1)}
                className="w-9 h-9 rounded-xl bg-brand-gold text-brand-dark flex items-center justify-center cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        {match.status !== "LIVE" && match.status !== "FINISHED" ? (
          <div className="pt-2">
            <button
              type="button"
              disabled={updateScoreMutation.isPending}
              onClick={() => handleSave(false)}
              className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-3.5 rounded-2xl text-xs uppercase flex items-center justify-center gap-2 shadow-lg cursor-pointer hover:opacity-90 disabled:opacity-50"
            >
              {updateScoreMutation.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              <span>START MATCH</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              disabled={updateScoreMutation.isPending}
              onClick={() => handleSave(false)}
              className="bg-subcard hover:bg-card border border-border-main text-foreground font-bold py-3 rounded-2xl text-[11px] uppercase flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {updateScoreMutation.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              <span>UPDATE SKOR</span>
            </button>

            <button
              type="button"
              disabled={updateScoreMutation.isPending}
              onClick={() => handleSave(true)}
              className="bg-btn-volt-bg text-btn-volt-text font-black py-3 rounded-2xl text-[11px] uppercase flex items-center justify-center gap-1.5 shadow-lg cursor-pointer hover:opacity-90 disabled:opacity-50"
            >
              {updateScoreMutation.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              <span>SIMPAN FINAL (FT)</span>
            </button>
          </div>
        )}

        {/* UPSELL RINGAN KE /price (HANYA JIKA BELUM PRO) */}
        {!isPremiumUnlocked && (
          <div className="bg-subcard/70 border border-border-main rounded-2xl p-3 flex items-center justify-between gap-2 text-[10px]">
            <p className="text-brand-muted leading-snug">
              Butuh catat{" "}
              <b className="text-foreground">Gol, Assist, Saves & MVP</b>?
            </p>
            <Link
              href="/pricing"
              className="shrink-0 bg-brand-volt/15 text-brand-volt border border-brand-volt/30 px-2.5 py-1.5 rounded-xl font-black uppercase flex items-center gap-1 hover:bg-brand-volt/25 transition-colors"
            >
              UPGRADE
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
