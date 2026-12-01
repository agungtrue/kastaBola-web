"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  Droplets,
  PieChart,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useUpdateEventFinancials } from "../hooks/useEventFinancials";
import { PremiumEventBanner } from "@/features/subscriptions/components/PremiumEventBanner";

export interface ManageEventFinancialData {
  id: string;
  slug?: string;
  eventType: string;
  venueName: string;
  maxSlots: number;
  filledSlots: number;
  pricePerSlot: number;
  pricePerTeam: number;
  pitchCost: number;
  refereeFee: number;
  photographerFee: number;
  otherCosts: number;
  includeReferee: boolean;
  includePhotographer: boolean;
  includeWater: boolean;
  includeBibs: boolean;
}

interface ManageEventFinancialTabProps {
  hasActivePass: boolean;
  event: ManageEventFinancialData;
}

export default function ManageEventFinancialTab({
  hasActivePass,
  event,
}: ManageEventFinancialTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    pitchCost: event.pitchCost ?? 0,
    refereeFee: event.refereeFee ?? 0,
    photographerFee: event.photographerFee ?? 0,
    otherCosts: event.otherCosts ?? 0,
  });

  useEffect(() => {
    setForm({
      pitchCost: event.pitchCost ?? 0,
      refereeFee: event.refereeFee ?? 0,
      photographerFee: event.photographerFee ?? 0,
      otherCosts: event.otherCosts ?? 0,
    });
  }, [
    event.pitchCost,
    event.refereeFee,
    event.photographerFee,
    event.otherCosts,
  ]);

  const updateMutation = useUpdateEventFinancials(event.id, event.slug);

  // HIDE KONTEN FINANSIAL SEPENUHNYA JIKA BELUM PUNYA PAKET AKTIF
  if (!hasActivePass) {
    return (
      <div className="font-mono text-xs">
        <PremiumEventBanner
          featureName="Ringkasan Finansial & Kalkulator OPEX Event"
          description="Fitur ini adalah bagian dari Premium Event KastaBola. Aktifkan paket EO atau Match Pass untuk mencatat biaya operasional (OPEX), menghitung titik impas (BEP), dan memantau proyeksi laba bersih event secara otomatis."
          pricingHref="/pricing"
          ctaLabel="UPGRADE KE PREMIUM"
        />
      </div>
    );
  }

  // Tentukan harga satuan berdasarkan tipe event (Tim vs Slot Open Match)
  const isTeamEvent = event.eventType !== "OPEN_MATCH";
  const unitLabel = isTeamEvent ? "Tim" : "Slot";
  const unitPrice = isTeamEvent
    ? (event.pricePerTeam ?? 0)
    : (event.pricePerSlot ?? 0);

  // Kalkulasi Pendapatan
  const targetMaxRevenue = (event.maxSlots ?? 0) * unitPrice;
  const totalGrossRevenue = (event.filledSlots ?? 0) * unitPrice;
  const remainingPotentialRevenue = Math.max(
    0,
    targetMaxRevenue - totalGrossRevenue,
  );

  // Kalkulasi OPEX (menggunakan state form saat editing agar preview laba langsung live)
  const activePitchCost = isEditing ? form.pitchCost : (event.pitchCost ?? 0);
  const activeRefereeFee = isEditing
    ? form.refereeFee
    : (event.refereeFee ?? 0);
  const activePhotographerFee = isEditing
    ? form.photographerFee
    : (event.photographerFee ?? 0);
  const activeOtherCosts = isEditing
    ? form.otherCosts
    : (event.otherCosts ?? 0);

  const totalOpex =
    activePitchCost +
    activeRefereeFee +
    activePhotographerFee +
    activeOtherCosts;

  const netProfit = totalGrossRevenue - totalOpex;
  const maxNetProfit = targetMaxRevenue - totalOpex;
  const breakEvenUnits =
    unitPrice > 0 ? Math.ceil(totalOpex / unitPrice) : 0;

  const handleSave = () => {
    updateMutation.mutate(
      {
        pitchCost: Number(form.pitchCost) || 0,
        refereeFee: Number(form.refereeFee) || 0,
        photographerFee: Number(form.photographerFee) || 0,
        otherCosts: Number(form.otherCosts) || 0,
      },
      {
        onSuccess: () => setIsEditing(false),
      },
    );
  };

  const handleCancel = () => {
    setForm({
      pitchCost: event.pitchCost ?? 0,
      refereeFee: event.refereeFee ?? 0,
      photographerFee: event.photographerFee ?? 0,
      otherCosts: event.otherCosts ?? 0,
    });
    setIsEditing(false);
  };

  return (
    <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-8 space-y-6 font-mono text-xs shadow-xl">
      {/* HEADER */}
      <div className="border-b border-border-main pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-black text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4" />
            <span>RINGKASAN FINANSIAL EVENT</span>
          </h3>
          <p className="text-[11px] text-brand-muted mt-0.5">
            Rekapitulasi pemasukan slot terisi dan biaya operasional (OPEX).
          </p>
        </div>

        <span className="self-start sm:self-auto px-3 py-1 rounded-xl bg-subcard border border-border-main text-[10px] font-bold text-brand-muted uppercase">
          EO CASHFLOW SUMMARY
        </span>
      </div>

      {/* 3 KPI SUMMARY CARDS (MOBILE FIRST) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-1">
          <span className="text-[10px] font-bold text-brand-muted uppercase flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-brand-volt" />
            PEMASUKAN TERKINI
          </span>
          <p className="text-lg sm:text-xl font-black text-foreground">
            Rp {totalGrossRevenue.toLocaleString("id-ID")}
          </p>
          <p className="text-[10px] text-brand-muted">
            {event.filledSlots} dari {event.maxSlots} {unitLabel} terisi
          </p>
        </div>

        <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-1">
          <span className="text-[10px] font-bold text-brand-muted uppercase flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-red-400" />
            TOTAL BIAYA OPEX
          </span>
          <p className="text-lg sm:text-xl font-black text-red-500 dark:text-red-400">
            Rp {totalOpex.toLocaleString("id-ID")}
          </p>
          <p className="text-[10px] text-brand-muted">
            {unitPrice > 0
              ? `BEP: ${breakEvenUnits} ${unitLabel}`
              : "Event Gratis"}
          </p>
        </div>

        <div
          className={`bg-subcard border rounded-2xl p-4 space-y-1 ${
            netProfit >= 0 ? "border-brand-volt/40" : "border-red-500/40"
          }`}
        >
          <span className="text-[10px] font-bold text-brand-muted uppercase flex items-center gap-1.5">
            <TrendingUp
              className={`w-3.5 h-3.5 ${
                netProfit >= 0 ? "text-brand-volt" : "text-red-400"
              }`}
            />
            PROYEKSI LABA BERSIH
          </span>
          <p
            className={`text-lg sm:text-xl font-black ${
              netProfit >= 0
                ? "text-brand-volt"
                : "text-red-500 dark:text-red-400"
            }`}
          >
            {netProfit < 0 ? "-" : ""}Rp{" "}
            {Math.abs(netProfit).toLocaleString("id-ID")}
          </p>
          <p className="text-[10px] text-brand-muted">
            Jika full: {maxNetProfit < 0 ? "-" : ""}Rp{" "}
            {Math.abs(maxNetProfit).toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* GRID PENDAPATAN & STATUS FASILITAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* KARTU PENDAPATAN */}
        <div className="bg-subcard border border-border-main p-5 rounded-2xl space-y-3">
          <span className="text-brand-muted text-[10px] font-bold uppercase block border-b border-border-main pb-2">
            DETAIL PENDAPATAN (GROSS REVENUE)
          </span>

          <div className="space-y-2.5 text-[11px]">
            <div className="flex justify-between items-center gap-2">
              <span className="text-brand-muted">
                Biaya Registrasi / {unitLabel}
              </span>
              <span className="font-bold text-foreground">
                {unitPrice <= 0
                  ? "GRATIS"
                  : `Rp ${unitPrice.toLocaleString("id-ID")}`}
              </span>
            </div>

            <div className="flex justify-between items-center gap-2">
              <span className="text-brand-muted">
                Target Maksimal ({event.maxSlots} {unitLabel})
              </span>
              <span className="font-bold text-foreground">
                Rp {targetMaxRevenue.toLocaleString("id-ID")}
              </span>
            </div>

            <div className="flex justify-between items-center gap-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                Terkumpul ({event.filledSlots} {unitLabel})
              </span>
              <span className="font-black text-brand-volt">
                Rp {totalGrossRevenue.toLocaleString("id-ID")}
              </span>
            </div>

            {(() => {
              const remainingSlots = Math.max(
                0,
                (event.maxSlots ?? 0) - (event.filledSlots ?? 0),
              );
              const isFull = remainingSlots === 0 && (event.maxSlots ?? 0) > 0;

              return (
                <div className="flex justify-between items-center gap-2 border-t border-border-main pt-2">
                  <span className="text-brand-muted">
                    {isFull
                      ? "Status Kuota"
                      : `Slot Tersisa (${remainingSlots} ${unitLabel})`}
                  </span>
                  {isFull ? (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 text-[10px] font-black uppercase">
                      FULL (100%)
                    </span>
                  ) : (
                    <span className="font-bold text-brand-gold">
                      +Rp {remainingPotentialRevenue.toLocaleString("id-ID")}
                    </span>
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* KARTU FASILITAS TERMASUK (DARI SETTING EVENT) */}
        <div className="bg-subcard border border-border-main p-5 rounded-2xl space-y-3">
          <span className="text-brand-muted text-[10px] font-bold uppercase block border-b border-border-main pb-2">
            KOMPONEN FASILITAS EVENT
          </span>

          <div className="space-y-2.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-brand-muted flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-brand-volt" />
                Wasit Pertandingan
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  event.includeReferee
                    ? "bg-brand-volt/15 text-brand-volt"
                    : "bg-card text-brand-muted border border-border-main"
                }`}
              >
                {event.includeReferee ? "TERMASUK" : "TIDAK ADA"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-brand-muted flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-sky-400" />
                Media / Fotografer
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  event.includePhotographer
                    ? "bg-sky-500/15 text-sky-400"
                    : "bg-card text-brand-muted border border-border-main"
                }`}
              >
                {event.includePhotographer ? "TERMASUK" : "TIDAK ADA"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-brand-muted flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-blue-400" />
                Air Mineral &amp; Rompi
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  event.includeWater || event.includeBibs
                    ? "bg-blue-500/15 text-blue-400"
                    : "bg-card text-brand-muted border border-border-main"
                }`}
              >
                {event.includeWater || event.includeBibs
                  ? "TERMASUK"
                  : "TIDAK ADA"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RINCIAN BIAYA OPERASIONAL (OPEX BREAKDOWN + INLINE ADJUST) */}
      <div className="bg-subcard border border-border-main p-5 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-main pb-2.5">
          <span className="text-brand-muted text-[10px] font-bold uppercase">
            RINCIAN BIAYA OPERASIONAL (OPEX)
          </span>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 rounded-xl bg-card border border-border-main hover:border-brand-volt/50 text-brand-volt text-[10px] font-black uppercase inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              SESUAIKAN BIAYA
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={updateMutation.isPending}
                onClick={handleCancel}
                className="px-3 py-1.5 rounded-xl bg-card border border-border-main text-brand-muted hover:text-foreground text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
              >
                BATAL
              </button>
              <button
                type="button"
                disabled={updateMutation.isPending}
                onClick={handleSave}
                className="px-3.5 py-1.5 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[10px] font-black uppercase inline-flex items-center gap-1 hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {updateMutation.isPending ? "MENYIMPAN..." : "SIMPAN"}
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3 text-[11px]">
          {/* SEWA LAPANGAN */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-brand-muted">
              Sewa Lapangan ({event.venueName})
            </span>
            {isEditing ? (
              <div className="flex items-center gap-1.5 sm:w-48">
                <span className="text-brand-muted font-bold">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.pitchCost}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      pitchCost: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-card border border-border-main focus:border-brand-volt rounded-xl px-3 py-1.5 text-right font-bold text-foreground outline-none"
                />
              </div>
            ) : (
              <span className="font-bold text-foreground">
                Rp {(event.pitchCost ?? 0).toLocaleString("id-ID")}
              </span>
            )}
          </div>

          {/* HONOR WASIT */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-brand-muted">Honor Wasit Pertandingan</span>
            {isEditing ? (
              <div className="flex items-center gap-1.5 sm:w-48">
                <span className="text-brand-muted font-bold">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.refereeFee}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      refereeFee: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-card border border-border-main focus:border-brand-volt rounded-xl px-3 py-1.5 text-right font-bold text-foreground outline-none"
                />
              </div>
            ) : (
              <span className="font-bold text-foreground">
                Rp {(event.refereeFee ?? 0).toLocaleString("id-ID")}
              </span>
            )}
          </div>

          {/* HONOR FOTOGRAFER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-brand-muted">Honor Media / Fotografer</span>
            {isEditing ? (
              <div className="flex items-center gap-1.5 sm:w-48">
                <span className="text-brand-muted font-bold">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.photographerFee}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      photographerFee: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-card border border-border-main focus:border-brand-volt rounded-xl px-3 py-1.5 text-right font-bold text-foreground outline-none"
                />
              </div>
            ) : (
              <span className="font-bold text-foreground">
                Rp {(event.photographerFee ?? 0).toLocaleString("id-ID")}
              </span>
            )}
          </div>

          {/* OPERASIONAL LAIN */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-brand-muted">
              Operasional Lain (Air Mineral dll)
            </span>
            {isEditing ? (
              <div className="flex items-center gap-1.5 sm:w-48">
                <span className="text-brand-muted font-bold">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.otherCosts}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      otherCosts: Number(e.target.value),
                    }))
                  }
                  className="w-full bg-card border border-border-main focus:border-brand-volt rounded-xl px-3 py-1.5 text-right font-bold text-foreground outline-none"
                />
              </div>
            ) : (
              <span className="font-bold text-foreground">
                Rp {(event.otherCosts ?? 0).toLocaleString("id-ID")}
              </span>
            )}
          </div>

          <div className="flex justify-between items-center text-xs font-black border-t border-border-main pt-3 text-red-500 dark:text-red-400">
            <span>TOTAL BIAYA OPEX</span>
            <span>Rp {totalOpex.toLocaleString("id-ID")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}