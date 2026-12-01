'use client';

import React, { useState } from 'react';
import { useAddPlayer } from '../hooks/useTeams';
import { teamsApi } from '../api/teamsApi';
import { UserPlus, X, Loader2, AlertCircle, Search, CheckCircle2, ShieldAlert } from 'lucide-react';

interface AddPlayerDialogProps {
  teamId: string;
}

interface FoundPlayer {
  id: string;
  fullName: string;
  nickname?: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  preferredPosition?: string;
  activeTeamsCount: number;
  canJoinTeam: boolean;
}

export const AddPlayerDialog: React.FC<AddPlayerDialogProps> = ({ teamId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const addPlayerMutation = useAddPlayer(teamId);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [foundPlayer, setFoundPlayer] = useState<FoundPlayer | null>(null);

  // Form State
  const [form, setForm] = useState({
    jerseyNumber: 10,
    position: 'MF',
    role: 'PLAYER' as 'CAPTAIN' | 'PLAYER',
  });

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery('');
    setSearchError('');
    setFoundPlayer(null);
    setForm({ jerseyNumber: 10, position: 'MF', role: 'PLAYER' });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError('');
    setFoundPlayer(null);

    try {
      const data = await teamsApi.searchPlayer(searchQuery.trim());
      setFoundPlayer(data);
      if (data.preferredPosition) {
        setForm((prev) => ({ ...prev, position: data.preferredPosition || 'MF' }));
      }
    } catch (err: any) {
      setSearchError(
        err?.response?.data?.errors || 'Akun pemain tidak ditemukan. Pastikan pemain sudah terdaftar di Kastabola.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundPlayer || !foundPlayer.canJoinTeam) return;

    addPlayerMutation.mutate(
      {
        identifier: searchQuery.trim(),
        jerseyNumber: Number(form.jerseyNumber),
        position: form.position,
        isCaptain: form.role === 'CAPTAIN',
      },
      {
        onSuccess: () => {
          handleClose();
        },
      }
    );
  };
  // console.log({ addPlayerMutation })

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
          <div className="bg-card border border-border-main rounded-3xl w-full max-w-md p-6 relative text-foreground space-y-5 shadow-2xl font-sans">
            {/* CLOSE BUTTON */}
            <button
              onClick={handleClose}
              className="absolute top-5 right-5 text-brand-muted hover:text-foreground bg-subcard p-2 rounded-xl border border-border-main transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* HEADER */}
            <div className="font-mono">
              <span className="text-brand-gold text-[10px] font-bold uppercase tracking-widest bg-brand-gold/10 px-3 py-1 rounded-full border border-brand-gold/20">
                Tambahkan Pemain
              </span>
              <h2 className="text-xl font-black uppercase tracking-tight mt-2 text-foreground font-sans">
                CARI & UNDANG PEMAIN
              </h2>
              <p className="text-xs text-brand-muted mt-1">
                Pemain harus sudah memiliki akun terdaftar di Kastabola.
              </p>
            </div>

            {/* TAHAP 1: FORM SEARCH PLAYER */}
            <form onSubmit={handleSearch} className="space-y-3 font-mono text-xs">
              <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
                1. Cari Akun Pemain (Email / No. HP)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="pemain@kastabola.com / 0812..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-subcard border border-border-main rounded-xl px-3.5 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
                <button
                  type="submit"
                  disabled={isSearching}
                  className="bg-btn-volt-bg text-btn-volt-text font-black px-4 py-3 rounded-xl uppercase tracking-wider hover:opacity-90 transition-opacity flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 stroke-[3]" />}
                </button>
              </div>
            </form>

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
                  {(addPlayerMutation.error as any)?.response?.data?.errors || (addPlayerMutation.error as any)?.response?.data?.message ||
                    'Gagal menambahkan pemain.'}
                </span>
              </div>
            )}

            {/* TAHAP 2: PLAYER PREVIEW & ROSTER FORM */}
            {foundPlayer && (
              <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in border-t border-border-main pt-4">
                {/* PREVIEW CARD PEMAIN TERDAPAT */}
                <div className="bg-subcard border border-border-main rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-card border border-border-main flex items-center justify-center font-mono font-bold text-brand-volt overflow-hidden">
                      {foundPlayer.avatarUrl ? (
                        <img src={foundPlayer.avatarUrl} alt={foundPlayer.fullName} className="w-full h-full object-cover" />
                      ) : (
                        foundPlayer.fullName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                        {foundPlayer.fullName}
                        {foundPlayer.nickname && <span className="text-brand-muted text-xs font-normal">({foundPlayer.nickname})</span>}
                      </div>
                      <span className="text-[10px] font-mono text-brand-muted block">{foundPlayer.email}</span>
                      <span className="text-[9px] font-mono text-brand-gold block mt-0.5">
                        STATUS: {foundPlayer.activeTeamsCount}/3 TIM AKTIF
                      </span>
                    </div>
                  </div>

                  {foundPlayer.canJoinTeam ? (
                    <span className="p-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400" title="Dapat Bergabung">
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-red-500 dark:text-red-400 bg-red-500/10 px-2 py-1 rounded border border-red-500/20">
                      KUOTA FULL
                    </span>
                  )}
                </div>

                {!foundPlayer.canJoinTeam && (
                  <p className="text-red-500 dark:text-red-400 text-[11px] font-mono">
                    ⚠️ Pemain ini telah mencapai batas maksimal (3 tim aktif) dan tidak dapat ditambahkan ke tim baru.
                  </p>
                )}

                {/* FORM ROSTER ATTR (JIKA CAN JOIN) */}
                {foundPlayer.canJoinTeam && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                          No. Punggung
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          required
                          value={form.jerseyNumber}
                          onChange={(e) => setForm({ ...form, jerseyNumber: Number(e.target.value) })}
                          className="w-full bg-subcard border border-border-main rounded-xl p-3 font-mono text-xs font-bold text-brand-volt focus:outline-none focus:border-brand-volt transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                          Posisi Utama
                        </label>
                        <select
                          value={form.position}
                          onChange={(e) => setForm({ ...form, position: e.target.value })}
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
                        {(['PLAYER', 'CAPTAIN'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setForm({ ...form, role: r })}
                            className={`flex-1 py-2.5 rounded-xl font-mono text-xs font-bold cursor-pointer transition-colors ${
                              form.role === r
                                ? 'bg-btn-volt-bg text-btn-volt-text'
                                : 'bg-subcard text-brand-muted border border-border-main hover:text-foreground'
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
                    disabled={addPlayerMutation.isPending || !foundPlayer.canJoinTeam}
                    className="bg-btn-volt-bg text-btn-volt-text font-black px-6 py-2.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-brand-volt/20 disabled:opacity-50 cursor-pointer"
                  >
                    {addPlayerMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Tambahkan Ke Tim ➔'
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