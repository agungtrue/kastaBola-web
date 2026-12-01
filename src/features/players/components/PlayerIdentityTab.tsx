"use client";

import React from "react";
import { Share2, Globe } from "lucide-react";
import {
  DominantFoot,
  PlayerPosition,
} from "@/features/players/api/playersApi";

export interface PlayerIdentityFormValues {
  fullName: string;
  nickname: string;
  position: PlayerPosition;
  dominantFoot: DominantFoot;
  jerseyNumber: string;
  city: string;
  instagram: string;
  tiktok: string;
  bio: string;
}

interface PlayerIdentityTabProps {
  value: PlayerIdentityFormValues;
  onChange: (next: PlayerIdentityFormValues) => void;
}

export function PlayerIdentityTab({
  value,
  onChange,
}: PlayerIdentityTabProps) {
  return (
    <div className="space-y-5 font-mono text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block">
            NAMA LENGKAP PEMAIN
          </label>
          <input
            type="text"
            required
            value={value.fullName}
            onChange={(e) => onChange({ ...value, fullName: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block">
            USERNAME / NICKNAME
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted">
              @
            </span>
            <input
              type="text"
              required
              value={value.nickname}
              onChange={(e) => onChange({ ...value, nickname: e.target.value })}
              className="w-full bg-subcard border border-border-main rounded-xl pl-8 pr-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block">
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
            className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          >
            <option value="FW">FW (FORWARD / STRIKER / WINGER)</option>
            <option value="MF">MF (MIDFIELDER)</option>
            <option value="DF">DF (DEFENDER)</option>
            <option value="GK">GK (GOALKEEPER)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block">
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
            className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          >
            <option value="RIGHT">KANAN (RIGHT-FOOTED)</option>
            <option value="LEFT">KIRI (LEFT-FOOTED)</option>
            <option value="BOTH">KEDUA KAKI (BOTH)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center justify-between">
            <span>NOMOR PUNGGUNG TIM</span>
            <span className="text-[10px] text-brand-gold">ROSTER TIM</span>
          </label>
          <input
            type="text"
            disabled
            value={value.jerseyNumber || "-"}
            className="w-full bg-subcard/60 border border-border-main rounded-xl px-4 py-3 text-brand-muted cursor-not-allowed focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider block">
            DOMISILI / KOTA
          </label>
          <input
            type="text"
            placeholder="Contoh: Bekasi"
            value={value.city}
            onChange={(e) => onChange({ ...value, city: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          />
        </div>
      </div>

      {/* SOSIAL MEDIA SECTION */}
      <div className="pt-4 border-t border-border-main space-y-3">
        <span className="text-brand-volt font-bold uppercase tracking-wider text-xs flex items-center gap-1.5">
          SOSIAL MEDIA PEMAIN
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1">
              <Globe className="w-3 h-3 text-brand-gold" /> INSTAGRAM USERNAME
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted">
                @
              </span>
              <input
                type="text"
                placeholder="username"
                value={value.instagram}
                onChange={(e) =>
                  onChange({ ...value, instagram: e.target.value })
                }
                className="w-full bg-subcard border border-border-main rounded-xl pl-8 pr-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1">
              <Globe className="w-3 h-3 text-brand-volt" /> TIKTOK USERNAME
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted">
                @
              </span>
              <input
                type="text"
                placeholder="username"
                value={value.tiktok}
                onChange={(e) => onChange({ ...value, tiktok: e.target.value })}
                className="w-full bg-subcard border border-border-main rounded-xl pl-8 pr-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* BIO */}
      <div className="space-y-1.5">
        <label className="text-brand-muted font-bold uppercase tracking-wider block">
          BIO PRIBADI / DESKRIPSI PEMAIN
        </label>
        <textarea
          rows={3}
          placeholder="Ceritakan gaya bermain, posisi favorit, atau catatan singkatmu..."
          value={value.bio}
          onChange={(e) => onChange({ ...value, bio: e.target.value })}
          className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors resize-none"
        />
      </div>
    </div>
  );
}