"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FORMATIONS_PRESETS,
  TacticalPlayer,
  FormationPreset,
  PlayerRole,
} from "../types2";
import {
  ArrowLeftRight,
  RotateCcw,
  Zap,
  ArrowDownRight,
  UserCheck,
  Camera,
  Maximize2,
  Minimize2,
  Users,
  UserPlus,
} from "lucide-react";

export interface LineupRosterPlayer {
  id: string;
  number: number;
  fullName: string;
  nickname: string;
  position: string;
  isCaptain: boolean;
  goalsCount: number;
  assistsCount: number;
  cleanSheetsCount?: number;
  goalsConcededCount?: number;
  matchesPlayed?: number;
  isActive: boolean;
  avatarUrl?: string | null;
  rating?: number;
}

interface TacticalBoardProps {
  initialPreset?: FormationPreset;
  teamName?: string;
  teamLogoUrl?: string;
  isEditable?: boolean;
  players?: LineupRosterPlayer[];
  minPlayers?: number;
  onManageRosterClick?: () => void;
}

const MIN_REQUIRED_PLAYERS = 8;

function getSlotPositionCategory(role: PlayerRole): "GK" | "DF" | "MF" | "FW" {
  if (role === "GK") return "GK";
  if (role === "CB" || role === "LB" || role === "RB") return "DF";
  if (role === "ST" || role === "LW" || role === "RW") return "FW";
  return "MF";
}

function mapRegisteredPlayersToPreset(
  preset: FormationPreset,
  roster?: LineupRosterPlayer[],
): FormationPreset {
  if (!roster) {
    return {
      ...preset,
      startingPlayers: preset.startingPlayers.map((p) => ({ ...p })),
      benchPlayers: preset.benchPlayers.map((p) => ({ ...p })),
    };
  }

  // Urutkan kandidat: Kapten -> Rating KPR tertinggi -> Nomor punggung terkecil
  const sortedPool = [...roster].sort((a, b) => {
    if (a.isCaptain !== b.isCaptain) return a.isCaptain ? -1 : 1;
    const ratingDiff = (b.rating ?? 6.0) - (a.rating ?? 6.0);
    if (ratingDiff !== 0) return ratingDiff;
    return (a.number || 99) - (b.number || 99);
  });

  const slotCount = Math.min(preset.startingPlayers.length, sortedPool.length);
  const assignedSlots: (LineupRosterPlayer | null)[] = new Array(
    slotCount,
  ).fill(null);
  const usedIds = new Set<string>();

  // Pass 1: Isi slot sesuai posisi natural pemain (GK, DF, MF, FW)
  for (let idx = 0; idx < slotCount; idx++) {
    const slot = preset.startingPlayers[idx];
    const targetCategory = getSlotPositionCategory(slot.role);
    const match = sortedPool.find(
      (p) =>
        !usedIds.has(p.id) &&
        (p.position || "MF").toUpperCase() === targetCategory,
    );
    if (match) {
      assignedSlots[idx] = match;
      usedIds.add(match.id);
    }
  }

  // Pass 2: Isi sisa slot formasi dari pemain terdaftar yang masih tersedia
  for (let idx = 0; idx < slotCount; idx++) {
    if (assignedSlots[idx]) continue;
    const fallback = sortedPool.find((p) => !usedIds.has(p.id));
    if (fallback) {
      assignedSlots[idx] = fallback;
      usedIds.add(fallback.id);
    }
  }

  const mappedStarting: TacticalPlayer[] = assignedSlots
    .map((p, idx) => {
      if (!p) return null;
      const slot = preset.startingPlayers[idx];
      return {
        ...slot,
        id: p.id,
        number: p.number,
        nickname: p.nickname || p.fullName,
        fullName: p.fullName,
        avatarUrl: p.avatarUrl ?? undefined,
        isCaptain: p.isCaptain,
        isSubstitute: false,
        rating: p.rating ?? 6.0,
        goals: p.goalsCount ?? 0,
        assists: p.assistsCount ?? 0,
      } satisfies TacticalPlayer;
    })
    .filter((item): item is TacticalPlayer => item !== null);

  // Sisa pemain aktif otomatis ditempatkan di Bangku Cadangan (Bench)
  const mappedBench: TacticalPlayer[] = sortedPool
    .filter((p) => !usedIds.has(p.id))
    .map((p) => ({
      id: p.id,
      number: p.number,
      nickname: p.nickname || p.fullName,
      fullName: p.fullName,
      avatarUrl: p.avatarUrl ?? undefined,
      role: "SUB" as PlayerRole,
      x: undefined,
      y: undefined,
      isCaptain: p.isCaptain,
      isSubstitute: true,
      rating: p.rating ?? 6.0,
      goals: p.goalsCount ?? 0,
      assists: p.assistsCount ?? 0,
    }));

  return {
    ...preset,
    startingPlayers: mappedStarting,
    benchPlayers: mappedBench,
  };
}

