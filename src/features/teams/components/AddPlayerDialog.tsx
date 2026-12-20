"use client";

import React, { useState, useEffect } from "react";
import { useAddPlayer } from "../hooks/useTeams";
import { teamsApi } from "../api/teamsApi";
import {
  UserPlus,
  X,
  Loader2,
  AlertCircle,
  Search,
  CheckCircle2,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { SmartInput } from "@/components/common/SmartInput";

interface AddPlayerDialogProps {
  teamId: string;
}

interface FoundPlayer {
  id: string;
  fullName: string;
  nickname?: string | null;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  preferredPosition?: string | null;
  activeTeamsCount: number;
  canJoinTeam: boolean;
}

export const AddPlayerDialog: React.FC<AddPlayerDialogProps> = ({ teamId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const addPlayerMutation = useAddPlayer(teamId);

  // Search & Autocomplete State
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchResults, setSearchResults] = useState<FoundPlayer[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<FoundPlayer | null>(
    null,
  );

  // Form State
  const [form, setForm] = useState({
    jerseyNumber: 10,
    position: "MF",
    role: "PLAYER" as "CAPTAIN" | "PLAYER",
  });

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery("");
    setSearchError("");
    setSearchResults([]);
    setHasSearched(false);
    setSelectedPlayer(null);
    setForm({ jerseyNumber: 10, position: "MF", role: "PLAYER" });
  };

  // Debounced Autocomplete Search (350ms)
  useEffect(() => {
    const trimmed = searchQuery.trim();

    if (!isOpen || selectedPlayer) return;

    if (trimmed.length < 3) {
      setSearchResults([]);
      setSearchError("");
      setHasSearched(false);
      return;
    }

    let isCancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError("");

      try {
        const res = await teamsApi.searchPlayer(trimmed);
        if (isCancelled) return;

        // Antisipasi jika backend mengembalikan array langsung atau terbungkus { data: [...] }
        const list: FoundPlayer[] = Array.isArray(res)
          ? res
          : Array.isArray((res as any)?.data)
            ? (res as any).data
            : res
              ? [res]
              : [];

        setSearchResults(list);
        setHasSearched(true);
      } catch (err: any) {
        if (isCancelled) return;
        setSearchResults([]);
        setHasSearched(true);
        setSearchError(
          err?.response?.data?.message ||
            err?.response?.data?.errors ||
            "Gagal mencari akun pemain.",
        );
      } finally {
        if (!isCancelled) setIsSearching(false);
      }
    }, 350);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, isOpen, selectedPlayer]);

  const handleSelectPlayer = (player: FoundPlayer) => {
    setSelectedPlayer(player);
    setSearchResults([]);
    setHasSearched(false);
    setSearchError("");
    if (player.preferredPosition) {
      setForm((prev) => ({
        ...prev,
        position: player.preferredPosition || "MF",
      }));
    }
  };

  const handleResetSelection = () => {
    setSelectedPlayer(null);
    setSearchResults([]);
    setHasSearched(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer || !selectedPlayer.canJoinTeam) return;

    // PENTING: Jangan kirim selectedPlayer.email/phone karena sudah di-masking (ag***@...).
    // Kirim nickname asli atau id/query mentah jika user mengetik email/no HP lengkap.
    const validIdentifier =
      selectedPlayer.nickname || searchQuery.trim() || selectedPlayer.id;

    addPlayerMutation.mutate(
      {
        identifier: validIdentifier,
        jerseyNumber: Number(form.jerseyNumber),
        position: form.position,
        isCaptain: form.role === "CAPTAIN",
      },
      {
        onSuccess: () => {
          handleClose();
        },
      },
    );
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-subcard border border-brand-volt/30 text-brand-volt hover:bg-btn-volt-bg hover:text-btn-volt-text font-black px-5 py-3 rounded-xl uppercase tracking-wider text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-md"
      >
        <UserPlus className="w-4 h-4" />
        <span>TAMBAH ROSTER PEMAIN</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-card border border-border-main rounded-3xl w-full max-w-md p-6 relative text-foreground space-y-5 shadow-2xl font-sans max-h-[90vh] overflow-y-auto">
            {/* CLOSE BUTTON */}
            <button
              onClick={handleClose}
              className="absolute top-5 right-5 text-brand-muted hover:text-foreground bg-subcard p-2 rounded-xl border border-border-main transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* HEADER */}
            <div className="font-mono pr-8">
              <span className="text-brand-gold text-[10px] font-bold uppercase tracking-widest bg-brand-gold/10 px-3 py-1 rounded-full border border-brand-gold/20">
                Tambahkan Pemain
              </span>
              <h2 className="text-xl font-black uppercase tracking-tight mt-2 text-foreground font-sans">
                CARI & UNDANG PEMAIN
              </h2>
              <p className="text-xs text-brand-muted mt-1">
                Cari lewat{" "}
                <span className="text-foreground font-bold">@nickname</span>{" "}
                (min. 3 huruf), atau masukkan email / nomor WA lengkap.
              </p>
            </div>

            {/* TAHAP 1: INPUT SEARCH AUTOCOMPLETE */}
            {!selectedPlayer && (
              <div className="space-y-3 font-mono text-xs relative">
                <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
                  1. Cari Akun Pemain
                </label>

                <div className="relative">
                  <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Ketik @nickname, email, atau 0812..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-subcard border border-border-main rounded-xl pl-10 pr-10 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin text-brand-volt absolute right-3.5 top-1/2 -translate-y-1/2" />
                  ) : searchQuery ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchResults([]);
                        setHasSearched(false);
                      }}
                      className="text-brand-muted hover:text-foreground absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>

                {/* HINT MINIMAL KARAKTER */}
                {searchQuery.trim().length > 0 &&
                  searchQuery.trim().length < 3 && (
                    <p className="text-[11px] text-brand-muted">
                      Ketik minimal 3 karakter untuk mulai mencari...
                    </p>
                  )}

                {/* AUTOCOMPLETE CANDIDATE LIST */}
                {searchResults.length > 0 && (
                  <div className="bg-subcard border border-border-main rounded-2xl divide-y divide-border-main overflow-hidden max-h-64 overflow-y-auto shadow-lg">
                    {searchResults.map((player) => (
                      <button
                        key={player.id}
                        type="button"
                        disabled={!player.canJoinTeam}
                        onClick={() => handleSelectPlayer(player)}
                        className="w-full p-3.5 text-left flex items-center justify-between gap-3 hover:bg-card/80 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-card border border-border-main flex items-center justify-center font-bold text-brand-volt overflow-hidden shrink-0">
                            {player.avatarUrl ? (
                              <img
                                src={player.avatarUrl}
                                alt={player.fullName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              (player.nickname || player.fullName)
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="font-sans font-bold text-sm text-foreground truncate flex items-center gap-1.5">
                              <span>
                                {player.nickname
                                  ? `@${player.nickname}`
                                  : player.fullName}
                              </span>
                              {player.preferredPosition && (
                                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-brand-volt/10 text-brand-volt border border-brand-volt/20">
                                  {player.preferredPosition}
                                </span>
                              )}
                            </div>

                            <div className="text-[11px] text-brand-muted truncate">
                              {player.nickname ? player.fullName : null}
                              {(player.email || player.phone) && (
                                <span className="opacity-80">
                                  {player.nickname ? " • " : ""}
                                  {player.email || player.phone}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          {player.canJoinTeam ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-brand-volt/10 text-brand-volt border border-brand-volt/30 group-hover:bg-btn-volt-bg group-hover:text-btn-volt-text transition-colors">
                              Pilih ({player.activeTeamsCount}/3)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-red-500 dark:text-red-400 bg-red-500/10 px-2 py-1 rounded border border-red-500/20">
                              FULL 3/3
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* EMPTY STATE SETELAH SEARCH */}
                {!isSearching &&
                  hasSearched &&
                  searchResults.length === 0 &&
                  !searchError && (
                    <div className="bg-subcard/60 border border-border-main rounded-2xl p-4 text-center space-y-1">
                      <p className="text-xs font-bold text-foreground">
                        Pemain tidak ditemukan
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        Coba cek ejaan nickname, atau masukkan alamat email /
                        nomor WA lengkap pemain.
                      </p>
                    </div>
                  )}
              </div>
            )}

            {/* SEARCH ERROR ALERT */}
            {searchError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 p-3.5 rounded-2xl text-xs font-mono flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{searchError}</span>
              </div>
            )}

            {/* MUTATION ERROR ALERT */}
            {addPlayerMutation.isError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 p-3.5 rounded-2xl text-xs font-mono flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {(addPlayerMutation.error as any)?.response?.data?.errors ||
                    (addPlayerMutation.error as any)?.response?.data?.message ||
                    "Gagal menambahkan pemain."}
                </span>
              </div>
            )}

            {/* TAHAP 2: SELECTED PLAYER PREVIEW & ROSTER FORM */}
            {selectedPlayer && (
              <form
                onSubmit={handleSubmit}
                className="space-y-5 animate-fade-in border-t border-border-main pt-4"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="text-xs font-bold text-brand-gold uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" />
                    <span>Pemain Terpilih</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetSelection}
                    className="text-[11px] text-brand-muted hover:text-brand-volt underline cursor-pointer"
                  >
                    Ganti Pemain
                  </button>
                </div>

                {/* PREVIEW CARD PEMAIN */}
                <div className="bg-subcard border border-brand-volt/30 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-card border border-border-main flex items-center justify-center font-mono font-bold text-brand-volt overflow-hidden shrink-0">
                      {selectedPlayer.avatarUrl ? (
                        <img
                          src={selectedPlayer.avatarUrl}
                          alt={selectedPlayer.fullName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (selectedPlayer.nickname || selectedPlayer.fullName)
                          .charAt(0)
                          .toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-foreground truncate flex items-center gap-1.5">
                        <span>{selectedPlayer.fullName}</span>
                        {selectedPlayer.nickname && (
                          <span className="text-brand-volt text-xs font-mono font-normal">
                            @{selectedPlayer.nickname}
                          </span>
                        )}
                      </div>
                      {(selectedPlayer.email || selectedPlayer.phone) && (
                        <span className="text-[10px] font-mono text-brand-muted block truncate">
                          {selectedPlayer.email || selectedPlayer.phone}
                        </span>
                      )}
                      <span className="text-[9px] font-mono text-brand-gold block mt-0.5">
                        STATUS: {selectedPlayer.activeTeamsCount}/3 TIM AKTIF
                      </span>
                    </div>
                  </div>

                  {selectedPlayer.canJoinTeam ? (
                    <span
                      className="p-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 shrink-0"
                      title="Dapat Bergabung"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-red-500 dark:text-red-400 bg-red-500/10 px-2 py-1 rounded border border-red-500/20 shrink-0">
                      KUOTA FULL
                    </span>
                  )}
                </div>

                {/* FORM ROSTER ATTR */}
                {selectedPlayer.canJoinTeam && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                          No. Punggung
                        </label>
                        <SmartInput
                          type="number"
                          min={1}
                          max={99}
                          required
                          value={form.jerseyNumber}
                          onValueChange={(val: number) =>
                            setForm({
                              ...form,
                              jerseyNumber: val,
                            })
                          }
                          className="w-full bg-subcard border border-border-main rounded-xl p-3 font-mono text-xs font-bold text-brand-volt focus:outline-none focus:border-brand-volt transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                          Posisi Utama
                        </label>
                        <select
                          value={form.position}
                          onChange={(e) =>
                            setForm({ ...form, position: e.target.value })
                          }
                          className="w-full bg-subcard border border-border-main rounded-xl p-3 font-mono text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
                        >
                          <option value="GK">GK (Kiper)</option>
                          <option value="DF">DF (Bek)</option>
                          <option value="MF">MF (Gelandang)</option>
                          <option value="FW">FW (Penyerang)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                        Peran di Tim
                      </label>
                      <div className="flex gap-3">
                        {(["PLAYER", "CAPTAIN"] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setForm({ ...form, role: r })}
                            className={`flex-1 py-2.5 rounded-xl font-mono text-xs font-bold cursor-pointer transition-colors ${
                              form.role === r
                                ? "bg-btn-volt-bg text-btn-volt-text"
                                : "bg-subcard text-brand-muted border border-border-main hover:text-foreground"
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* FOOTER ACTIONS */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-main font-mono">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2.5 rounded-xl border border-border-main text-brand-muted font-bold text-xs uppercase hover:text-foreground hover:bg-subcard transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={
                      addPlayerMutation.isPending || !selectedPlayer.canJoinTeam
                    }
                    className="bg-btn-volt-bg text-btn-volt-text font-black px-6 py-2.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-brand-volt/20 disabled:opacity-50 cursor-pointer"
                  >
                    {addPlayerMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Tambahkan Ke Tim ➔"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
