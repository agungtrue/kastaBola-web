"use client";

import React from "react";
import { Mail, Phone, Calendar, Save, Loader2 } from "lucide-react";
import { SmartInput } from "@/components/common/SmartInput";

export interface PlayerAccountFormValues {
  email: string;
  phone: string;
  birthDate: string;
  googleConnected?: boolean;
}

interface PlayerAccountTabProps {
  value: PlayerAccountFormValues;
  onChange: (next: PlayerAccountFormValues) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting?: boolean;
}

export function PlayerAccountTab({
  value,
  onChange,
  onSubmit,
  isSubmitting = false,
}: PlayerAccountTabProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5 font-mono text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* EMAIL (READ-ONLY) */}
        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
            ALAMAT EMAIL
          </label>
          <input
            type="email"
            disabled
            value={value.email || "-"}
            className="w-full bg-subcard/60 border border-border-main rounded-xl px-4 py-3 text-brand-muted cursor-not-allowed focus:outline-none"
          />
        </div>

        {/* PHONE */}
        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
            NOMOR WHATSAPP / HP
          </label>
          <SmartInput
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={15}
            placeholder="08xxxxxxxxxx"
            value={value.phone}
            onValueChange={(val) => onChange({ ...value, phone: val })}
            className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          />
        </div>

        {/* BIRTH DATE */}
        <div className="space-y-1.5">
          <label className="text-brand-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
            TANGGAL LAHIR
          </label>
          <input
            type="date"
            value={value.birthDate}
            onChange={(e) => onChange({ ...value, birthDate: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
          />
        </div>
      </div>

      {/* CONNECTED GOOGLE */}
      <div className="bg-subcard p-4 rounded-2xl border border-border-main flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
            />
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.5s.7 2.8 1.9 5.2l3.7-2.9z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 17C3.7 20.7 7.5 24 12 24z"
            />
          </svg>
          <div>
            <h4 className="font-bold text-foreground text-[11px] uppercase">
              GOOGLE ACCOUNT CONNECTED
            </h4>
            <p className="text-[10px] text-brand-muted">
              Otorisasi login OAuth aktif.
            </p>
          </div>
        </div>
        <span
          className={`font-bold text-[10px] px-2.5 py-0.5 rounded border ${
            value.googleConnected
              ? "text-brand-volt bg-brand-volt/10 border-brand-volt/20"
              : "text-brand-muted bg-card border-border-main"
          }`}
        >
          {value.googleConnected ? "TERHUBUNG" : "LOCAL ACCOUNT"}
        </span>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black py-3 px-6 rounded-xl uppercase flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Save className="w-4 h-4" />
        )}
        <span>SIMPAN AKUN & KONTAK</span>
      </button>
    </form>
  );
}