export const TacticalBoardKastabola: React.FC<TacticalBoardProps> = ({
  initialPreset = FORMATIONS_PRESETS[0],
  teamName = "KASTABOLA FC",
  teamLogoUrl = null,
  isEditable = true,
  players = [],
  minPlayers = MIN_REQUIRED_PLAYERS,
  onManageRosterClick,
}) => {
  const activeRoster = useMemo(
    () => (players ? players.filter((p) => p.isActive) : undefined),
    [players],
  );

  // console.log({ isEditable })

  const hasEnoughPlayers =
    activeRoster === undefined || activeRoster.length >= minPlayers;

  const [activePreset, setActivePreset] =
    useState<FormationPreset>(initialPreset);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const pitchRef = React.useRef<HTMLDivElement>(null);

  const toggleFullscreen = async () => {
    if (!pitchRef.current) return;

    if (!document.fullscreenElement) {
      try {
        if (pitchRef.current.requestFullscreen) {
          await pitchRef.current.requestFullscreen();
        } else if ((pitchRef.current as any).webkitRequestFullscreen) {
          await (pitchRef.current as any).webkitRequestFullscreen();
        }
      } catch (err) {
        console.error("Gagal masuk mode Fullscreen:", err);
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      }
    }
  };

  const clonePlayers = (arr: TacticalPlayer[]) => arr.map((p) => ({ ...p }));

  const initialHydrated = useMemo(
    () => mapRegisteredPlayersToPreset(initialPreset, activeRoster),
    [initialPreset, activeRoster],
  );

  const [startingPlayers, setStartingPlayers] = useState<TacticalPlayer[]>(() =>
    clonePlayers(initialHydrated.startingPlayers),
  );
  const [benchPlayers, setBenchPlayers] = useState<TacticalPlayer[]>(() =>
    clonePlayers(initialHydrated.benchPlayers),
  );

  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(
    initialHydrated.startingPlayers[0]?.id || null,
  );
  const [swapSourceId, setSwapSourceId] = useState<string | null>(null);

  useEffect(() => {
    const hydrated = mapRegisteredPlayersToPreset(initialPreset, activeRoster);
    setActivePreset(initialPreset);
    const startCloned = clonePlayers(hydrated.startingPlayers);
    const benchCloned = clonePlayers(hydrated.benchPlayers);

    setStartingPlayers(startCloned);
    setBenchPlayers(benchCloned);
    setSelectedPlayerId(startCloned[0]?.id || null);
    setSwapSourceId(null);
  }, [initialPreset, activeRoster]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFS = !!(
        document.fullscreenElement || (document as any).webkitFullscreenElement
      );
      setIsFullscreen(isFS);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
    };
  }, []);

  const handleSelectPreset = (preset: FormationPreset) => {
    const hydrated = mapRegisteredPlayersToPreset(preset, activeRoster);
    setActivePreset(preset);
    const startCloned = clonePlayers(hydrated.startingPlayers);
    const benchCloned = clonePlayers(hydrated.benchPlayers);

    setStartingPlayers(startCloned);
    setBenchPlayers(benchCloned);
    setSelectedPlayerId(startCloned[0]?.id || null);
    setSwapSourceId(null);
  };

  const handleReset = () => {
    handleSelectPreset(activePreset);
  };

  const handlePlayerClick = (p: TacticalPlayer) => {
    if (!isEditable) {
      setSelectedPlayerId(p.id);
      return;
    }

    if (!swapSourceId) {
      setSwapSourceId(p.id);
      setSelectedPlayerId(p.id);
      return;
    }

    if (swapSourceId === p.id) {
      setSwapSourceId(null);
      return;
    }

    const isSourceStarting = startingPlayers.some(
      (item) => item.id === swapSourceId,
    );
    const isTargetStarting = startingPlayers.some((item) => item.id === p.id);

    // CASE A: STARTING <-> STARTING (Tukar Posisi di Lapangan)
    if (isSourceStarting && isTargetStarting) {
      setStartingPlayers((prev) => {
        const srcIdx = prev.findIndex((item) => item.id === swapSourceId);
        const tgtIdx = prev.findIndex((item) => item.id === p.id);
        const next = prev.map((item) => ({ ...item }));

        const tempX = next[srcIdx].x;
        const tempY = next[srcIdx].y;
        const tempRole = next[srcIdx].role;
        const tempInst = next[srcIdx].instructions;

        next[srcIdx].x = next[tgtIdx].x;
        next[srcIdx].y = next[tgtIdx].y;
        next[srcIdx].role = next[tgtIdx].role;
        next[srcIdx].instructions = next[tgtIdx].instructions;

        next[tgtIdx].x = tempX;
        next[tgtIdx].y = tempY;
        next[tgtIdx].role = tempRole;
        next[tgtIdx].instructions = tempInst;

        return next;
      });
    }
    // CASE B: PERGANTIAN PEMAIN (STARTING <-> BENCH)
    else if (isSourceStarting !== isTargetStarting) {
      const startingId = isSourceStarting ? swapSourceId : p.id;
      const benchId = isSourceStarting ? p.id : swapSourceId;

      const startingPlayerObj = startingPlayers.find(
        (item) => item.id === startingId,
      )!;
      const benchPlayerObj = benchPlayers.find((item) => item.id === benchId)!;

      const newStartingPlayer: TacticalPlayer = {
        ...benchPlayerObj,
        x: startingPlayerObj.x,
        y: startingPlayerObj.y,
        role: startingPlayerObj.role,
        instructions: startingPlayerObj.instructions,
        isSubstitute: false,
      };

      const newBenchPlayer: TacticalPlayer = {
        ...startingPlayerObj,
        x: undefined,
        y: undefined,
        role: "SUB",
        instructions: undefined,
        isSubstitute: true,
      };

      setStartingPlayers((prev) =>
        prev.map((item) => (item.id === startingId ? newStartingPlayer : item)),
      );

      setBenchPlayers((prev) =>
        prev.map((item) => (item.id === benchId ? newBenchPlayer : item)),
      );
    }

    setSwapSourceId(null);
    setSelectedPlayerId(p.id);
  };

  // Gate Minimal 8 Pemain Aktif Terdaftar
  if (!hasEnoughPlayers && activeRoster !== undefined) {
    const currentCount = activeRoster.length;
    const missingCount = Math.max(0, minPlayers - currentCount);
    const progressPct = Math.min(
      100,
      Math.round((currentCount / minPlayers) * 100),
    );

    return (
      <div className="bg-card border border-border-main rounded-3xl p-8 md:p-12 text-center shadow-2xl select-none space-y-5 font-mono">
        <div className="w-16 h-16 rounded-2xl bg-brand-volt/10 border border-brand-volt/30 flex items-center justify-center mx-auto text-brand-volt">
          <Users className="w-8 h-8" />
        </div>

        <div className="space-y-2 max-w-md mx-auto">
          <h3 className="text-xl md:text-2xl font-black uppercase text-foreground font-sans tracking-tight">
            MINIMAL {minPlayers} PEMAIN TERDAFTAR
          </h3>
          <p className="text-xs text-brand-muted leading-relaxed">
            Papan taktik &amp; formasi{" "}
            <span className="text-foreground font-bold">{teamName}</span>{" "}
            membutuhkan minimal{" "}
            <span className="text-brand-volt font-bold">
              {minPlayers} pemain aktif
            </span>{" "}
            di roster. Saat ini baru terdaftar{" "}
            <span className="text-foreground font-bold">
              {currentCount} pemain
            </span>{" "}
            (kurang {missingCount} pemain lagi).
          </p>
        </div>

        <div className="max-w-xs mx-auto space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-brand-muted">SKUAD AKTIF</span>
            <span className="text-brand-volt tabular-nums">
              {currentCount} / {minPlayers} PEMAIN
            </span>
          </div>
          <div className="w-full h-2 bg-subcard rounded-full overflow-hidden border border-border-main">
            <div
              className="h-full bg-gradient-to-r from-brand-volt to-brand-gold rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {isEditable && onManageRosterClick && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onManageRosterClick}
              className="inline-flex items-center gap-2 bg-btn-volt-bg text-btn-volt-text font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider hover:opacity-90 transition-all shadow-lg shadow-brand-volt/10 cursor-pointer"
            >
              <span>TAMBAH PEMAIN</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  const allPlayers = [...startingPlayers, ...benchPlayers];
  const selectedPlayer =
    allPlayers.find((p) => p.id === selectedPlayerId) || startingPlayers[0];

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "GK":
        return "bg-brand-gold text-brand-dark border-brand-gold";
      case "CB":
      case "LB":
      case "RB":
        return "bg-blue-500 text-white border-blue-400";
      case "CM":
      case "LM":
      case "RM":
        return "bg-emerald-500 text-white border-emerald-400";
      case "SUB":
        return "bg-subcard text-brand-muted border-border-main";
      default:
        return "bg-red-500 text-white border-red-400";
    }
  };

  const handleDragEnd = (player: TacticalPlayer, info: any) => {
    if (!pitchRef.current) return;

    const rect = pitchRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const deltaXPercent = (info.offset.x / rect.width) * 100;
    const deltaYPercent = (info.offset.y / rect.height) * 100;

    let newX = (player.x ?? 50) + deltaXPercent;
    let newY = (player.y ?? 50) + deltaYPercent;

    newX = Math.max(8, Math.min(92, newX));
    newY = Math.max(6, Math.min(94, newY));

    setStartingPlayers((prev) =>
      prev.map((p) =>
        p.id === player.id
          ? { ...p, x: Math.round(newX), y: Math.round(newY) }
          : p,
      ),
    );
  };

  const pitchElement = (
    <div
      ref={pitchRef}
      className={`relative transition-all duration-300 flex items-center justify-center p-4 overflow-hidden select-none ${
        isFullscreen
          ? "h-screen aspect-[3/4] max-w-full max-h-screen bg-gradient-to-b from-[#0a1e12] via-[#0c2517] to-[#07160c] mx-auto border-none rounded-none shadow-2xl"
          : "lg:col-span-7 w-full aspect-[3/4] max-h-[600px] bg-gradient-to-b from-[#0a1e12] via-[#0c2517] to-[#07160c] border-2 border-emerald-500/30 rounded-3xl shadow-2xl"
      }`}
    >
      {/* TOMBOL TOGGLE FULL SCREEN */}
      {isEditable && (
        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Keluar Fullscreen" : "Layar Penuh"}
          className="absolute top-4 right-4 z-30 p-2.5 bg-background/80 hover:bg-background backdrop-blur-md border border-border-main rounded-2xl text-brand-muted hover:text-brand-volt transition-all shadow-lg flex items-center gap-1.5 font-mono text-[10px] font-bold cursor-pointer"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-4 h-4 text-brand-volt" />
              <span className="hidden sm:inline">EXIT FULLSCREEN</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4 text-brand-volt" />
              <span className="hidden sm:inline">FULLSCREEN</span>
            </>
          )}
        </button>
      )}

      {/* GRID PATTERN */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

      {/* SVG PITCH LINES */}
      <svg
        className="absolute inset-0 w-full h-full stroke-emerald-400/30 fill-none pointer-events-none"
        strokeWidth="2"
      >
        <rect x="6%" y="4%" width="88%" height="92%" rx="16" />
        <line x1="6%" y1="50%" x2="94%" y2="50%" strokeDasharray="4 4" />
        <circle cx="50%" cy="50%" r="16%" />
        <circle cx="50%" cy="50%" r="1.5%" className="fill-emerald-400/50" />
        <rect x="24%" y="4%" width="52%" height="16%" />
        <rect x="24%" y="80%" width="52%" height="16%" />
      </svg>

      {/* SWAP / SUB INSTRUCTION BANNER */}
      {swapSourceId && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 left-4 bg-brand-gold text-brand-dark font-mono text-[10px] font-black px-4 py-1.5 rounded-full shadow-xl z-30 flex items-center gap-1.5 animate-pulse"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>PILIH PEMAIN LAIN UTK TUKAR / PERGANTIAN</span>
        </motion.div>
      )}

      {/* STARTING PLAYERS NODES */}
      {startingPlayers.map((p) => {
        const isSelected = selectedPlayer?.id === p.id;
        const isSwapSource = swapSourceId === p.id;
        const hasAvatar = Boolean(p.avatarUrl);

        return (
          <motion.div
            key={p.id}
            drag={isEditable}
            dragConstraints={pitchRef}
            dragElastic={0}
            dragMomentum={false}
            dragSnapToOrigin={true}
            whileDrag={{ scale: 1.15, zIndex: 40 }}
            onDragEnd={(_, info) => handleDragEnd(p, info)}
            animate={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              y: isSwapSource ? [0, -10, 0] : isSelected ? [0, -6, 0] : 0,
            }}
            transition={{
              left: { type: "spring", stiffness: 300, damping: 28 },
              top: { type: "spring", stiffness: 300, damping: 28 },
              y:
                isSwapSource || isSelected
                  ? {
                      duration: isSwapSource ? 0.6 : 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
                  : { duration: 0.1 },
            }}
            onClick={() => handlePlayerClick(p)}
            className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center select-none ${
              isEditable
                ? "cursor-grab active:cursor-grabbing"
                : "cursor-pointer"
            } ${isSwapSource ? "z-30" : isSelected ? "z-20" : "z-10"}`}
          >
            {/* AVATAR CIRCLE (ROUNDED-FULL) */}
            <div className="relative">
              <div
                className={`relative w-12 h-12 md:w-14 md:h-14 rounded-full border-2 flex items-center justify-center font-black font-mono text-sm md:text-base overflow-hidden transition-transform shadow-xl ${
                  hasAvatar ? "bg-background" : ""
                } ${getRoleBadge(p.role)} ${
                  isSwapSource
                    ? "ring-4 ring-brand-gold scale-120 shadow-brand-gold/50"
                    : isSelected
                      ? "ring-4 ring-brand-volt scale-110 shadow-brand-volt/40"
                      : "group-hover:scale-105"
                }`}
              >
                {hasAvatar ? (
                  <img
                    src={p.avatarUrl!}
                    alt={p.nickname || p.fullName || `#${p.number}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : (
                  <span className="tabular-nums">#{p.number}</span>
                )}
              </div>

              {/* BADGE KAPTEN (KANAN ATAS) */}
              {p.isCaptain && (
                <span
                  title="Kapten Tim"
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-gold text-brand-dark font-black font-mono text-[10px] flex items-center justify-center border-2 border-background shadow-md z-20"
                >
                  C
                </span>
              )}

              {/* BADGE NOMOR PUNGGUNG (KIRI BAWAH - MUNCUL SAAT PAKAI AVATAR) */}
              {hasAvatar && (
                <span className="absolute -bottom-1 -left-1 px-1.5 py-0.5 rounded-full bg-background/95 text-foreground border border-border-main font-mono font-black text-[9px] leading-none tabular-nums shadow-md z-20">
                  #{p.number}
                </span>
              )}
            </div>

            {/* NAMEPLATE & ROLE */}
            <div className="mt-1.5 bg-background/90 backdrop-blur-md border border-border-main group-hover:border-brand-volt/40 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-lg transition-colors">
              <span className="font-bold text-[10px] text-foreground uppercase tracking-wider truncate max-w-[78px]">
                {p.nickname}
              </span>
              <span className="text-[9px] font-mono font-black text-brand-volt shrink-0">
                {p.role}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="bg-card border border-border-main rounded-3xl p-4 md:p-6 text-foreground font-sans shadow-2xl select-none space-y-6 transition-colors">
      {/* HUD TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-main pb-5">
        <div>
          {/* <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest bg-brand-volt/10 px-2.5 py-0.5 rounded border border-brand-volt/20 flex items-center gap-1">
             LINE UP
            </span>
            <span className="text-brand-gold font-mono text-[10px] font-bold uppercase tracking-widest bg-brand-gold/10 px-2.5 py-0.5 rounded border border-brand-gold/20">
              {activePreset.format}
            </span>
          </div> */}

          <h2 className="text-2xl md:text-3xl font-black uppercase text-foreground tracking-tight">
            {teamName}
          </h2>

          <p className="text-xs font-mono text-brand-muted mt-1.5 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-brand-volt shrink-0" />
            <span>
              Ambil{" "}
              <span className="text-foreground font-bold">Screenshot</span>{" "}
              formasi &amp; informasi pemain ini untuk dibagikan ke tim.
            </span>
          </p>
        </div>

        {/* PRESET SWITCHER & RESET */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-subcard p-1.5 rounded-2xl border border-border-main font-mono text-xs overflow-x-auto">
            {FORMATIONS_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activePreset.id === preset.id
                    ? "bg-btn-volt-bg text-btn-volt-text shadow-md shadow-brand-volt/10"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>

          {/* <button
            type="button"
            onClick={handleReset}
            title="Reset Formasi & Cadangan"
            className="p-2.5 bg-subcard hover:bg-card border border-border-main rounded-2xl text-brand-muted hover:text-brand-volt transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button> */}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LAPANGAN DIGITAL (TACTICAL PITCH) ================= */}
        {pitchElement}

        {/* ================= SIDEBAR: HUD & TWO-TIER ROSTER ================= */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          {/* PLAYER STATS CARD */}
          <AnimatePresence mode="wait">
            {selectedPlayer ? (
              <motion.div
                key={selectedPlayer.id}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                className="bg-subcard border border-border-main rounded-3xl p-5 space-y-4 relative overflow-hidden shadow-xl"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt z-20" />

                {/* WATERMARK BACKGROUND LOGO */}
                {(teamLogoUrl || selectedPlayer.avatarUrl) && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.07] dark:opacity-[0.09] z-0"
                  >
                    <img
                      src={teamLogoUrl || selectedPlayer.avatarUrl!}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-40 h-40 sm:w-44 sm:h-44 object-contain grayscale contrast-125"
                    />
                  </div>
                )}

                {/* KONTEN UTAMA (DI ATAS LAYER WATERMARK) */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* AVATAR ROUNDED-FULL */}
                    <div className="relative shrink-0">
                      <div
                        className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-black text-base overflow-hidden shadow-md ${
                          selectedPlayer.avatarUrl ? "bg-background" : ""
                        } ${getRoleBadge(selectedPlayer.role)}`}
                      >
                        {selectedPlayer.avatarUrl ? (
                          <img
                            src={selectedPlayer.avatarUrl}
                            alt={selectedPlayer.nickname}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="tabular-nums">
                            #{selectedPlayer.number}
                          </span>
                        )}
                      </div>

                      {selectedPlayer.isCaptain && (
                        <span
                          title="Kapten Tim"
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-gold text-brand-dark font-black text-[10px] flex items-center justify-center border-2 border-subcard shadow"
                        >
                          C
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-black text-brand-volt tabular-nums">
                          #{selectedPlayer.number}
                        </span>
                      </div>

                      <h3 className="font-black text-lg text-foreground font-sans uppercase truncate leading-tight">
                        {selectedPlayer.nickname}
                      </h3>

                      {selectedPlayer.fullName &&
                        selectedPlayer.fullName !== selectedPlayer.nickname && (
                          <p className="text-[11px] text-brand-muted truncate">
                            {selectedPlayer.fullName}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="bg-brand-volt/10 backdrop-blur-sm border border-brand-volt/30 px-3 py-1.5 rounded-2xl text-center shrink-0">
                    <span className="text-[9px] text-brand-muted block font-bold">
                      RATING
                    </span>
                    <span className="text-xl font-black text-brand-volt tabular-nums">
                      {selectedPlayer.rating || "6.0"}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-3 gap-2 bg-card/90 backdrop-blur-sm p-3 rounded-2xl border border-border-main text-center">
                  <div>
                    <span className="text-[9px] text-brand-muted block">
                      POSISI
                    </span>
                    <span className="font-black text-foreground text-sm">
                      {selectedPlayer.role}
                    </span>
                  </div>
                  <div className="border-x border-border-main">
                    <span className="text-[9px] text-brand-muted block">
                      GOL
                    </span>
                    <span className="font-black text-brand-gold text-sm tabular-nums">
                      {selectedPlayer.goals || 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-brand-muted block">
                      ASSIST
                    </span>
                    <span className="font-black text-brand-volt text-sm tabular-nums">
                      {selectedPlayer.assists || 0}
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* TWO-TIER ROSTER: STARTING LINEUP & BENCH */}
          <div className="bg-subcard border border-border-main rounded-3xl p-5 space-y-4 shadow-xl">
            {/* 1. SEKSI STARTING LINEUP */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-border-main pb-2">
                <span className="text-brand-volt font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-brand-volt" />
                  STARTING LINEUP ({startingPlayers.length})
                </span>
              </div>

              <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                {startingPlayers.map((p) => {
                  const isSelected = selectedPlayer?.id === p.id;
                  const isSwapSource = swapSourceId === p.id;

                  return (
                    <div
                      key={p.id}
                      onClick={() => handlePlayerClick(p)}
                      className={`px-2.5 py-2 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                        isSwapSource
                          ? "bg-brand-gold/20 border-brand-gold text-foreground"
                          : isSelected
                            ? "bg-brand-volt/10 border-brand-volt text-foreground"
                            : "bg-card border-border-main hover:border-border-hover text-brand-muted"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-black overflow-hidden shrink-0 ${
                            p.avatarUrl ? "bg-background" : ""
                          } ${getRoleBadge(p.role)}`}
                        >
                          {p.avatarUrl ? (
                            <img
                              src={p.avatarUrl}
                              alt={p.nickname}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="tabular-nums">#{p.number}</span>
                          )}
                        </div>

                        <span className="font-bold font-sans text-xs text-foreground truncate">
                          {p.nickname}
                        </span>

                        {p.isCaptain && (
                          <span className="w-4 h-4 rounded-full bg-brand-gold text-brand-dark font-black text-[9px] flex items-center justify-center shrink-0">
                            C
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {p.avatarUrl && (
                          <span className="text-[10px] text-brand-muted font-bold tabular-nums">
                            #{p.number}
                          </span>
                        )}
                        <span className="text-[10px] font-black text-brand-volt">
                          {p.role}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. SEKSI BANGKU CADANGAN (BENCH) */}
            <div className="space-y-2.5 pt-2 border-t border-border-main">
              <div className="flex items-center justify-between pb-1">
                <span className="text-brand-gold font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowDownRight className="w-3.5 h-3.5 text-brand-gold" />
                  BANGKU CADANGAN ({benchPlayers.length})
                </span>
                {isEditable && benchPlayers.length > 0 && (
                  <span className="text-[9px] text-brand-gold font-bold">
                    KLIK UTK GANTI
                  </span>
                )}
              </div>

              {benchPlayers.length > 0 ? (
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {benchPlayers.map((p) => {
                    const isSelected = selectedPlayer?.id === p.id;
                    const isSwapSource = swapSourceId === p.id;

                    return (
                      <div
                        key={p.id}
                        onClick={() => handlePlayerClick(p)}
                        className={`px-2.5 py-2 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                          isSwapSource
                            ? "bg-brand-gold/20 border-brand-gold text-foreground"
                            : isSelected
                              ? "bg-brand-volt/10 border-brand-volt text-foreground"
                              : "bg-card border-border-main hover:border-border-hover text-brand-muted"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-subcard border border-border-main flex items-center justify-center text-[10px] font-black text-brand-muted overflow-hidden shrink-0">
                            {p.avatarUrl ? (
                              <img
                                src={p.avatarUrl}
                                alt={p.nickname}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="tabular-nums">#{p.number}</span>
                            )}
                          </div>

                          <span className="font-bold font-sans text-xs text-foreground truncate">
                            {p.nickname}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {p.avatarUrl && (
                            <span className="text-[10px] text-brand-muted font-bold tabular-nums">
                              #{p.number}
                            </span>
                          )}
                          {isEditable ? (
                            <span className="text-[9px] text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded-full border border-brand-gold/25 font-bold">
                              SUB IN
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-brand-muted">
                              {p.role}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-brand-muted bg-card border border-border-main rounded-xl px-3 py-2.5 text-center">
                  Semua pemain masuk starting line-up.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
