"use client";

import React from "react";
import { Clock, ShieldCheck } from "lucide-react";
import { PlanDetail } from "../types/checkout.types";

interface OrderSummaryCardProps {
  plan: PlanDetail;
  uniqueCode: number;
  totalPrice: number;
}

export function OrderSummaryCard({
  plan,
  uniqueCode,
  totalPrice,
}: OrderSummaryCardProps) {
  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 space-y-6 shadow-2xl relative">
      <div className="flex items-center justify-between border-b border-border-main pb-3 font-mono">
        <span className="text-xs font-bold text-foreground uppercase">
          RINGKASAN PESANAN
        </span>
        <span className="text-[10px] text-brand-volt font-bold bg-brand-volt/10 px-2 py-0.5 rounded border border-brand-volt/20 uppercase">
          {plan.badge}
        </span>
      </div>

      {/* PLAN DETAILS ITEM */}
      <div className="space-y-3 font-mono">
        <div>
          <h3 className="text-lg font-black uppercase text-foreground">
            {plan.name}
          </h3>
          <p className="text-xs text-brand-muted mt-1 leading-relaxed">
            {plan.description}
          </p>
        </div>

        <div className="bg-subcard p-3.5 rounded-xl border border-border-main flex items-center justify-between text-xs">
          <span className="text-brand-muted flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-volt" /> MASA AKTIF
          </span>
          <span className="font-bold text-foreground uppercase">
            {plan.duration}
          </span>
        </div>
      </div>

      {/* PRICE BREAKDOWN */}
      <div className="border-t border-border-main pt-4 space-y-2.5 font-mono text-xs">
        <div className="flex justify-between text-brand-muted">
          <span>Harga Paket</span>
          <span>Rp {plan.price.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between text-brand-muted">
          <span>Kode Unik Verifikasi</span>
          <span className="text-brand-gold font-bold">+Rp {uniqueCode}</span>
        </div>
        <div className="flex justify-between text-brand-muted">
          <span>Biaya Layanan</span>
          <span className="text-brand-volt font-bold">GRATIS</span>
        </div>

        <div className="border-t border-border-main pt-3 flex justify-between items-baseline font-bold">
          <span className="text-foreground text-sm">TOTAL BAYAR</span>
          <span className="text-xl font-black text-brand-volt">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* GUARANTEE FOOTNOTE */}
      <div className="bg-subcard p-4 rounded-2xl border border-border-main flex items-center gap-3 font-mono text-[10px] text-brand-muted">
        <ShieldCheck className="w-5 h-5 text-brand-volt shrink-0" />
        <span>
          Aktivasi otomatis dilakukan setelah dana diverifikasi oleh sistem
          Kastabola.
        </span>
      </div>
    </div>
  );
}