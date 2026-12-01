"use client";

import React, { useState } from "react";
import { Copy, Check, Link2, Phone, Shield, Calendar } from "lucide-react";
import { toast } from "sonner";
import { TeamDetailInfo } from "../types/team-detail.types";

interface TeamProfileSettingsTabProps {
  team: TeamDetailInfo;
}

export function TeamProfileSettingsTab({ team }: TeamProfileSettingsTabProps) {
  const [copiedSlug, setCopiedSlug] = useState(false);

  const handleCopyPublicUrl = () => {
    const publicUrl = `${window.location.origin}/t/${team.publicSlug}`;
    navigator.clipboard.writeText(publicUrl);
    setCopiedSlug(true);
    toast.success("URL PROFIL TIM DISALIN!");
    setTimeout(() => setCopiedSlug(false), 2000);
  };

  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl font-mono text-xs animate-fade-in">
      <div className="flex items-center justify-between border-b border-border-main pb-4">
        <div>
          <h3 className="font-black text-foreground uppercase tracking-wider text-base font-sans">
            INFORMASI & IDENTITAS KLUB
          </h3>
          <p className="text-[11px] text-brand-muted mt-0.5">
            Detail identitas resmi klub di ekosistem KastaBola.
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-subcard p-4 rounded-2xl border border-border-main space-y-1">
          <span className="text-[10px] text-brand-muted uppercase block">
            NAMA KLUB
          </span>
          <span className="font-bold text-foreground text-sm font-sans block">
            {team.name}
          </span>
        </div>

        <div className="bg-subcard p-4 rounded-2xl border border-border-main space-y-1">
          <span className="text-[10px] text-brand-muted uppercase flex items-center gap-1">
            <Shield className="w-3 h-3 text-brand-gold" /> KODE KLUB
          </span>
          <span className="font-black text-brand-gold text-sm tracking-widest block">
            {team.shortCode || team.name.slice(0, 3).toUpperCase()}
          </span>
        </div>

        <div className="bg-subcard p-4 rounded-2xl border border-border-main space-y-1">
          <span className="text-[10px] text-brand-muted uppercase block">
            HOMEBASE / VENUE
          </span>
          <span className="font-bold text-brand-volt text-sm font-sans block">
            {team.homeground || "Indonesia"}
          </span>
        </div>

        <div className="bg-subcard p-4 rounded-2xl border border-border-main space-y-1">
          <span className="text-[10px] text-brand-muted uppercase flex items-center gap-1">
            <Calendar className="w-3 h-3 text-brand-volt" /> TAHUN BERDIRI
          </span>
          <span className="font-bold text-foreground text-sm block">
            {team.establishedYear || "-"}
          </span>
        </div>

        <div className="bg-subcard p-4 rounded-2xl border border-border-main space-y-1">
          <span className="text-[10px] text-brand-muted uppercase flex items-center gap-1">
            <Phone className="w-3 h-3 text-brand-volt" /> KONTAK KAPTEN / PIC
          </span>
          <span className="font-bold text-foreground text-sm block">
            {team.captainPhone || "Terdaftar via KastaBola"}
          </span>
        </div>

        <div className="bg-subcard p-4 rounded-2xl border border-border-main flex items-center justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <span className="text-[10px] text-brand-muted uppercase flex items-center gap-1">
              <Link2 className="w-3 h-3 text-brand-volt" /> PUBLIC SLUG
            </span>
            <span className="font-bold text-foreground text-xs truncate block">
              /t/{team.publicSlug}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyPublicUrl}
            className="bg-card border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground p-2.5 rounded-xl transition-all shrink-0 cursor-pointer"
            title="Salin Tautan Profil Tim"
          >
            {copiedSlug ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-brand-volt" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}