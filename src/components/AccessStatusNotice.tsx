"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldAlert,
  FileQuestion,
  ArrowLeft,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";

export interface AccessNoticeProps {
  statusCode: 403 | 404;
  errorCode?: string | null;
  message?: string | null;
  onBack?: () => void;
}

interface NoticeCopy {
  badge: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  showUpgradeCta?: boolean;
}

function resolveNoticeCopy(
  statusCode: 403 | 404,
  errorCode?: string | null,
  customMessage?: string | null,
): NoticeCopy {
  if (statusCode === 404) {
    return {
      badge: "404 • NOT FOUND",
      title: "HALAMAN ATAU DATA TIDAK DITEMUKAN",
      description:
        customMessage ||
        "Data tim, event, atau halaman yang kamu cari mungkin sudah dihapus atau tautannya tidak valid.",
      primaryHref: "/",
      primaryLabel: "Kembali ke Beranda",
    };
  }

  switch (errorCode) {
    case "QUOTA_EXCEEDED":
      return {
        badge: "403 • KUOTA HABIS",
        title: "KUOTA PREMIUM EVENT SUDAH HABIS",
        description:
          customMessage ||
          "Kuota PREMIUM Event pada paket aktifmu sudah terpakai seluruhnya. Upgrade paket atau perpanjang masa aktif untuk menggelar event berikutnya.",
        primaryHref: "/pricing",
        primaryLabel: "Lihat Paket & Kuota",
        showUpgradeCta: true,
      };

    case "SUBSCRIPTION_REQUIRED":
    case "SUBSCRIPTION_EXPIRED":
      return {
        badge: "403 • AKSES TERKUNCI",
        title:
          errorCode === "SUBSCRIPTION_EXPIRED"
            ? "MASA AKTIF PAKET SUDAH BERAKHIR"
            : "MEMBUTUHKAN PAKET AKTIF",
        description:
          customMessage ||
          "Fitur pembuatan/pengelolaan event ini memerlukan paket PPE Matchday (IDR 89.000 / 24 jam)[cite: 1] atau Kasta Pro Monthly (IDR 199.000 / 30 hari)[cite: 1].",
        primaryHref: "/pricing",
        primaryLabel: "Pilih Paket Sekarang",
        showUpgradeCta: true,
      };

    case "FORBIDDEN_NOT_TEAM_OWNER":
      return {
        badge: "403 • FORBIDDEN",
        title: "BUKAN PENGELOLA / KAPTEN TIM INI",
        description:
          customMessage ||
          "Kamu tidak memiliki hak akses untuk mengubah pemain, formasi, atau pengaturan tim ini.",
        primaryHref: "/dashboard",
        primaryLabel: "Ke Dashboard Saya",
      };

    case "FORBIDDEN_NOT_EVENT_OWNER":
      return {
        badge: "403 • FORBIDDEN",
        title: "BUKAN PENYELENGGARA EVENT INI",
        description:
          customMessage ||
          "Hanya pembuat atau pengelola Event Organizer (EO) terkait yang dapat mengubah data atau input skor event ini.",
        primaryHref: "/dashboard",
        primaryLabel: "Ke Dashboard Saya",
      };

    default:
      return {
        badge: "403 • FORBIDDEN",
        title: "AKSES DITOLAK",
        description:
          customMessage ||
          "Akunmu tidak memiliki izin untuk mengakses halaman atau melakukan aksi ini.",
        primaryHref: "/dashboard",
        primaryLabel: "Ke Dashboard",
      };
  }
}

export function AccessStatusNotice({
  statusCode,
  errorCode,
  message,
  onBack,
}: AccessNoticeProps) {
  const copy = resolveNoticeCopy(statusCode, errorCode, message);
  const isNotFound = statusCode === 404;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 md:p-8 font-mono select-none">
      <div className="w-full max-w-lg bg-card border border-border-main rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div
          className={`absolute top-0 inset-x-0 h-1 ${
            isNotFound
              ? "bg-gradient-to-r from-brand-volt via-border-main to-brand-volt"
              : "bg-gradient-to-r from-red-500 via-brand-gold to-red-500"
          }`}
        />

        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border ${
            isNotFound
              ? "bg-subcard border-border-main text-brand-volt"
              : "bg-red-500/10 border-red-500/30 text-red-500 dark:text-red-400"
          }`}
        >
          {isNotFound ? (
            <FileQuestion className="w-8 h-8" />
          ) : (
            <ShieldAlert className="w-8 h-8" />
          )}
        </div>

        <div className="space-y-2">
          <span
            className={`inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${
              isNotFound
                ? "bg-brand-volt/10 text-brand-volt border-brand-volt/25"
                : "bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/25"
            }`}
          >
            {copy.badge}
          </span>

          <h1 className="text-xl sm:text-2xl font-black uppercase text-foreground font-sans tracking-tight pt-1">
            {copy.title}
          </h1>

          <p className="text-xs text-brand-muted leading-relaxed">
            {copy.description}
          </p>

          {errorCode && (
            <p className="text-[10px] text-brand-muted/70 pt-1">
              Kode: <span className="text-foreground font-bold">{errorCode}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-subcard hover:bg-card border border-border-main text-foreground px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
          ) : null}

          <Link
            href={copy.primaryHref}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg ${
              copy.showUpgradeCta
                ? "bg-btn-volt-bg text-btn-volt-text hover:opacity-90 shadow-brand-volt/15"
                : "bg-subcard hover:bg-card border border-border-main text-foreground"
            }`}
          >
            {copy.showUpgradeCta ? (
              <Sparkles className="w-4 h-4" />
            ) : (
              <LayoutDashboard className="w-4 h-4 text-brand-volt" />
            )}
            <span>{copy.primaryLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}