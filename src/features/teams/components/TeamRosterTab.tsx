"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  Users,
  Check,
  Clock,
  UserPlus,
  X,
  Pencil,
  Loader2,
  Power,
} from "lucide-react";
import { AddPlayerDialog } from "@/features/teams/components/AddPlayerDialog";
import {
  DisplayPlayer,
  calculatePlayerKprRating,
} from "../types/team-detail.types";
import {
  useRespondJoinRequest,
  useTeamJoinRequests,
  useToggleTeamRecruitment,
  useUpdateTeamMember,
} from "@/features/teams/hooks/useTeamMembership.ts";

interface TeamRosterTabProps {
  teamId: string;
  teamSlug?: string;
  teamName?: string;
  openRecruitment?: boolean;
  players: DisplayPlayer[];
  isOwner: boolean;
}

export function TeamRosterTab({
  teamId,
  teamSlug,
  teamName,
  openRecruitment,
  players,
  isOwner,
}: TeamRosterTabProps) {
  const router = useRouter();

  const { data: pendingMemberships = [] } = useTeamJoinRequests(
    teamId,
    isOwner,
  );
  const respondJoinMutation = useRespondJoinRequest(teamId);
  const toggleRecruitmentMutation = useToggleTeamRecruitment(teamId, teamSlug);
  const updateMemberMutation = useUpdateTeamMember(teamId, teamSlug);

  // State untuk edit inline nomor punggung
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [numberInput, setNumberInput] = useState<string>("");
  const [togglingStatusId, setTogglingStatusId] = useState<string | null>(null);

  const incomingRequests = pendingMemberships.filter(
    (m) => m.status === "PENDING_TEAM",
  );
  const sentInvitations = pendingMemberships.filter(
    (m) => m.status === "PENDING_PLAYER",
  );

  // Untuk pengunjung publik hanya tampilkan pemain aktif; owner bisa melihat semua (aktif di atas, nonaktif di bawah)
  const visiblePlayers = useMemo(() => {
    const filtered = isOwner ? players : players.filter((p) => p.isActive);
    return [...filtered].sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      return (a.number || 99) - (b.number || 99);
    });
  }, [players, isOwner]);

  // Daftar nomor punggung yang sedang dipakai pemain aktif lain (untuk validasi cepat di UI)
  const takenNumbersMap = useMemo(() => {
    const map = new Map<number, string>();
    players.forEach((p) => {
      const mId = (p as any).teamPlayerId || p.id;
      if (p.isActive && p.number) {
        map.set(Number(p.number), mId);
      }
    });
    return map;
  }, [players]);

  const startEditNumber = (
    e: React.MouseEvent,
    membershipId: string,
    currentNumber?: number | null,
  ) => {
    e.stopPropagation();
    setEditingMemberId(membershipId);
    setNumberInput(currentNumber ? String(currentNumber) : "");
  };

  const cancelEditNumber = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingMemberId(null);
    setNumberInput("");
  };

  const saveEditNumber = (e: React.FormEvent, membershipId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const trimmed = numberInput.trim();
    const parsedNumber = trimmed === "" ? null : Number(trimmed);

    if (
      parsedNumber !== null &&
      (!Number.isInteger(parsedNumber) || parsedNumber < 1 || parsedNumber > 99)
    ) {
      return;
    }

    updateMemberMutation.mutate(
      {
        membershipId,
        jerseyNumber: parsedNumber,
      },
      {
        onSuccess: () => {
          setEditingMemberId(null);
          setNumberInput("");
        },
      },
    );
  };

  const handleToggleActiveStatus = (
    e: React.MouseEvent,
    membershipId: string,
    currentActive: boolean,
  ) => {
    e.stopPropagation();
    if (togglingStatusId) return;

    setTogglingStatusId(membershipId);
    updateMemberMutation.mutate(
      {
        membershipId,
        isActive: !currentActive,
      },
      {
        onSettled: () => setTogglingStatusId(null),
      },
    );
  };

  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 shadow-xl space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-black text-foreground uppercase tracking-wider">
            DAFTAR PEMAIN
          </h2>
          <p className="text-xs text-brand-muted font-mono mt-0.5">
            {isOwner ? (
              <>
                Kelola nomor punggung, status aktif pemain, dan rekrutmen skuad.
                Statistik &amp; rating di bawah khusus saat membela{" "}
                <span className="font-bold text-foreground">{teamName}</span>.
              </>
            ) : (
              <>
                Statistik &amp; rating di bawah khusus saat membela{" "}
                <span className="font-bold text-foreground">{teamName}</span>.
                Klik baris pemain untuk melihat statistik karier lengkap.
              </>
            )}
          </p>
        </div>

        {isOwner && (
          <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-2.5">
            {/* TOGGLE OPEN RECRUITMENT */}
            <button
              type="button"
              disabled={toggleRecruitmentMutation.isPending}
              onClick={() =>
                toggleRecruitmentMutation.mutate(!Boolean(openRecruitment))
              }
              className={`w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-2 rounded-xl font-mono text-[11px] font-bold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
                openRecruitment
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/15"
                  : "bg-subcard text-brand-muted border-border-main hover:text-foreground"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  openRecruitment
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-brand-muted"
                }`}
              />
              <span>
                {openRecruitment ? "REKRUTMEN DIBUKA" : "REKRUTMEN DITUTUP"}
              </span>
            </button>

            <div className="w-full sm:w-auto [&>button]:w-full sm:[&>button]:w-auto [&>button]:justify-center">
              <AddPlayerDialog teamId={teamId} />
            </div>
          </div>
        )}
      </div>

      {/* ANTREAN APPROVAL & UNDANGAN TERTUNDA (KHUSUS OWNER/KAPTEN) */}
      {isOwner &&
        (incomingRequests.length > 0 || sentInvitations.length > 0) &&
        (() => {
          const hasBothGroups =
            incomingRequests.length > 0 && sentInvitations.length > 0;

          return (
            <div
              className={`grid grid-cols-1 ${
                hasBothGroups ? "lg:grid-cols-2" : ""
              } gap-4`}
            >
              {/* 1. PERMINTAAN BERGABUNG DARI PEMAIN */}
              {incomingRequests.length > 0 && (
                <div className="bg-subcard border border-brand-volt/35 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-xs font-black uppercase text-brand-volt inline-flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4" />
                      PERMINTAAN BERGABUNG ({incomingRequests.length})
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-1 ${
                      !hasBothGroups ? "md:grid-cols-2" : ""
                    } gap-2.5`}
                  >
                    {incomingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="bg-card border border-border-main rounded-xl p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-subcard border border-border-main flex items-center justify-center font-mono font-black text-xs text-brand-volt overflow-hidden shrink-0">
                            {req.avatarUrl ? (
                              <img
                                src={req.avatarUrl}
                                alt={req.fullName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              (req.nickname || req.fullName)
                                .slice(0, 2)
                                .toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-bold text-foreground truncate">
                              {req.nickname || req.fullName}
                            </p>
                            <p className="text-[10px] font-mono text-brand-muted">
                              Posisi:{" "}
                              <strong className="text-foreground">
                                {req.position}
                              </strong>
                              {req.jerseyNumber
                                ? ` • Req #${req.jerseyNumber}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 font-mono text-[10px] shrink-0">
                          <button
                            type="button"
                            disabled={respondJoinMutation.isPending}
                            onClick={() =>
                              respondJoinMutation.mutate({
                                membershipId: req.id,
                                action: "REJECT",
                              })
                            }
                            className="p-2 rounded-lg bg-subcard hover:bg-red-500/10 text-brand-muted hover:text-red-500 border border-border-main cursor-pointer"
                            title="Tolak"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={respondJoinMutation.isPending}
                            onClick={() =>
                              respondJoinMutation.mutate({
                                membershipId: req.id,
                                action: "APPROVE",
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-btn-volt-bg text-btn-volt-text font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>TERIMA</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. UNDANGAN TERKIRIM KE PEMAIN */}
              {sentInvitations.length > 0 && (
                <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-xs font-black uppercase text-brand-gold inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      MENUNGGU ACC PEMAIN ({sentInvitations.length})
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-1 ${
                      !hasBothGroups ? "md:grid-cols-2" : ""
                    } gap-2`}
                  >
                    {sentInvitations.map((inv) => (
                      <div
                        key={inv.id}
                        className="bg-card border border-border-main rounded-xl p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-subcard border border-border-main flex items-center justify-center font-mono font-bold text-[11px] text-brand-gold overflow-hidden shrink-0">
                            {inv.avatarUrl ? (
                              <img
                                src={inv.avatarUrl}
                                alt={inv.fullName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              (inv.nickname || inv.fullName)
                                .slice(0, 2)
                                .toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-foreground truncate">
                              {inv.nickname || inv.fullName}
                            </p>
                            <p className="text-[10px] font-mono text-brand-muted">
                              {inv.position}
                              {inv.jerseyNumber
                                ? ` • #${inv.jerseyNumber}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-full bg-brand-gold/10 text-brand-gold border border-brand-gold/25 font-mono text-[9px] font-bold shrink-0">
                          INVITED
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

      {visiblePlayers.length === 0 ? (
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
                  <th className="py-3.5 px-3 text-center">NO. PUNGGUNG</th>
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
                {visiblePlayers.map((p) => {
                  const rating = calculatePlayerKprRating(p);
                  const isDefensive =
                    p.position === "GK" || p.position === "DF";
                  const membershipId = (p as any).teamPlayerId || p.id;
                  const isEditingThisNumber = editingMemberId === membershipId;
                  const isTogglingThisStatus =
                    togglingStatusId === membershipId;

                  const parsedDraft = Number(numberInput);
                  const isDraftConflict =
                    numberInput.trim() !== "" &&
                    Number.isInteger(parsedDraft) &&
                    takenNumbersMap.has(parsedDraft) &&
                    takenNumbersMap.get(parsedDraft) !== membershipId;

                  const playerHref = `/p/${encodeURIComponent(
                    p.nickname || p.username || p.id,
                  )}`;

                  return (
                    <tr
                      key={membershipId}
                      role="link"
                      tabIndex={0}
                      onClick={() => router.push(playerHref)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(playerHref);
                        }
                      }}
                      className={`group hover:bg-card/80 active:bg-card focus-visible:outline-none focus-visible:bg-card transition-colors cursor-pointer ${
                        !p.isActive ? "opacity-65" : ""
                      }`}
                    >
                      {/* KOLOM PEMAIN */}
                      <td className="py-3 px-3 sm:px-4 whitespace-nowrap sticky left-0 z-10 bg-subcard group-hover:bg-card transition-colors">
                        <div className="flex items-center gap-3">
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
                                  #{p.number ?? "-"}
                                </span>
                              )}
                            </div>

                            {p.isCaptain && (
                              <span
                                title="Team Captain"
                                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-gold text-brand-dark font-black font-mono text-[9px] flex items-center justify-center border border-subcard shadow-sm"
                              >
                                C
                              </span>
                            )}
                          </div>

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

                      {/* KOLOM NOMOR PUNGGUNG (INLINE EDITABLE UNTUK OWNER) */}
                      <td
                        className="py-3 px-3 text-center whitespace-nowrap"
                        onClick={(e) => {
                          if (isOwner) e.stopPropagation();
                        }}
                      >
                        {isOwner && isEditingThisNumber ? (
                          <form
                            onSubmit={(e) => saveEditNumber(e, membershipId)}
                            className="inline-flex flex-col items-center gap-1"
                          >
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={99}
                                autoFocus
                                value={numberInput}
                                onChange={(e) => setNumberInput(e.target.value)}
                                placeholder="1-99"
                                className={`w-14 px-2 py-1 rounded-lg bg-background border text-center font-mono font-black text-xs text-foreground outline-none ${
                                  isDraftConflict
                                    ? "border-red-500 text-red-500"
                                    : "border-brand-volt"
                                }`}
                              />
                              <button
                                type="submit"
                                disabled={
                                  updateMemberMutation.isPending ||
                                  isDraftConflict
                                }
                                className="p-1.5 rounded-lg bg-btn-volt-bg text-btn-volt-text disabled:opacity-40 cursor-pointer"
                                title="Simpan Nomor"
                              >
                                {updateMemberMutation.isPending ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Check className="w-3 h-3" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditNumber}
                                className="p-1.5 rounded-lg bg-card border border-border-main text-brand-muted hover:text-foreground cursor-pointer"
                                title="Batal"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            {isDraftConflict && (
                              <span className="text-[9px] text-red-500 font-bold">
                                Nomor dipakai!
                              </span>
                            )}
                          </form>
                        ) : isOwner ? (
                          <button
                            type="button"
                            onClick={(e) =>
                              startEditNumber(e, membershipId, p.number)
                            }
                            title="Klik untuk ubah nomor punggung"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background hover:bg-card border border-border-main hover:border-brand-volt/50 font-mono font-black text-xs text-foreground tabular-nums transition-colors cursor-pointer"
                          >
                            <span>#{p.number ?? "-"}</span>
                            <Pencil className="w-2.5 h-2.5 text-brand-muted" />
                          </button>
                        ) : (
                          <span className="font-mono font-black text-xs text-foreground tabular-nums">
                            #{p.number ?? "-"}
                          </span>
                        )}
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

                      {/* STATUS (TOGGLEABLE UNTUK OWNER) & CHEVRON */}
                      <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-2">
                          {isOwner ? (
                            <button
                              type="button"
                              disabled={isTogglingThisStatus}
                              onClick={(e) =>
                                handleToggleActiveStatus(
                                  e,
                                  membershipId,
                                  p.isActive,
                                )
                              }
                              title={
                                p.isActive
                                  ? "Klik untuk nonaktifkan pemain sementara"
                                  : "Klik untuk aktifkan kembali pemain"
                              }
                              className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold border inline-flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50 ${
                                p.isActive
                                  ? "bg-green-500/10 hover:bg-red-500/10 text-green-600 dark:text-green-400 hover:text-red-500 border-green-500/25 hover:border-red-500/30"
                                  : "bg-card hover:bg-emerald-500/10 text-brand-muted hover:text-emerald-500 border-border-main hover:border-emerald-500/30"
                              }`}
                            >
                              {isTogglingThisStatus ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Power className="w-3 h-3" />
                              )}
                              <span>{p.isActive ? "AKTIF" : "NONAKTIF"}</span>
                            </button>
                          ) : (
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                                p.isActive
                                  ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                                  : "bg-card text-brand-muted border-border-main"
                              }`}
                            >
                              {p.isActive ? "AKTIF" : "NONAKTIF"}
                            </span>
                          )}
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
