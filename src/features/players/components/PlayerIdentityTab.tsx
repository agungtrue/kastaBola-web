"use client";

import React from "react";
import { Globe, Shield, Star } from "lucide-react";
import {
  DominantFoot,
  PlayerPosition,
} from "@/features/players/api/playersApi";

export interface PlayerActiveTeamOption {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  jerseyNumber?: number | null;
  role?: string;
  isPrimary?: boolean;
}

export interface PlayerIdentityFormValues {
  fullName: string;
  nickname: string;
  position: PlayerPosition;
  dominantFoot: DominantFoot;
  primaryTeamId: string;
  jerseyNumber: string;
  city: string;
  instagram: string;
  tiktok: string;
  bio: string;
}

interface PlayerIdentityTabProps {
  value: PlayerIdentityFormValues;
  onChange: (next: PlayerIdentityFormValues) => void;
  activeTeams?: PlayerActiveTeamOption[];
}

export function PlayerIdentityTab({
  value,
  onChange,
  activeTeams = [],
}: PlayerIdentityTabProps) {
  const handleSelectPrimaryTeam = (teamId: string) => {
    const matchedTeam = activeTeams.find((t) => t.id === teamId);
    onChange({
      ...value,
      primaryTeamId: teamId,
      jerseyNumber:
        matchedTeam?.jerseyNumber != null
          ? String(matchedTeam.jerseyNumber)
          : "",
    });
  };

  return (
    <div className="space-y-5 font-mono text-xs">
      {/* SECTION TIM UTAMA (MOBILE-FIRST CARDS) */}
      <div className="bg-subcard/70 border border-border-main rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <label className="text-brand-volt font-black uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
            <span>TIM UTAMA (PROFIL PUBLIK)</span>
          </label>
          <span className="text-[10px] text-brand-muted">
            {activeTeams.length} TIM AKTIF
          </span>
        </div>

        {activeTeams.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {activeTeams.map((team) => {
                const isSelected = value.primaryTeamId === team.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => handleSelectPrimaryTeam(team.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                      isSelected
                        ? "bg-brand-volt/10 border-brand-volt ring-1 ring-brand-volt/40"
                        : "bg-card border-border-main hover:border-brand-volt/40"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-background border border-border-main flex items-center justify-center overflow-hidden shrink-0">
                      {team.logoUrl ? (
                        <img
                          src={team.logoUrl}
                          alt={team.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Shield className="w-4 h-4 text-brand-gold" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-black uppercase truncate ${
                          isSelected ? "text-brand-volt" : "text-foreground"
                        }`}
                      >
                        {team.name}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-brand-muted mt-0.5">
                        {team.jerseyNumber != null && (
                          <span className="font-bold text-foreground/80">
                            #{team.jerseyNumber}
                          </span>
                        )}
                        {team.jerseyNumber != null && team.role && (
                          <span>•</span>
                        )}
                        {team.role && <span>{team.role}</span>}
                      </div>
                    </div>

                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "border-brand-volt bg-brand-volt"
                          : "border-border-main bg-subcard"
                      }`}
                    >
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-btn-volt-text" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-brand-muted leading-relaxed">
              Klub terpilih akan ditampilkan sebagai identitas tim utama dan
              nomor punggung pada halaman publikmu.
            </p>
          </>
        ) : (
          <p className="text-[11px] text-brand-muted leading-relaxed">
            Kamu belum tergabung di tim resmi aktif mana pun. Gabung ke klub
            untuk menampilkan lencana tim di profil publik.
          </p>
        )}
      </div>

      {/* FORM IDENTITAS DASAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block text-[11px]">
            NAMA LENGKAP PEMAIN
          </label>
          <input
            type="text"
            required
            value={value.fullName}
            onChange={(e) => onChange({ ...value, fullName: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl px-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block text-[11px]">
            USERNAME / NICKNAME
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted">
              @
            </span>
            <input
              type="text"
              required
              value={value.nickname}
              onChange={(e) => onChange({ ...value, nickname: e.target.value })}
              className="w-full bg-subcard border border-border-main rounded-xl pl-8 pr-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block text-[11px]">
            PREFERENSI POSISI
          </label>
          <select
            value={value.position}
            onChange={(e) =>
              onChange({
                ...value,
                position: e.target.value as PlayerPosition,
              })
            }
            className="w-full bg-subcard border border-border-main rounded-xl px-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          >
            <option value="FW">FW (FORWARD / STRIKER / WINGER)</option>
            <option value="MF">MF (MIDFIELDER)</option>
            <option value="DF">DF (DEFENDER)</option>
            <option value="GK">GK (GOALKEEPER)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block text-[11px]">
            KUAT KAKI
          </label>
          <select
            value={value.dominantFoot}
            onChange={(e) =>
              onChange({
                ...value,
                dominantFoot: e.target.value as DominantFoot,
              })
            }
            className="w-full bg-subcard border border-border-main rounded-xl px-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          >
            <option value="RIGHT">KANAN (RIGHT-FOOTED)</option>
            <option value="LEFT">KIRI (LEFT-FOOTED)</option>
            <option value="BOTH">KEDUA KAKI (BOTH)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center justify-between text-[11px]">
            <span>NOMOR PUNGGUNG TIM</span>
            <span className="text-[10px] text-brand-gold">ROSTER TIM</span>
          </label>
          <input
            type="text"
            disabled
            value={value.jerseyNumber ? `#${value.jerseyNumber}` : "-"}
            className="w-full bg-subcard/60 border border-border-main rounded-xl px-3.5 py-3 text-sm sm:text-xs text-brand-muted cursor-not-allowed focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block text-[11px]">
            DOMISILI / KOTA
          </label>
          <input
            type="text"
            placeholder="Contoh: Bekasi"
            value={value.city}
            onChange={(e) => onChange({ ...value, city: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl px-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          />
        </div>
      </div>

      {/* SOSIAL MEDIA SECTION */}
      <div className="pt-4 border-t border-border-main space-y-3">
        <span className="text-brand-volt font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          SOSIAL MEDIA PEMAIN
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <div className="space-y-1.5">
            <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1 text-[11px]">
              <Globe className="w-3 h-3 text-brand-gold" /> INSTAGRAM USERNAME
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted">
                @
              </span>
              <input
                type="text"
                placeholder="username"
                value={value.instagram}
                onChange={(e) =>
                  onChange({ ...value, instagram: e.target.value })
                }
                className="w-full bg-subcard border border-border-main rounded-xl pl-8 pr-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1 text-[11px]">
              <Globe className="w-3 h-3 text-brand-volt" /> TIKTOK USERNAME
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted">
                @
              </span>
              <input
                type="text"
                placeholder="username"
                value={value.tiktok}
                onChange={(e) =>
                  onChange({ ...value, tiktok: e.target.value })
                }
                className="w-full bg-subcard border border-border-main rounded-xl pl-8 pr-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* BIO */}
      <div className="space-y-1.5">
        <label className="text-brand-muted font-bold uppercase tracking-wider block text-[11px]">
          BIO PRIBADI / DESKRIPSI PEMAIN
        </label>
        <textarea
          rows={3}
          placeholder="Ceritakan gaya bermain, posisi favorit, atau catatan singkatmu..."
          value={value.bio}
          onChange={(e) => onChange({ ...value, bio: e.target.value })}
          className="w-full bg-subcard border border-border-main rounded-xl px-3.5 py-3 text-sm sm:text-xs text-foreground focus:outline-none focus:border-brand-volt transition-colors resize-none"
        />
      </div>
    </div>
  );
}