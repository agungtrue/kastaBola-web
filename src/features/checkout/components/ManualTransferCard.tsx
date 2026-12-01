"use client";

import React, { useState } from "react";
import {
  Building2,
  Check,
  Copy,
  AlertCircle,
  RefreshCw,
  CreditCard,
} from "lucide-react";
import { BankDetails, PaymentStatus } from "../types/checkout.types";

interface ManualTransferCardProps {
  bankDetails: BankDetails;
  totalPrice: number;
  uniqueCode: number;
  isMounted: boolean;
  paymentStatus: PaymentStatus;
  onConfirmTransfer: () => void;
}

export function ManualTransferCard({
  bankDetails,
  totalPrice,
  uniqueCode,
  isMounted,
  paymentStatus,
  onConfirmTransfer,
}: ManualTransferCardProps) {
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  const handleCopy = (text: string, type: "bank" | "amount") => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === "bank") {
        setCopiedBank(true);
        setTimeout(() => setCopiedBank(false), 2000);
      } else {
        setCopiedAmount(true);
        setTimeout(() => setCopiedAmount(false), 2000);
      }
    }
  };

  return (
    <div className="bg-card border border-border-main rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

      {/* PAYMENT HEADER */}
      <div className="flex items-center justify-between border-b border-border-main pb-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-brand-volt uppercase tracking-widest bg-brand-volt/10 px-2.5 py-0.5 rounded border border-brand-volt/20">
            METODE PEMBAYARAN
          </span>
          <h2 className="text-xl font-black uppercase text-foreground tracking-tight mt-1">
            TRANSFER BANK
          </h2>
        </div>
        <Building2 className="w-6 h-6 text-brand-gold" />
      </div>

      {/* BANK ACCOUNT CARD DETAILS */}
      <div className="bg-subcard border border-border-main rounded-2xl p-4 sm:p-5 space-y-4 font-mono">
        <div className="flex items-center justify-between text-xs">
          <span className="text-brand-muted font-bold uppercase">
            {bankDetails.bankName}
          </span>
        </div>

        {/* ACCOUNT NUMBER WITH COPY BUTTON */}
        <div className="bg-card border border-border-main p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-brand-muted block uppercase">
              NOMOR REKENING
            </span>
            <span className="text-lg font-black tracking-wider text-foreground">
              {bankDetails.accountNumber}
            </span>
            <span className="text-[10px] text-brand-muted block uppercase mt-0.5">
              A.N {bankDetails.accountHolder}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(bankDetails.accountNumber, "bank")}
            className="w-full sm:w-auto justify-center bg-subcard hover:bg-background border border-border-main hover:border-border-hover text-foreground font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            {copiedBank ? (
              <>
                <Check className="w-3.5 h-3.5 text-brand-volt" />
                <span className="text-brand-volt">TERSALIN</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>SALIN REK</span>
              </>
            )}
          </button>
        </div>

        {/* EXACT TRANSFER AMOUNT WITH UNIQUE CODE */}
        <div className="bg-card border border-brand-volt/30 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-brand-muted block uppercase">
              TOTAL NOMINAL DITRANSFER
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-brand-volt">
                {isMounted
                  ? `Rp ${totalPrice.toLocaleString("id-ID")}`
                  : "Rp ..."}
              </span>
            </div>
            <span className="text-[10px] text-brand-gold block mt-0.5">
              *Termasuk 3 digit kode unik (Rp {uniqueCode})
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(totalPrice.toString(), "amount")}
            className={`w-full sm:w-auto justify-center border font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
              copiedAmount
                ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                : "bg-brand-volt/10 hover:bg-btn-volt-bg hover:text-btn-volt-text border-brand-volt/30 text-brand-volt"
            }`}
          >
            {copiedAmount ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>TERSALIN</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>SALIN NOMINAL</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* IMPORTANT WARNING BOX */}
      <div className="bg-brand-gold/10 border border-brand-gold/30 p-4 rounded-2xl text-xs font-mono space-y-1.5">
        <div className="flex items-center gap-2 text-brand-gold font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" /> TRANSFER PERSIS HINGGA 3
          DIGIT TERAKHIR
        </div>
        <p className="text-brand-muted leading-relaxed text-[11px]">
          Mohon transfer sesuai nominal{" "}
          <span className="text-foreground font-bold">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>{" "}
          setelah itu klik button dibawah ini serta lampirkan bukti transfer.
        </p>
      </div>

      {/* POLLING / VERIFICATION ACTION */}
      {paymentStatus === "VERIFYING" ? (
        <div className="bg-subcard border border-brand-volt/40 p-5 rounded-2xl text-center space-y-3 font-mono">
          <div className="flex items-center justify-center gap-2 text-brand-volt text-xs font-bold uppercase tracking-wider">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>MEMPROSES POLLING SISTEM...</span>
          </div>
          <p className="text-[11px] text-brand-muted leading-relaxed">
            Sistem sedang mengecek status transaksi kamu. Halaman ini akan mengarahkan kamu ke beranda begitu admin
            atau sistem menyetujui transfer.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={onConfirmTransfer}
          className="w-full bg-btn-volt-bg hover:opacity-90 text-btn-volt-text font-mono font-black py-4 px-6 rounded-xl uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 active:scale-[0.99] cursor-pointer"
        >
          <CreditCard className="w-4 h-4" />
          <span>SAYA SUDAH TRANSFER</span>
        </button>
      )}
    </div>
  );
}