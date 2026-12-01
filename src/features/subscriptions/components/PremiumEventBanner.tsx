"use client";

import React from "react";
import Link from "next/link";
import { Crown, ArrowUpRight, Lock } from "lucide-react";

interface PremiumEventBannerProps {
  featureName?: string;
  description?: string;
  pricingHref?: string;
  ctaLabel?: string;
}

export function PremiumEventBanner({
  featureName = "Generator Jadwal & Bagan Pertandingan",
  description = "Fitur ini termasuk dalam paket Premium Event KastaBola. Aktifkan paket PPE atau Monthly Pass untuk membuka akses penuh ke penjadwalan otomatis, klasemen, operasional laga, dan final draw.",
  pricingHref = "/pricing",
  ctaLabel = "LIHAT PAKET & HARGA",
}: PremiumEventBannerProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-brand-volt/15 via-card to-brand-gold/15 border border-brand-volt/40 rounded-2xl p-5 sm:p-6 shadow-xl font-mono">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-volt/15 border border-brand-volt/40 text-brand-volt flex items-center justify-center shrink-0 mt-0.5">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="font-sans font-black text-base sm:text-lg text-foreground uppercase tracking-tight">
              {featureName}
            </h4>
            <p className="text-[11px] sm:text-xs text-brand-muted leading-relaxed max-w-2xl">
              {description}
            </p>
          </div>
        </div>

        <Link
          href={pricingHref}
          className="w-full md:w-auto shrink-0 bg-btn-volt-bg text-btn-volt-text font-black px-5 py-3 rounded-xl uppercase text-xs inline-flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-brand-volt/15"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
        </Link>
      </div>
    </div>
  );
}