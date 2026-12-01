"use client";

import React, { useState } from "react";
import { CreditCard, Copy, Check, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

interface BankAccountInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

interface OrganizerRulesTabProps {
  bankAccountInfo?: BankAccountInfo | null;
}

export function OrganizerRulesTab({
  bankAccountInfo,
}: OrganizerRulesTabProps) {
  const [copiedBank, setCopiedBank] = useState(false);

  const handleCopyBankAccount = (accNum: string) => {
    navigator.clipboard.writeText(accNum);
    setCopiedBank(true);
    toast.success("NOMOR REKENING DISALIN!", {
      description: `Nomor rekening ${accNum} berhasil disalin ke clipboard.`,
    });
    setTimeout(() => setCopiedBank(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* CARD REKENING WITH 1-CLICK COPY */}
      <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-volt font-mono font-bold text-xs uppercase tracking-wider">
            <CreditCard className="w-4 h-4" />
            <span>INFORMASI REKENING TRANSFER RESMI</span>
          </div>
        </div>

        {bankAccountInfo ? (
          <div className="bg-subcard border border-border-main rounded-2xl p-5 font-mono text-xs flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-brand-muted text-[10px] uppercase">
                {bankAccountInfo.bankName}
              </div>
              <div className="text-xl font-bold text-brand-volt tracking-widest">
                {bankAccountInfo.accountNumber}
              </div>
              <div className="text-foreground text-xs">
                a.n. {bankAccountInfo.accountHolder}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopyBankAccount(bankAccountInfo.accountNumber)
              }
              className="bg-card border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground p-3 rounded-xl transition-all flex items-center gap-2 text-xs font-bold shrink-0 cursor-pointer"
            >
              {copiedBank ? (
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-brand-volt" />
              )}
              <span className="hidden sm:inline">
                {copiedBank ? "TERSALIN" : "SALIN REK"}
              </span>
            </button>
          </div>
        ) : (
          <p className="font-mono text-xs text-brand-muted">
            EO belum menambahkan rekening resmi. Pembayaran dilakukan sesuai
            petunjuk saat checkout slot.
          </p>
        )}
      </div>

      {/* CARD ATURAN KOMUNITAS */}
      <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-4">
        <h3 className="font-mono font-bold text-xs text-brand-gold uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <span>TATA TERTIB MAIN KOMUNITAS</span>
        </h3>
        <ul className="space-y-3 font-mono text-xs text-foreground/90 list-disc list-inside">
          <li>Hadir di venue minimal 15 menit sebelum waktu kick-off.</li>
          <li>Wajib membawa jersey cadangan (Gelap & Terang).</li>
          <li>
            Menjaga kesopanan, fair play, dan menghormati keputusan wasit
            Kastabola.
          </li>
          <li>Pembatalan slot H-1 pertandingan tidak dapat di-refund.</li>
        </ul>
      </div>
    </div>
  );
}