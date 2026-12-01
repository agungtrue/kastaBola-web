'use client';

import React, { useState } from 'react';
import { useCreateTeam } from '../hooks/useTeams';
import { Plus, X, Loader2 } from 'lucide-react';

interface CreateTeamDialogProps {
  onSuccess?: (publicSlug: string) => void;
}

export const CreateTeamDialog: React.FC<CreateTeamDialogProps> = ({ onSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);
  const createMutation = useCreateTeam();

  const [form, setForm] = useState({
    name: '',
    homeground: 'Jakarta',
    shortCode: '',
    establishedYear: '',
    captainPhone: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;

    createMutation.mutate(form, {
      onSuccess: (newTeam) => {
        setIsOpen(false);
        setForm({ name: '', homeground: 'Jakarta', establishedYear: '', shortCode: '', captainPhone: '' });
        if (onSuccess) onSuccess(newTeam?.publicSlug);
      },
    });
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-btn-volt-bg text-btn-volt-text font-black px-6 py-3.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[3]" />
        <span>BUAT TIM BARU</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4 transition-colors">
          <div className="bg-card border border-border-main rounded-3xl w-full max-w-lg p-6 md:p-8 relative text-foreground space-y-6 shadow-2xl">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 text-brand-muted hover:text-foreground bg-subcard p-2 rounded-xl border border-border-main transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight mt-2 text-foreground">
                REGISTRASI TIM BARU
              </h2>
              <p className="text-xs font-mono text-brand-muted mt-1">
                Daftarkan profil tim untuk mengikuti Mini League, Sparing, dan Open Match.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-brand-gold uppercase tracking-wider block">
                  Nama Tim / Klub
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kastabola FC"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 font-semibold text-xs text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                  Singkatan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: AFC"
                  value={form.shortCode}
                  onChange={(e) => setForm({ ...form, shortCode: e.target.value })}
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 font-semibold text-xs text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                  Kota / Homebase
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jakarta Selatan"
                  value={form.homeground}
                  onChange={(e) => setForm({ ...form, homeground: e.target.value })}
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 font-mono text-xs text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
                  Sejak Tahun
                </label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 2026"
                  value={form.establishedYear}
                  onChange={(e) => setForm({ ...form, establishedYear: e.target.value })}
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 font-mono text-xs text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border-main">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-3 rounded-xl border border-border-main text-brand-muted font-bold text-xs uppercase hover:text-foreground hover:bg-subcard transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-btn-volt-bg text-btn-volt-text font-black px-8 py-3.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-brand-volt/20 disabled:opacity-50 cursor-pointer"
                >
                  {createMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin text-btn-volt-text" />
                  ) : (
                    'SIMPAN & BUAT TIM ➔'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};