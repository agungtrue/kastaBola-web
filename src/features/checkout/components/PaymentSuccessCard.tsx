"use client";

import React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

interface PaymentSuccessCardProps {
  planName: string;
}

export function PaymentSuccessCard({ planName }: PaymentSuccessCardProps) {
  return (
    <div className="bg-brand-volt/10 border-2 border-brand-volt rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl shadow-brand-volt/10 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-btn-volt-bg text-btn-volt-text flex items-center justify-center mx-auto shadow-lg">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-black uppercase text-foreground tracking-tight">
        PEMBAYARAN DITERIMA!
      </h2>
      <p className="text-xs font-mono text-brand-muted max-w-md mx-auto leading-relaxed">
        Terima kasih, transaksi kamu telah dikonfirmasi oleh Admin. Paket{" "}
        <span className="text-brand-volt font-bold">{planName}</span> telah
        aktif.
      </p>
      <div className="pt-2 font-mono text-xs text-brand-volt flex items-center justify-center gap-2 font-bold">
        <Loader2 className="w-4 h-4 animate-spin" /> MENGARAHKAN KE BERANDA...
      </div>
    </div>
  );
}