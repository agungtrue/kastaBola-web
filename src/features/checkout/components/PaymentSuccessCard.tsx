"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Home } from "lucide-react";

interface PaymentSuccessCardProps {
  planName: string;
  redirectHref?: string;
}

export function PaymentSuccessCard({
  planName,
  redirectHref = "/dashboard",
}: PaymentSuccessCardProps) {
  return (
    <div className="bg-brand-volt/10 border-2 border-brand-volt rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl shadow-brand-volt/10 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-btn-volt-bg text-btn-volt-text flex items-center justify-center mx-auto shadow-lg">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-black uppercase text-foreground tracking-tight">
          PEMBAYARAN DITERIMA!
        </h2>
        <p className="text-xs font-mono text-brand-muted max-w-md mx-auto leading-relaxed">
          Terima kasih, transaksi kamu telah dikonfirmasi oleh Admin. Paket{" "}
          <span className="text-brand-volt font-bold">{planName}</span> telah
          aktif.
        </p>
      </div>

      <div className="pt-2">
        <Link
          href={redirectHref}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text hover:opacity-90 font-mono font-black text-xs uppercase px-6 py-3.5 rounded-2xl shadow-lg shadow-brand-volt/20 transition-all cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>KE BERANDA</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}