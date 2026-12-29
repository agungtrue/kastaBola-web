"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Shuffle,
  Trophy,
  Users,
  Wand2,
  X,
  Send,
} from "lucide-react";
import {
  useOpenMatchMutations,
  useOpenMatchRecap,
  useOpenMatchSquads,
  useUpdateOpenMatchSquad,
} from "../hooks/useOpenMatch";
import { OpenMatchScheduleMode } from "../api/openMatchApi";
import MatchScoreModal, { ManageMatchModalItem } from "./MatchScoreModal";
import { ManageScheduleMatchItem } from "./ManageEventDrawingTab";
import { SmartInput } from "@/components/common/SmartInput";
import { PremiumEventBanner } from "@/features/subscriptions/components/PremiumEventBanner";
import { toast } from "sonner";

interface ManageOpenMatchTabProps {
  eventId: string;
  eventSlug: string;
  confirmedCount: number;
  scheduleMatches: ManageScheduleMatchItem[];
  isScheduleLoading: boolean;
  rentalDurationMinutes?: number;
  isPremiumUnlocked: boolean;
  isActivatingPremium?: boolean;
  onActivateEventPremium?: () => void;
}

export default function ManageOpenMatchTab({
  eventId,
  eventSlug,
  confirmedCount,
  scheduleMatches,
  isScheduleLoading,
  rentalDurationMinutes,
  isPremiumUnlocked,
  isActivatingPremium,
  onActivateEventPremium,
}: ManageOpenMatchTabProps) {
  const { data: squadsData, isLoading: isSquadsLoading } =
    useOpenMatchSquads(eventId);
  const hasLiveMatch = scheduleMatches.some((m) => m.status === "LIVE");
  const { data: recapData } = useOpenMatchRecap(eventId, hasLiveMatch);
  const {
    draftSquadsMutation,
    moveMemberMutation,
    createQuickMatchMutation,
    generateScheduleMutation,
    publishScheduleMutation,
  } = useOpenMatchMutations(eventSlug, eventId);

  const [squadCount, setSquadCount] = useState<number>(4);
  const [balanceGoalkeepers, setBalanceGoalkeepers] = useState<boolean>(true);

  // Quick Match state
  const [homeSquadId, setHomeSquadId] = useState<string>("");
  const [awaySquadId, setAwaySquadId] = useState<string>("");
  const [quickMatchDuration, setQuickMatchDuration] = useState<number>(15);

  // Schedule Generator state
  const [scheduleMode, setScheduleMode] =
    useState<OpenMatchScheduleMode>("ROUND_ROBIN");
  const [rounds, setRounds] = useState<number>(1);
  const [matchDurationMinutes, setMatchDurationMinutes] = useState<number>(15);
  const [breakMinutes, setBreakMinutes] = useState<number>(5);
  const [startTime, setStartTime] = useState<string>("19:00");

  // Modal Skor Cepat
  const [selectedMatchForScore, setSelectedMatchForScore] =
    useState<ManageMatchModalItem | null>(null);

  const [editingSquadId, setEditingSquadId] = useState<string | null>(null);
  const [editingSquadName, setEditingSquadName] = useState("");
  const updateSquadMutation = useUpdateOpenMatchSquad(eventId);

  const handleStartRename = (squadId: string, currentName: string) => {
    setEditingSquadId(squadId);
    setEditingSquadName(currentName);
  };

  const handleCancelRename = () => {
    setEditingSquadId(null);
    setEditingSquadName("");
  };

  const handleSaveRename = (squadId: string) => {
    const trimmed = editingSquadName.trim();
    if (trimmed.length < 2) {
      toast.error("Nama tim minimal 2 karakter.");
      return;
    }

    updateSquadMutation.mutate(
      { squadId, name: trimmed },
      {
        onSuccess: () => {
          toast.success("Nama tim berhasil diperbarui.");
          handleCancelRename();
        },
        onError: (err: any) => {
          toast.error(
            err?.response?.data?.message || "Gagal mengubah nama tim.",
          );
        },
      },
    );
  };

  const squads = squadsData?.squads ?? [];
  const unassignedPlayers = squadsData?.unassignedPlayers ?? [];
  const isScheduleLocked = scheduleMatches.some(
    (m) => m.status === "LIVE" || m.status === "FINISHED",
  );

  const isScheduleDraft = scheduleMatches.some(
    (m) => m.status?.toUpperCase() === "DRAFT",
  );

  console.log({ isScheduleDraft, scheduleMatches })

  const handlePublishSchedule = () => {
    publishScheduleMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("Jadwal berhasil dipublikasikan ke halaman event!");
      },
      onError: (err: any) => {
        toast.error(
          err?.response?.data?.message || "Gagal mempublikasikan jadwal.",
        );
      },
    });
  };

  const timeBudget = React.useMemo(() => {
    const n = squads.length;
    if (n < 2) return null;

    const roundRobinMatches = ((n * (n - 1)) / 2) * Math.max(1, rounds);
    const knockoutMatches =
      scheduleMode === "LEAGUE_KNOCKOUT" && n >= 4 ? 3 : 0; // 2 SF + 1 Final
    const totalMatches = roundRobinMatches + knockoutMatches;

    if (totalMatches <= 0) return null;

    const totalRental =
      rentalDurationMinutes && rentalDurationMinutes > 0
        ? rentalDurationMinutes
        : 120;

    const effectiveBreak = Math.max(0, breakMinutes);
    const effectiveDuration = Math.max(1, matchDurationMinutes);

    const totalUsedMinutes =
      totalMatches * effectiveDuration +
      Math.max(0, totalMatches - 1) * effectiveBreak;

    const isOvertime = totalUsedMinutes > totalRental;
    const remainingMinutes = totalRental - totalUsedMinutes;

    const recommendedMatchDuration = Math.max(
      5,
      Math.floor(
        (totalRental - Math.max(0, totalMatches - 1) * effectiveBreak) /
          totalMatches,
      ),
    );

    // Estimasi jam selesai
    const [sh, sm] = (startTime || "19:00")
      .split(":")
      .map((v) => parseInt(v, 10) || 0);
    const endTotal = (((sh * 60 + sm + totalUsedMinutes) % 1440) + 1440) % 1440;
    const estimatedEndTime = `${String(Math.floor(endTotal / 60)).padStart(2, "0")}:${String(endTotal % 60).padStart(2, "0")}`;

    return {
      totalMatches,
      totalRental,
      totalUsedMinutes,
      remainingMinutes,
      isOvertime,
      recommendedMatchDuration,
      estimatedEndTime,
    };
  }, [
    squads.length,
    rounds,
    scheduleMode,
    matchDurationMinutes,
    breakMinutes,
    startTime,
    rentalDurationMinutes,
  ]);

  const handleDraft = (mode: "AUTO_SHUFFLE" | "EMPTY") => {
    draftSquadsMutation.mutate({
      squadCount,
      mode,
      balanceGoalkeepers,
    });
  };

  const handleMove = (playerId: string, targetSquadId: string | null) => {
    moveMemberMutation.mutate({ playerId, targetSquadId });
  };

  const handleCreateQuickMatch = () => {
    if (!homeSquadId || !awaySquadId || homeSquadId === awaySquadId) return;
    createQuickMatchMutation.mutate({
      homeSquadId,
      awaySquadId,
      matchDuration: quickMatchDuration,
    });
  };

  const handleGenerateSchedule = () => {
    generateScheduleMutation.mutate({
      mode: scheduleMode,
      rounds,
      matchDurationMinutes,
      breakMinutes,
      startTime,
    });
  };

  if (!isPremiumUnlocked) {
    return (
      <div className="space-y-6 font-mono text-xs">
        <PremiumEventBanner
          featureName="Open Matchday Mode & Match Engine"
          description="Fitur ini adalah bagian dari Premium Event KastaBola. Aktifkan untuk menggunakan kuota paket aktif Anda dan membuka pembagian tim rompi otomatis, Quick Match, jadwal Mini-FEO, klasemen real-time, serta Match Engine."
          onAction={onActivateEventPremium}
          isLoading={isActivatingPremium}
          ctaLabel="AKTIFKAN MATCHDAY PRO"
        />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4 sm:space-y-6 font-mono text-xs">
        {/* 1. CONTROL PANEL PEMBAGIAN TIM ROMPI */}
        <div className="bg-card border border-border-main rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
          <div className="space-y-3 border-b border-border-main pb-4">
            <div>
              <h3 className="font-bold text-xs sm:text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 shrink-0" />
                <span>PEMBAGIAN TIM ROMPI (SQUADS)</span>
              </h3>
              <p className="text-[11px] text-brand-muted mt-1 leading-relaxed">
                Bagi {confirmedCount} pemain terkonfirmasi ke dalam tim
                sementara khusus sesi ini.
              </p>
            </div>

            {/* Mobile-first 2-col control grid */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <select
                value={squadCount}
                onChange={(e) => setSquadCount(Number(e.target.value))}
                className="w-full sm:w-auto bg-subcard border border-border-main rounded-xl px-3 py-2.5 text-xs font-bold text-foreground outline-none"
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} TIM
                  </option>
                ))}
              </select>

              <label className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-2 bg-subcard border border-border-main px-3 py-2.5 rounded-xl cursor-pointer text-[11px] font-bold">
                <input
                  type="checkbox"
                  checked={balanceGoalkeepers}
                  onChange={(e) => setBalanceGoalkeepers(e.target.checked)}
                  className="accent-brand-volt w-4 h-4 shrink-0"
                />
                <span className="truncate">RATAKAN GK</span>
              </label>

              <button
                type="button"
                disabled={draftSquadsMutation.isPending}
                onClick={() => handleDraft("AUTO_SHUFFLE")}
                className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black px-3.5 py-2.5 rounded-xl uppercase text-[11px] flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
              >
                {draftSquadsMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <Shuffle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>ACAK SQUAD</span>
              </button>

              <button
                type="button"
                disabled={draftSquadsMutation.isPending}
                onClick={() => handleDraft("EMPTY")}
                className="w-full sm:w-auto bg-subcard border border-border-main hover:border-brand-volt/40 text-foreground font-bold px-3.5 py-2.5 rounded-xl uppercase text-[11px] flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <span>BUAT KOSONG</span>
              </button>
            </div>
          </div>

          {isSquadsLoading ? (
            <div className="py-10 flex items-center justify-center text-brand-volt">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : squads.length === 0 ? (
            <div className="bg-subcard border border-dashed border-border-main rounded-2xl p-6 sm:p-8 text-center text-brand-muted space-y-2">
              <Shuffle className="w-7 h-7 mx-auto text-brand-muted" />
              <p className="font-bold text-foreground uppercase">
                BELUM ADA TIM ROMPI
              </p>
              <p className="text-[11px] leading-relaxed">
                Tekan <b>ACAK SQUAD</b> untuk membagi otomatis atau{" "}
                <b>BUAT KOSONG</b> untuk mengisi manual.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* GRID SQUAD */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {squads.map((squad) => (
                  <div
                    key={squad.id}
                    className="bg-subcard border border-border-main rounded-2xl p-3.5 sm:p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-border-main pb-2.5 gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-white/20"
                          style={{
                            backgroundColor: squad.color || "#64748B",
                          }}
                        />

                        {editingSquadId === squad.id ? (
                          <div className="flex items-center gap-1.5 flex-1 min-w-0">
                            <input
                              type="text"
                              value={editingSquadName}
                              onChange={(e) =>
                                setEditingSquadName(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  handleSaveRename(squad.id);
                                if (e.key === "Escape") handleCancelRename();
                              }}
                              maxLength={40}
                              autoFocus
                              className="flex-1 min-w-0 bg-card border border-brand-volt/50 rounded-lg px-2 py-1 text-xs font-black uppercase text-foreground focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveRename(squad.id)}
                              disabled={updateSquadMutation.isPending}
                              className="p-1.5 rounded-lg bg-brand-volt/15 text-brand-volt hover:bg-brand-volt/25 disabled:opacity-50 cursor-pointer shrink-0"
                              title="Simpan nama"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelRename}
                              className="p-1.5 rounded-lg bg-card border border-border-main text-brand-muted hover:text-foreground cursor-pointer shrink-0"
                              title="Batal"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 min-w-0">
                            <h4 className="font-black text-foreground uppercase truncate">
                              {squad.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() =>
                                handleStartRename(squad.id, squad.name)
                              }
                              className="p-1 rounded-md text-brand-muted hover:text-brand-volt hover:bg-brand-volt/10 transition-colors cursor-pointer shrink-0"
                              title="Ubah nama tim"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <span className="shrink-0 text-[10px] font-bold text-brand-volt bg-brand-volt/10 border border-brand-volt/25 px-2 py-0.5 rounded-full">
                        {squad.members.length} PEMAIN
                      </span>
                    </div>

                    {squad.members.length === 0 ? (
                      <p className="text-[11px] text-brand-muted italic py-3 text-center">
                        Belum ada pemain di tim ini.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {squad.members.map((m) => (
                          <div
                            key={m.playerId}
                            className="bg-card border border-border-main rounded-xl px-2.5 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-subcard border border-border-main text-brand-gold shrink-0">
                                {m.position || "MF"}
                              </span>
                              <span className="font-bold text-[11px] text-foreground uppercase truncate">
                                {m.fullName}
                              </span>
                            </div>

                            <select
                              disabled={moveMemberMutation.isPending}
                              value={squad.id}
                              onChange={(e) => {
                                const nextId = e.target.value;
                                handleMove(
                                  m.playerId,
                                  nextId === "UNASSIGNED" ? null : nextId,
                                );
                              }}
                              className="shrink-0 max-w-[116px] bg-subcard border border-border-main rounded-lg px-2 py-1.5 text-[10px] font-bold text-foreground outline-none cursor-pointer"
                            >
                              {squads.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  → {opt.name}
                                </option>
                              ))}
                              <option value="UNASSIGNED">Keluarkan</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* DAFTAR UNASSIGNED PLAYERS */}
              {unassignedPlayers.length > 0 && (
                <div className="bg-subcard border border-brand-gold/30 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                  <span className="text-[11px] font-black text-brand-gold uppercase block">
                    BELUM DAPAT ROMPI ({unassignedPlayers.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {unassignedPlayers.map((p) => (
                      <div
                        key={p.playerId}
                        className="bg-card border border-border-main rounded-xl px-2.5 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-subcard border border-border-main text-brand-muted shrink-0">
                            {p.position || "MF"}
                          </span>
                          <span className="font-bold text-[11px] text-foreground uppercase truncate">
                            {p.fullName}
                          </span>
                        </div>
                        <select
                          disabled={moveMemberMutation.isPending}
                          defaultValue=""
                          onChange={(e) => {
                            if (!e.target.value) return;
                            handleMove(p.playerId, e.target.value);
                          }}
                          className="shrink-0 max-w-[116px] bg-brand-volt/10 border border-brand-volt/30 text-brand-volt rounded-lg px-2 py-1.5 text-[10px] font-black outline-none cursor-pointer"
                        >
                          <option value="" disabled>
                            + PILIH TIM
                          </option>
                          {squads.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. QUICK MATCH & GENERATOR JADWAL (HANYA MUNCUL JIKA >= 2 SQUAD) */}
        {squads.length >= 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* QUICK MATCH */}
            <div className="bg-card border border-border-main rounded-2xl sm:rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="border-b border-border-main pb-3">
                <h4 className="font-bold text-xs text-brand-volt uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>QUICK MATCH (MODE BERGILIR)</span>
                </h4>
                <p className="text-[10px] text-brand-muted mt-0.5 leading-relaxed">
                  Buat 1 laga cepat tanpa mereset jadwal yang sudah ada.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={homeSquadId}
                  onChange={(e) => setHomeSquadId(e.target.value)}
                  className="w-full bg-subcard border border-border-main rounded-xl px-2.5 py-2.5 text-[11px] font-bold text-foreground"
                >
                  <option value="">PILIH HOME</option>
                  {squads.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <select
                  value={awaySquadId}
                  onChange={(e) => setAwaySquadId(e.target.value)}
                  className="w-full bg-subcard border border-border-main rounded-xl px-2.5 py-2.5 text-[11px] font-bold text-foreground"
                >
                  <option value="">PILIH AWAY</option>
                  {squads.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2.5">
                <SmartInput
                  type="number"
                  min={5}
                  max={90}
                  emptyNumberFallback={0}
                  value={quickMatchDuration}
                  onValueChange={(val) => setQuickMatchDuration(val)}
                  className="w-20 bg-subcard border border-border-main focus:border-brand-volt rounded-xl px-2.5 py-2.5 text-xs font-bold text-center text-foreground outline-none"
                />
                <span className="text-[11px] text-brand-muted">
                  menit / laga
                </span>
              </div>

              <button
                type="button"
                disabled={
                  createQuickMatchMutation.isPending ||
                  !homeSquadId ||
                  !awaySquadId ||
                  homeSquadId === awaySquadId
                }
                onClick={handleCreateQuickMatch}
                className="w-full py-3 rounded-xl bg-btn-volt-bg text-btn-volt-text font-black text-xs uppercase flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
              >
                {createQuickMatchMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>BUAT QUICK MATCH</span>
              </button>
            </div>

            {/* AUTO SCHEDULE GENERATOR */}
            {!isScheduleLocked && (
              <div className="bg-card border border-border-main rounded-2xl sm:rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-xl">
                <div className="border-b border-border-main pb-3">
                  <h4 className="font-bold text-xs text-brand-gold uppercase tracking-wider flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4 shrink-0" />
                    <span>GENERATE JADWAL (MINI-FEO)</span>
                  </h4>
                  <p className="text-[10px] text-brand-muted mt-0.5 leading-relaxed">
                    Buat jadwal otomatis Round Robin atau League + Knockout.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={scheduleMode}
                    onChange={(e) =>
                      setScheduleMode(e.target.value as OpenMatchScheduleMode)
                    }
                    className="w-full bg-subcard border border-border-main rounded-xl px-2.5 py-2.5 text-[11px] font-bold text-foreground"
                  >
                    <option value="ROUND_ROBIN">ROUND ROBIN</option>
                    <option
                      value="LEAGUE_KNOCKOUT"
                      disabled={squads.length < 4}
                    >
                      LEAGUE + KNOCKOUT (Min 4)
                    </option>
                  </select>

                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-subcard border border-border-main rounded-xl px-2.5 py-2.5 text-xs font-bold text-foreground"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[9px] text-brand-muted font-bold block mb-1 uppercase">
                      Leg
                    </label>
                    <SmartInput
                      type="number"
                      min={1}
                      max={4}
                      emptyNumberFallback={1}
                      value={rounds}
                      onValueChange={(val) => setRounds(val)}
                      className="w-full bg-subcard border border-border-main focus:border-brand-volt rounded-xl px-2 py-2.5 text-xs font-bold text-center text-foreground outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-brand-muted font-bold block mb-1 uppercase">
                      Durasi
                    </label>
                    <SmartInput
                      type="number"
                      min={5}
                      max={60}
                      emptyNumberFallback={0}
                      value={matchDurationMinutes}
                      onValueChange={(val) => setMatchDurationMinutes(val)}
                      className="w-full bg-subcard border border-border-main focus:border-brand-volt rounded-xl px-2 py-2.5 text-xs font-bold text-center text-foreground outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-brand-muted font-bold block mb-1 uppercase">
                      Jeda
                    </label>
                    <SmartInput
                      type="number"
                      min={0}
                      max={30}
                      emptyNumberFallback={0}
                      value={breakMinutes}
                      onValueChange={(val) => setBreakMinutes(val)}
                      className="w-full bg-subcard border border-border-main focus:border-brand-volt rounded-xl px-2 py-2.5 text-xs font-bold text-center text-foreground outline-none"
                    />
                  </div>
                </div>

                {timeBudget && (
                  <div
                    className={`rounded-2xl border p-3 space-y-2 text-[10px] ${
                      timeBudget.isOvertime
                        ? "bg-red-500/10 border-red-500/30 text-red-500 dark:text-red-400"
                        : "bg-brand-volt/10 border-brand-volt/30 text-brand-volt"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-black uppercase">
                      <span>
                        {timeBudget.totalMatches} LAGA •{" "}
                        {timeBudget.totalUsedMinutes}/{timeBudget.totalRental}{" "}
                        MNT
                      </span>
                      <span className="tabular-nums">
                        SELESAI ~{timeBudget.estimatedEndTime} WIB
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] leading-snug text-foreground/80">
                        {timeBudget.isOvertime
                          ? `Overtime ${Math.abs(timeBudget.remainingMinutes)} menit dari sewa lapangan.`
                          : `Aman! Sisa waktu ${timeBudget.remainingMinutes} menit.`}
                      </span>

                      {timeBudget.isOvertime && (
                        <button
                          type="button"
                          onClick={() =>
                            setMatchDurationMinutes(
                              timeBudget.recommendedMatchDuration,
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-brand-gold text-brand-dark font-black uppercase cursor-pointer hover:opacity-90 shrink-0"
                        >
                          AUTO-FIT ({timeBudget.recommendedMatchDuration} MNT)
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={generateScheduleMutation.isPending}
                  onClick={handleGenerateSchedule}
                  className="w-full py-3 rounded-xl bg-brand-gold text-brand-dark font-black text-xs uppercase flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
                >
                  {generateScheduleMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  <span>GENERATE JADWAL OTOMATIS</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. KLASEMEN & JUARA SESI (RECAP) */}
        {recapData && recapData.standings.length > 0 && (
          <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl">
            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-main pb-4">
              <div>
                <h4 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-brand-gold shrink-0" />
                  <span>
                    KLASEMEN{" "}
                    {recapData.totalMatches > 0 &&
                    recapData.finishedMatches === recapData.totalMatches
                      ? "AKHIR"
                      : "SEMENTARA"}
                  </span>
                </h4>
                <p className="text-[11px] text-brand-muted mt-0.5">
                  Peringkat tim rompi diperbarui otomatis.
                </p>
              </div>

              <span className="self-start sm:self-auto px-3 py-1 rounded-xl bg-subcard border border-border-main text-[10px] font-bold text-foreground uppercase tabular-nums">
                LAGA: {recapData.finishedMatches} / {recapData.totalMatches}
              </span>
            </div>

            {/* TABEL KLASEMEN */}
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
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-main text-xs">
                  {recapData.standings.map((row) => {
                    const isAllFinished =
                      recapData.totalMatches > 0 &&
                      recapData.finishedMatches === recapData.totalMatches;
                    const isChampion =
                      row.rank === 1 && row.played > 0 && isAllFinished;
                    const isLeader =
                      row.rank === 1 && row.played > 0 && !isAllFinished;

                    return (
                      <tr
                        key={row.squadId}
                        className={`transition-colors ${
                          isChampion
                            ? "bg-brand-gold/10 hover:bg-brand-gold/15"
                            : isLeader
                              ? "bg-brand-volt/5 hover:bg-brand-volt/10"
                              : "bg-card hover:bg-subcard/70"
                        }`}
                      >
                        {/* RANK */}
                        <td className="py-3 px-2.5 sm:px-3 text-center font-black">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] ${
                              isChampion
                                ? "bg-brand-gold text-black"
                                : isLeader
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
                              className="w-7 h-7 rounded-full border border-border-main flex items-center justify-center font-black text-[10px] text-white shrink-0 shadow-inner"
                              style={{
                                backgroundColor: row.color || "#64748B",
                              }}
                            >
                              {row.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-black text-foreground uppercase truncate">
                                {row.name}
                              </p>
                              {(isChampion || isLeader) && (
                                <span
                                  className={`inline-block mt-0.5 text-[9px] font-black uppercase tracking-wider ${
                                    isChampion
                                      ? "text-brand-gold"
                                      : "text-brand-volt"
                                  }`}
                                >
                                  {isChampion ? "CHAMPION" : "PUNCAK KLASEMEN"}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* STATISTIK */}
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
                    recapData.totalMatches > 0 &&
                    recapData.finishedMatches === recapData.totalMatches
                      ? "bg-brand-gold"
                      : "bg-brand-volt"
                  }`}
                />
                <span>
                  {recapData.totalMatches > 0 &&
                  recapData.finishedMatches === recapData.totalMatches
                    ? "Juara sesi ditentukan dari peringkat #1 klasemen akhir"
                    : "Peringkat #1 Puncak Klasemen"}
                </span>
              </div>
              <span>
                Tie-Breaker: Poin &gt; Selisih Gol (GD) &gt; Gol Masuk (GF)
              </span>
            </div>
          </div>
        )}

        {/* 4. DAFTAR PERTANDINGAN (MATCH ENGINE & SKOR CEPAT) */}
        <div className="bg-card border border-border-main rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-3.5 shadow-xl">
          <div className="border-b border-border-main pb-3">
            <h4 className="font-bold text-xs text-foreground uppercase tracking-wider">
              DAFTAR PERTANDINGAN ({scheduleMatches.length})
            </h4>
          </div>

          {isScheduleDraft && (
            <button
              type="button"
              onClick={handlePublishSchedule}
              disabled={publishScheduleMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[11px] font-black uppercase hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
            >
              {publishScheduleMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>PUBLISH JADWAL</span>
            </button>
          )}

          {isScheduleLoading ? (
            <div className="py-10 flex items-center justify-center text-brand-volt">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : scheduleMatches.length === 0 ? (
            <p className="text-[11px] text-brand-muted text-center py-6 leading-relaxed">
              Belum ada pertandingan. Gunakan <b>Quick Match</b> atau{" "}
              <b>Generate Jadwal Otomatis</b> di atas.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scheduleMatches.map((m) => {
                const isMatchFinished = m.status?.toUpperCase() === "FINISHED";
                const isMatchReadyToScore = Boolean(
                  m.homeTeamId && m.awayTeamId,
                );
                const hasScore = m.status === "LIVE" || isMatchFinished;

                return (
                  <div
                    key={m.id}
                    className={`bg-subcard border rounded-2xl p-3.5 sm:p-4 space-y-3 flex flex-col justify-between ${
                      m.status === "LIVE"
                        ? "border-brand-volt/60"
                        : isMatchFinished
                          ? "border-emerald-500/30"
                          : "border-border-main"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center text-[10px] text-brand-muted border-b border-border-main pb-2 gap-2">
                        <span className="text-brand-volt font-black uppercase truncate">
                          #{m.matchNumber} • {m.round}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                          <span className="font-bold">{m.time}</span>

                          {m.status === "LIVE" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-500 dark:text-red-400 font-black text-[9px] uppercase tracking-wider">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
                              </span>
                              LIVE
                            </span>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-full font-black text-[9px] uppercase tracking-wider ${
                                isMatchFinished
                                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25"
                                  : "bg-card text-brand-muted border border-border-main"
                              }`}
                            >
                              {isMatchFinished ? "FT" : m.status}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[11px] sm:text-xs font-black pt-3">
                        <span className="text-foreground uppercase truncate">
                          {m.homeTeam}
                        </span>
                        {hasScore ? (
                          <span className="text-brand-volt px-2.5 py-1 bg-card rounded-lg border border-brand-volt/30 tabular-nums">
                            {m.homeScore ?? 0} : {m.awayScore ?? 0}
                          </span>
                        ) : (
                          <span className="text-brand-muted text-[10px] px-2 py-0.5 bg-card rounded border border-border-main">
                            VS
                          </span>
                        )}
                        <span className="text-foreground uppercase truncate text-right">
                          {m.awayTeam}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border-main">
                      {isMatchFinished ? (
                        <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-[10px] font-black uppercase flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>SELESAI</span>
                        </div>
                      ) : isMatchReadyToScore ? (
                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            href={`/e/${eventSlug}/manage/match/${m.id}`}
                            className="py-2.5 px-3 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[10px] font-black uppercase flex items-center justify-center hover:opacity-90"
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
                            className="py-2.5 px-3 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] font-black uppercase flex items-center justify-center hover:bg-brand-volt/20 cursor-pointer"
                          >
                            SKOR CEPAT
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-brand-muted italic">
                          Menunggu pemenang babak sebelumnya
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <MatchScoreModal
        isOpen={Boolean(selectedMatchForScore)}
        onClose={() => setSelectedMatchForScore(null)}
        eventId={eventId}
        match={selectedMatchForScore}
      />
    </>
  );
}
