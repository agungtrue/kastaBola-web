"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { SubscriptionInvoice } from "@/features/subscriptions/api/subscriptionsApi";

interface PaymentVerificationPendingCardProps {
  invoice: SubscriptionInvoice | null;
  planName: string;
  totalPrice: number;
  isPollingCheck?: boolean;
  onContactAdminWA?: () => void;
}

export function PaymentVerificationPendingCard({
  invoice,
  planName,
  totalPrice,
  isPollingCheck = false,
  onContactAdminWA,
}: PaymentVerificationPendingCardProps) {
  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 font-mono relative overflow-hidden">
      {/* Top Animated Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-subcard overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-transparent via-brand-volt to-transparent animate-pulse" />
      </div>

      {/* Header dengan Animasi Radar */}
      <div className="flex flex-col items-center text-center space-y-4 pt-2">
        <div className="relative flex items-center justify-center w-20 h-20">
          <span className="absolute inset-0 rounded-full bg-brand-volt/20 animate-ping" />
          <span className="absolute inset-2 rounded-full bg-brand-volt/15 animate-pulse" />
          <div className="relative w-14 h-14 rounded-2xl bg-brand-volt/15 border border-brand-volt/40 flex items-center justify-center text-brand-volt shadow-lg">
            <Clock className="w-7 h-7 animate-pulse" />
          </div>
        </div>

        <div className="space-y-1.5 max-w-md">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/15 border border-brand-gold/30 text-brand-gold text-[10px] font-bold uppercase tracking-wider">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>SEDANG DIPROSES OLEH SYSTEM / ADMIN</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-foreground uppercase tracking-tight pt-1">
            VERIFIKASI PEMBAYARAN BERJALAN
          </h2>

          <p className="text-xs text-brand-muted leading-relaxed">
            Invoice Anda telah tercatat. Halaman ini memantau status secara
            otomatis dan akan langsung menampilkan{" "}
            <span className="text-foreground font-bold">
              Pembayaran Diterima
            </span>{" "}
            begitu Admin mengonfirmasi pembayaran Anda.
          </p>
        </div>
      </div>

      {/* Detail Invoice Box */}
      <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between border-b border-border-main pb-2.5">
          <span className="text-brand-muted">NO. INVOICE</span>
          <span className="font-black text-foreground">
            {invoice?.invoiceNumber || "-"}
          </span>
        </div>
        <div className="flex items-center justify-between border-b border-border-main pb-2.5">
          <span className="text-brand-muted">PAKET LAYANAN</span>
          <span className="font-bold text-foreground">{planName}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-brand-muted">TOTAL TRANSFER</span>
          <span className="font-black text-brand-volt text-sm">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* Stepper Status Real-Time */}
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center gap-3 text-emerald-500">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-bold">1. Invoice Berhasil Dibuat</span>
        </div>

        <div className="flex items-center gap-3 text-brand-gold">
          <RefreshCw
            className={`w-4 h-4 shrink-0 ${
              isPollingCheck ? "animate-spin" : "animate-pulse"
            }`}
          />
          <span className="font-bold">
            2. Pengecekan Mutasi & Verifikasi Admin (Auto-Sync Aktif)
          </span>
        </div>

        <div className="flex items-center gap-3 text-brand-muted/60">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>3. Pembayaran Diterima & Paket Aktif</span>
        </div>
      </div>

      {/* CTA WhatsApp Admin */}
      {onContactAdminWA && (
        <div className="pt-2 border-t border-border-main space-y-2">
          <button
            type="button"
            onClick={onContactAdminWA}
            className="w-full bg-btn-volt-bg text-btn-volt-text hover:opacity-90 font-black py-3.5 px-4 rounded-2xl uppercase text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>KIRIM BUKTI TRANSFER KE ADMIN (WA)</span>
          </button>
          <p className="text-[10px] text-center text-brand-muted">
            Status diperbarui otomatis setiap beberapa detik tanpa perlu refresh.
          </p>
        </div>
      )}
    </div>
  );
}