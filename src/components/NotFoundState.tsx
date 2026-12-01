"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Home,
  ArrowLeft,
  Calendar,
  Shield,
  Users,
} from "lucide-react";

interface NotFoundStateProps {
  code?: string;
  badge?: string;
  title?: string;
  description?: string;
  backLabel?: string;
  onBack?: () => void;
  primaryHref?: string;
  primaryLabel?: string;
  showQuickLinks?: boolean;
}

export function NotFoundState({
  code = "404",
  badge = "OUT OF BOUNDS / NOT FOUND",
  title = "HALAMAN ATAU DATA TIDAK DITEMUKAN",
  description = "Tautan yang kamu tuju mungkin sudah dihapus, salah ketik, atau data pertandingan / tim / EO belum tersedia di sistem KastaBola.",
  backLabel = "KEMBALI",
  onBack,
  primaryHref = "/",
  primaryLabel = "KE BERANDA",
  showQuickLinks = true,
}: NotFoundStateProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(primaryHref);
    }
  };

  return (
    <div className="bg-background min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-5rem)] text-foreground flex items-center justify-center p-4 sm:p-8 select-none transition-colors relative overflow-hidden">
      {/* Subtle Pitch Grid Accent */}
      <div
        className="absolute inset-0 opacity-[0.06] dark:opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(var(--brand-volt) 1px, transparent 1px), linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-2xl w-full bg-card border border-border-main rounded-3xl p-6 sm:p-10 shadow-2xl relative z-10 text-center space-y-6">
        {/* Top Badge & Code */}
        <div className="space-y-3">

          <div className="font-mono font-black text-6xl sm:text-7xl tracking-tighter leading-none bg-clip-text text-transparent bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt">
            {code}
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-2.5 max-w-lg mx-auto">
          <h1 className="font-sans font-black text-xl sm:text-3xl uppercase tracking-tight text-foreground">
            {title}
          </h1>
          <p className="font-mono text-xs sm:text-sm text-brand-muted leading-relaxed">
            {description}
          </p>
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 font-mono text-xs">
          <button
            type="button"
            onClick={handleBack}
            className="w-full sm:w-auto bg-subcard hover:bg-background border border-border-main hover:border-brand-volt/40 text-foreground font-bold px-6 py-3.5 rounded-2xl uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-brand-volt" />
            <span>{backLabel}</span>
          </button>

          <Link
            href={primaryHref}
            className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black px-7 py-3.5 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all shadow-lg shadow-brand-volt/10 flex items-center justify-center gap-2"
          >
            <span>{primaryLabel}</span>
          </Link>
        </div>

        {/* Quick Navigation Pills */}
        {showQuickLinks && (
          <div className="pt-5 border-t border-border-main font-mono">
            <span className="text-[10px] text-brand-muted uppercase tracking-widest block mb-3">
              ATAU JELAJAHI HALAMAN AKTIF
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
              <Link
                href="/events"
                className="bg-subcard hover:border-brand-volt/50 border border-border-main text-foreground hover:text-brand-volt px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>EVENTS</span>
              </Link>
              <Link
                href="/teams"
                className="bg-subcard hover:border-brand-volt/50 border border-border-main text-foreground hover:text-brand-volt px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>TIM</span>
              </Link>
              <Link
                href="/eo"
                className="bg-subcard hover:border-brand-volt/50 border border-border-main text-foreground hover:text-brand-volt px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>EO</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}