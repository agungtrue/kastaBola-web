"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  Shield,
  Zap,
  Copy,
  Check,
  CreditCard,
  Loader2,
  AlertCircle,
  PlusCircle,
} from "lucide-react";
import { EventDetail } from "../api/eventsApi";
import { useMyManageableTeams } from "../hooks/useEventDetail";
import { useApplyEvent } from "../hooks/useApplyEvent";

interface ApplyEventModalProps {
  event: EventDetail;
  isOpen: boolean;
  onClose: () => void;
}

export function ApplyEventModal({
  event,
  isOpen,
  onClose,
}: ApplyEventModalProps) {
  const isTeamEvent =
    event.eventType === "FEO_MATCH" || event.eventType === "MINI_LEAGUE";

  const price = isTeamEvent ? event.pricePerTeam : event.pricePerSlot;
  const isFree = price <= 0;

  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [copiedRek, setCopiedRek] = useState(false);

  const { data: myTeams = [], isLoading: loadingTeams } = useMyManageableTeams(
    isOpen && isTeamEvent,
  );

  const { mutate: applyEvent, isPending } = useApplyEvent(
    event.id,
    event.slug,
  );

  if (!isOpen) return null;

  const bankInfo = event.organizer?.bankAccountInfo;

  const handleCopyAccount = () => {
    if (!bankInfo?.accountNumber) return;
    navigator.clipboard.writeText(bankInfo.accountNumber);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTeamEvent && !selectedTeamId) return;

    applyEvent(
      {
        teamId: isTeamEvent ? selectedTeamId : undefined,
        paymentProofUrl: paymentProofUrl.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          onClose();
        },
      },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 font-mono">
      <div className="bg-card border border-border-main w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto relative">
        {/* TOP ACCENT */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

        {/* HEADER */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase bg-brand-volt/10 text-brand-volt border border-brand-volt/25 px-2.5 py-0.5 rounded-md">
              {isTeamEvent ? (
                <Shield className="w-3 h-3" />
              ) : (
                <Zap className="w-3 h-3" />
              )}
              {isTeamEvent ? "PENDAFTARAN TIM" : "BOOKING SLOT INDIVIDU"}
            </span>
            <h3 className="font-sans font-black text-lg sm:text-xl uppercase text-foreground leading-tight">
              {event.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-subcard border border-border-main flex items-center justify-center text-brand-muted hover:text-foreground cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* RINGKASAN BIAYA */}
          <div className="bg-subcard border border-border-main rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-brand-muted uppercase block">
                TOTAL TAGIHAN
              </span>
              <span className="text-xl font-black text-brand-volt">
                {isFree
                  ? "GRATIS (IDR 0)"
                  : `Rp ${price.toLocaleString("id-ID")}`}
              </span>
            </div>
            <span className="text-[10px] font-bold uppercase bg-card border border-border-main px-2.5 py-1 rounded-lg text-foreground">
              Sisa {Math.max(event.maxSlots - event.filledSlots, 0)} Slot
            </span>
          </div>

          {/* PILIH TIM (KHUSUS FEO / MINI LEAGUE) */}
          {isTeamEvent && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-brand-muted block">
                Pilih Tim yang Didaftarkan *
              </label>

              {loadingTeams ? (
                <div className="bg-subcard border border-border-main rounded-xl p-3.5 flex items-center gap-2 text-brand-muted">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-volt" />
                  <span>Memuat daftar tim kamu...</span>
                </div>
              ) : myTeams.length === 0 ? (
                <div className="bg-brand-gold/10 border border-brand-gold/30 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-start gap-2 text-brand-gold font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Kamu belum memiliki tim dengan akses Captain / Manager.
                    </span>
                  </div>
                  <Link
                    href="/dashboard/teams"
                    className="inline-flex items-center gap-1.5 bg-btn-volt-bg text-btn-volt-text font-black text-[10px] px-3.5 py-2 rounded-xl uppercase"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Buat Tim Sekarang</span>
                  </Link>
                </div>
              ) : (
                <select
                  required
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt cursor-pointer"
                >
                  <option value="">-- Pilih Tim Kamu --</option>
                  {myTeams?.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name} (#{team.shortCode})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* INFO REKENING TRANSFER EO (JIKA BERBAYAR) */}
          {!isFree && bankInfo && (
            <div className="bg-brand-volt/5 border border-brand-volt/25 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-brand-volt flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" /> REKENING PEMBAYARAN EO
                </span>
                <span className="text-[10px] font-bold uppercase text-foreground bg-card px-2 py-0.5 rounded border border-border-main">
                  {bankInfo.bankName}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 bg-card border border-border-main rounded-xl px-3 py-2.5">
                <div>
                  <p className="font-black text-sm text-foreground tracking-wider">
                    {bankInfo.accountNumber}
                  </p>
                  <p className="text-[10px] text-brand-muted uppercase">
                    a.n. {bankInfo.accountHolder}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="bg-subcard hover:bg-brand-volt/15 border border-border-main text-foreground hover:text-brand-volt px-2.5 py-1.5 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copiedRek ? (
                    <>
                      <Check className="w-3 h-3 text-brand-volt" />
                      <span>SALIN</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>COPY</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* CATATAN / INFO PENGIRIM */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-brand-muted block">
              Catatan untuk EO (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isTeamEvent
                  ? "Misal: Warna jersey utama biru, transfer a.n. Syuhada..."
                  : "Misal: Posisi utama MF/DF, sudah transfer via BCA..."
              }
              className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-volt resize-none"
            />
          </div>

          {/* ACTION BUTTONS */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-subcard border border-border-main text-brand-muted hover:text-foreground font-bold uppercase cursor-pointer"
            >
              BATAL
            </button>

            <button
              type="submit"
              disabled={
                isPending || (isTeamEvent && (!selectedTeamId || myTeams.length === 0))
              }
              className="flex-1 bg-btn-volt-bg text-btn-volt-text font-black py-3 px-5 rounded-xl uppercase tracking-wider hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/15 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>MEMPROSES...</span>
                </>
              ) : (
                <span>
                  {isFree
                    ? "KONFIRMASI SLOT SEKARANG"
                    : "AJUKAN PENDAFTARAN"}
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}