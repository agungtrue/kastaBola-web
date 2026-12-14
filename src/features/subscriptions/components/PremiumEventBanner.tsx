"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Lock, Sparkles } from "lucide-react";

interface PremiumEventBannerProps {
  featureName?: string;
  description?: string;
  pricingHref?: string;
  ctaLabel?: string;
  onAction?: () => void;
  isLoading?: boolean;
  /** Sembunyikan tombol CTA jika hanya ingin menampilkan informasi status terkunci */
  infoOnly?: boolean;
}

export function PremiumEventBanner({
  featureName = "Fitur Premium Event",
  description = "Fitur ini terkunci dan hanya tersedia untuk Premium Event. Aktifkan menggunakan kuota paket aktif Anda pada tab Jadwal & Bagan, atau upgrade ke paket Pay Per Event / Monthly Pass.",
  pricingHref = "/pricing",
  ctaLabel = "LIHAT PAKET PREMIUM",
  onAction,
  isLoading = false,
  infoOnly = false,
}: PremiumEventBannerProps) {
  const isActionMode = typeof onAction === "function";

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-brand-volt/15 via-card to-brand-gold/15 border border-brand-volt/40 rounded-2xl p-5 sm:p-6 shadow-xl font-mono">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-volt/15 border border-brand-volt/40 text-brand-volt flex items-center justify-center shrink-0 mt-0.5">
            {isActionMode ? (
              <Sparkles className="w-5 h-5" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>
          <div className="space-y-1.5">
            <h4 className="font-sans font-black text-base sm:text-lg text-foreground uppercase tracking-tight">
              {featureName}
            </h4>
            <p className="text-[11px] sm:text-xs text-brand-muted leading-relaxed max-w-2xl">
              {description}
            </p>
          </div>
        </div>

        {!infoOnly &&
          (isActionMode ? (
            <button
              type="button"
              onClick={onAction}
              disabled={isLoading}
              className="w-full md:w-auto shrink-0 bg-btn-volt-bg text-btn-volt-text font-black px-5 py-3 rounded-xl uppercase text-xs inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-all shadow-lg shadow-brand-volt/15 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>MENGAKTIFKAN...</span>
                </>
              ) : (
                <>
                  <span>{ctaLabel}</span>
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          ) : (
            <Link
              href={pricingHref}
              className="w-full md:w-auto shrink-0 bg-btn-volt-bg text-btn-volt-text font-black px-5 py-3 rounded-xl uppercase text-xs inline-flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-brand-volt/15"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
          ))}
      </div>
    </div>
  );
}