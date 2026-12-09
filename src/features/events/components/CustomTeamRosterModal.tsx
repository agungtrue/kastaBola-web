"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Search,
  UserPlus,
  Trash2,
  Users,
  Zap,
  Loader2,
  Shirt,
} from "lucide-react";
import { PlayerSearchItem } from "../api/manageEventApi";
import {
  useSearchPlayersForRoster,
  useTeamRoster,
  useCustomTeamRosterMutations,
} from "../hooks/useManageEvent";

interface CustomTeamRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamId: string;
  teamName: string;
  isCustom?: boolean;
}

export default function CustomTeamRosterModal({
  isOpen,
  onClose,
  teamId,
  teamName,
  isCustom,
}: CustomTeamRosterModalProps) {
  const [playerQuery, setPlayerQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerSearchItem | null>(
    null,
  );
  const [jerseyNumber, setJerseyNumber] = useState("");
  const [position, setPosition] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(playerQuery), 300);
    return () => clearTimeout(timer);
  }, [playerQuery]);

  // Reset form saat modal ditutup/ganti tim
  useEffect(() => {
    if (!isOpen) {
      setPlayerQuery("");
      setDebouncedQuery("");
      setSelectedPlayer(null);
      setJerseyNumber("");
      setPosition("");
    }
  }, [isOpen, teamId]);

  const { data: roster = [], isLoading: isRosterLoading } = useTeamRoster(
    isOpen ? teamId : null,
  );

  const { data: searchResults = [], isFetching: isSearching } =
    useSearchPlayersForRoster(
      debouncedQuery,
      isOpen && !selectedPlayer && debouncedQuery.trim().length >= 2,
    );

  const { addPlayerMutation, removePlayerMutation } =
    useCustomTeamRosterMutations(teamId);

  if (!isOpen) return null;

  const existingPlayerIds = new Set(roster.map((m) => m.playerId));

  const handleSelectPlayer = (player: PlayerSearchItem) => {
    setSelectedPlayer(player);
    setPlayerQuery(player.fullName);
    setPosition(player.position || "");
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;

    addPlayerMutation.mutate(
      {
        playerId: selectedPlayer.id,
        jerseyNumber: jerseyNumber.trim() || undefined,
        position: position.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSelectedPlayer(null);
          setPlayerQuery("");
          setJerseyNumber("");
          setPosition("");
        },
      },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 font-mono select-none overflow-y-auto">
      <div className="w-full max-w-xl bg-card border border-border-main rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xl my-8">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-4">
          <div>
            {/* <span className="text-[10px] font-bold uppercase tracking-widest text-brand-gold bg-brand-gold/10 border border-brand-gold/25 px-2.5 py-0.5 rounded-full">
              CUSTOM / TEMPORARY TEAM
            </span> */}
            <h3 className="font-black text-base sm:text-lg text-foreground uppercase mt-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-volt" /> ROSTER: {teamName}
            </h3>
            <p className="text-[11px] text-brand-muted mt-0.5">
              Tautkan akun pemain KastaBola agar statistik gol, assist & riwayat
              match tercatat di profil mereka.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-brand-muted hover:text-foreground p-1.5 rounded-xl bg-subcard border border-border-main cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* FORM TAMBAH PEMAIN */}
        <form
          onSubmit={handleAddSubmit}
          className="bg-subcard border border-border-main rounded-2xl p-4 space-y-3"
        >
          <div className="space-y-1.5 relative">
            <label className="text-[10px] font-bold text-foreground uppercase flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-brand-volt" /> CARI AKUN
              PEMAIN KASTABOLA
            </label>

            <div className="relative">
              <input
                type="text"
                placeholder="Ketik nama lengkap atau nickname pemain..."
                value={playerQuery}
                onChange={(e) => {
                  setPlayerQuery(e.target.value);
                  setSelectedPlayer(null);
                }}
                className="w-full bg-card border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-2.5 pr-9 rounded-xl text-xs outline-none transition-colors"
              />
              {isSearching && (
                <Loader2 className="w-4 h-4 text-brand-volt animate-spin absolute right-3 top-2.5" />
              )}
            </div>

            {/* DROPDOWN HASIL PENCARIAN PEMAIN */}
            {!selectedPlayer && debouncedQuery.trim().length >= 2 && (
              <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-card border border-border-main rounded-2xl overflow-hidden shadow-2xl max-h-48 overflow-y-auto">
                {searchResults.length > 0
                  ? searchResults.map((player) => {
                      const alreadyInRoster = existingPlayerIds.has(player.id);
                      return (
                        <button
                          key={player.id}
                          type="button"
                          disabled={alreadyInRoster}
                          onClick={() => handleSelectPlayer(player)}
                          className={`w-full text-left p-3 flex items-center justify-between border-b border-border-main/60 transition-colors ${
                            alreadyInRoster
                              ? "opacity-50 cursor-not-allowed bg-subcard/50"
                              : "hover:bg-subcard cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-brand-volt/15 border border-brand-volt/30 flex items-center justify-center font-bold text-[10px] text-brand-volt overflow-hidden shrink-0">
                              {player.avatarUrl ? (
                                <img
                                  src={player.avatarUrl}
                                  alt={player.fullName}
                                  className="w-full h-full object-cover object-top"
                                />
                              ) : (
                                player.fullName.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-foreground text-xs uppercase truncate">
                                {player.fullName}{" "}
                                {player.nickname ? `(${player.nickname})` : ""}
                              </p>
                              <p className="text-[10px] text-brand-muted flex items-center gap-1.5">
                                <span>{player.position || "PLAYER"}</span>
                                <span>•</span>
                                <span className="text-brand-volt font-bold flex items-center gap-0.5">
                                  <Zap className="w-2.5 h-2.5" /> {player.mmr}{" "}
                                  MMR
                                </span>
                              </p>
                            </div>
                          </div>

                          {alreadyInRoster && (
                            <span className="text-[9px] font-bold bg-subcard text-brand-muted border border-border-main px-2 py-0.5 rounded-full shrink-0">
                              SUDAH MASUK
                            </span>
                          )}
                        </button>
                      );
                    })
                  : !isSearching && (
                      <div className="p-3 text-center text-[11px] text-brand-muted">
                        Pemain tidak ditemukan.
                      </div>
                    )}
              </div>
            )}
          </div>

          {selectedPlayer && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              <div>
                <label className="text-[9px] font-bold text-brand-muted uppercase block">
                  NO. PUNGGUNG
                </label>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Contoh: 10"
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value)}
                  className="w-full bg-card border border-border-main focus:border-brand-volt text-foreground px-2.5 py-2 rounded-xl text-xs outline-none mt-1"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-brand-muted uppercase block">
                  POSISI
                </label>
                <input
                  type="text"
                  placeholder="GK / DF / MF / FW"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full bg-card border border-border-main focus:border-brand-volt text-foreground px-2.5 py-2 rounded-xl text-xs outline-none mt-1 uppercase"
                />
              </div>

              <div className="col-span-2 sm:col-span-1 flex items-end">
                <button
                  type="submit"
                  disabled={addPlayerMutation.isPending}
                  className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
                >
                  {addPlayerMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5" />
                  )}
                  <span>MASUKKAN</span>
                </button>
              </div>
            </div>
          )}
        </form>

        {/* DAFTAR ROSTER AKTIF */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">
              DAFTAR PEMAIN TERDAFTAR ({roster.length} PEMAIN)
            </span>
          </div>

          {isRosterLoading ? (
            <div className="py-8 flex items-center justify-center text-brand-volt">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : roster.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {roster.map((member) => (
                <div
                  key={member.id}
                  className="bg-subcard border border-border-main rounded-2xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-card border border-brand-volt/30 flex items-center justify-center font-black text-xs text-brand-volt shrink-0">
                      {member.jerseyNumber ? (
                        `#${member.jerseyNumber}`
                      ) : (
                        <Shirt className="w-3.5 h-3.5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-bold text-xs text-foreground uppercase truncate">
                        {member.fullName}
                      </p>
                      <p className="text-[10px] text-brand-muted">
                        {member.position || "PLAYER"} • {member.mmr} MMR
                      </p>
                    </div>
                  </div>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={() =>
                        removePlayerMutation.mutate(member.playerId)
                      }
                      disabled={removePlayerMutation.isPending}
                      className="text-brand-muted hover:text-red-500 p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      title="Hapus dari roster"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-subcard/50 border border-dashed border-border-main rounded-2xl p-6 text-center text-[11px] text-brand-muted">
              Belum ada pemain yang ditautkan ke tim custom ini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
