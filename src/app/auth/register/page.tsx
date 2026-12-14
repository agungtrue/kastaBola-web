"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { axiosClient } from "@/lib/axiosClient";
import { useRouter, useSearchParams } from "next/navigation";
import { useRegisterMutation } from "@/features/auth/hooks/useAuthMutations";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  PlayerPosition,
  DominantFoot,
  Gender,
} from "@/features/auth/types/auth.types";
import {
  Loader2,
  Eye,
  EyeOff,
  ShieldAlert,
  Check,
  ArrowLeft,
} from "lucide-react";
import Logo from "@/components/Logo";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { SmartInput } from "@/components/common/SmartInput";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registerMutation = useRegisterMutation();
  const consumePendingAction = useAuthStore((s) => s.consumePendingAction);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const actionContext = searchParams.get("action");

  const [step, setStep] = useState<1 | 2>(1);
  const [isGoogleSession, setIsGoogleSession] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({
    email: "",
    phone: "",
    password: "",
    fullName: "",
    nickname: "",
    gender: "MALE" as Gender,
    preferredPosition: "MF" as PlayerPosition,
    dominantFoot: "RIGHT" as DominantFoot,
  });

  const resolveDestination = () => {
    const pending = consumePendingAction();
    return pending?.redirectTo || callbackUrl || "/dashboard";
  };

  const handleGoogleAuthSuccess = (data: any) => {
    if (data?.accessToken) {
      localStorage.setItem("accessToken", data.accessToken);
    }
    if (data?.refreshToken) {
      localStorage.setItem("refreshToken", data.refreshToken);
    }

    if (data?.user) {
      setForm((prev) => ({
        ...prev,
        email: data.user.email || prev.email,
        fullName: data.user.fullName || prev.fullName,
        nickname: data.user.nickname || prev.nickname,
        phone: data.user.phone || prev.phone,
      }));
    }

    // Tidak langsung redirect ke dashboard: arahkan ke Step 2 (PROFIL LAPANGAN)
    setIsGoogleSession(true);
    setErrorMessage("");
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // Jika user sudah terdaftar lewat Google dan sedang melengkapi Step 2 (PROFIL LAPANGAN)
    if (isGoogleSession && step === 2) {
      try {
        await axiosClient.patch("/auth/complete-profile", {
          phone: form.phone,
          nickname: form.nickname,
          preferredPosition: form.preferredPosition,
          dominantFoot: form.dominantFoot,
          gender: form.gender,
        });
        await useAuthStore.getState().syncSession();
        router.push(resolveDestination());
      } catch (err: any) {
        setErrorMessage(
          err?.response?.data?.message || "Gagal menyimpan profil lapangan.",
        );
      }
      return;
    }

    // Jika masih di Step 1 untuk pendaftaran manual, pindah ke Step 2 dulu
    if (step === 1) {
      if (!form.fullName || !form.email || !form.password) {
        setErrorMessage("Harap isi Nama Lengkap, Email, dan Password.");
        return;
      }
      setStep(2);
      return;
    }

    registerMutation.mutate(form, {
      onSuccess: (data) => {
        if (data?.accessToken) {
          localStorage.setItem("accessToken", data.accessToken);
        }
        if (data?.refreshToken) {
          localStorage.setItem("refreshToken", data.refreshToken);
        }
        router.push(resolveDestination());
      },
      onError: (err: any) => {
        setErrorMessage(
          err?.response?.data?.errors ||
            err?.response?.data?.message ||
            "Gagal mendaftar. Pastikan data diisi dengan benar.",
        );
      },
    });
  };

  const isSubmitting = registerMutation.isPending;

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="flex items-center justify-between font-mono text-xs">
        <Link
          href="/"
          className="text-brand-muted hover:text-brand-volt flex items-center gap-1.5 transition-colors font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> KEMBALI KE BERANDA
        </Link>
        <span className="text-[10px] text-brand-muted uppercase">
          KASTABOLA REGISTRATION
        </span>
      </div>

      <div className="text-center space-y-2">
        <div className="flex justify-center mb-1">
          <Logo size={42} />
        </div>
        <h1 className="text-3xl font-black uppercase text-foreground tracking-tight">
          DAFTAR AKUN PEMAIN
        </h1>
        <p className="text-xs font-mono text-brand-muted">
          Dapatkan ID Pemain resmi untuk gabung tim dan catat statistik
          matchday.
        </p>
      </div>

      {actionContext && (
        <div className="bg-brand-volt/10 border border-brand-volt/30 text-brand-volt p-3.5 rounded-2xl text-xs font-mono flex items-center gap-2.5 animate-fade-in">
          <span>
            {actionContext === "book_slot"
              ? "Daftar akun cepat untuk lanjut mengunci slot pertandingan."
              : "Buat akun untuk mulai mengelola event komunitas kamu."}
          </span>
        </div>
      )}

      <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 shadow-2xl relative space-y-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt rounded-t-3xl" />

        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`flex-1 py-2.5 rounded-xl font-bold border transition-all cursor-pointer ${
              step === 1
                ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt shadow-md shadow-brand-volt/10"
                : "bg-subcard text-brand-muted border-border-main hover:text-foreground"
            }`}
          >
            1. AKSES AKUN
          </button>
          <span className="text-brand-muted/60">➔</span>
          <button
            type="button"
            onClick={() => {
              if (
                isGoogleSession ||
                (form.fullName && form.email && form.password)
              ) {
                setErrorMessage("");
                setStep(2);
              } else {
                setErrorMessage(
                  "Harap isi Nama Lengkap, Email, dan Password terlebih dahulu.",
                );
              }
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold border transition-all cursor-pointer ${
              step === 2
                ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt shadow-md shadow-brand-volt/10"
                : "bg-subcard text-brand-muted border-border-main hover:text-foreground"
            }`}
          >
            2. PROFIL LAPANGAN
          </button>
        </div>

        {isGoogleSession && step === 2 && (
          <div className="bg-brand-volt/10 border border-brand-volt/30 text-brand-volt p-3 rounded-2xl text-[11px] font-mono">
            Akun Google sudah terhubung! Lengkapi{" "}
            <span className="font-bold">Profil Lapangan</span> di bawah sebelum
            masuk ke dashboard.
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 p-3.5 rounded-2xl text-xs font-mono flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <GoogleAuthButton
                label="DAFTAR DENGAN GOOGLE"
                callbackUrl={callbackUrl}
                disabled={registerMutation.isPending}
                onError={(msg) => setErrorMessage(msg)}
                onSuccess={handleGoogleAuthSuccess}
              />

              <div className="flex items-center gap-3 font-mono text-[10px] text-brand-muted uppercase py-1">
                <div className="flex-1 h-px bg-border-main" />
                <span>ATAU FORMULIR MANUAL</span>
                <div className="flex-1 h-px bg-border-main" />
              </div>

              <div className="space-y-1.5">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  NAMA LENGKAP *
                </label>
                <SmartInput
                  type="text"
                  required={!isGoogleSession}
                  maxLength={100}
                  placeholder="Contoh: Diego Maradona"
                  value={form.fullName}
                  onValueChange={(val) => setForm({ ...form, fullName: val })}
                  className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  NAMA PANGGILAN / NICKNAME
                </label>
                <input
                  type="text"
                  placeholder="Contoh: ULIS"
                  value={form.nickname}
                  onChange={(e) =>
                    setForm({ ...form, nickname: e.target.value })
                  }
                  className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  EMAIL AKTIF *
                </label>
                <input
                  type="email"
                  required={!isGoogleSession}
                  placeholder="pemain@kastabola.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  NOMOR WHATSAPP / HP
                </label>
                <SmartInput
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={15}
                  placeholder="081234567890"
                  value={form.phone}
                  onValueChange={(val) => setForm({ ...form, phone: val })}
                  className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  PASSWORD *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required={!isGoogleSession}
                    minLength={6}
                    placeholder="Minimal 6 karakter..."
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 pr-10 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!form.fullName || !form.email || !form.password) {
                    setErrorMessage(
                      "Harap isi Nama Lengkap, Email, dan Password.",
                    );
                    return;
                  }
                  setErrorMessage("");
                  setStep(2);
                }}
                className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-4 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 mt-6 cursor-pointer"
              >
                LANJUT KE PROFIL LAPANGAN ➔
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              {isGoogleSession && (
                <div className="space-y-1.5">
                  <label className="text-brand-volt font-bold uppercase tracking-wider block">
                    NOMOR WHATSAPP / HP *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                  <p className="text-[10px] text-brand-muted">
                    Digunakan untuk konfirmasi slot matchday &amp; info invoice.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-brand-gold font-bold uppercase tracking-wider block">
                  POSISI UTAMA DI LAPANGAN
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { code: "GK", label: "GK (Kiper)" },
                    { code: "DF", label: "DF (Bek)" },
                    { code: "MF", label: "MF (Gelandang)" },
                    { code: "FW", label: "FW (Penyerang)" },
                  ].map((pos) => (
                    <button
                      key={pos.code}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          preferredPosition: pos.code as PlayerPosition,
                        })
                      }
                      className={`p-3 rounded-xl border text-left flex items-center justify-between font-bold transition-all cursor-pointer ${
                        form.preferredPosition === pos.code
                          ? "bg-brand-volt/10 border-brand-volt text-brand-volt"
                          : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                      }`}
                    >
                      <span>{pos.label}</span>
                      {form.preferredPosition === pos.code && (
                        <Check className="w-4 h-4 text-brand-volt" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-brand-gold font-bold uppercase tracking-wider block">
                  KAKI DOMINAN
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: "RIGHT", label: "KANAN" },
                    { code: "LEFT", label: "KIRI" },
                    { code: "BOTH", label: "DUA KAKI" },
                  ].map((foot) => (
                    <button
                      key={foot.code}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          dominantFoot: foot.code as DominantFoot,
                        })
                      }
                      className={`py-3 px-2 rounded-xl border text-center font-bold text-[11px] transition-all cursor-pointer ${
                        form.dominantFoot === foot.code
                          ? "bg-brand-volt/10 border-brand-volt text-brand-volt"
                          : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                      }`}
                    >
                      {foot.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  JENIS KELAMIN
                </label>
                <div className="flex gap-2">
                  {[
                    { code: "MALE", label: "PRIA" },
                    { code: "FEMALE", label: "WANITA" },
                  ].map((g) => (
                    <button
                      key={g.code}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, gender: g.code as Gender })
                      }
                      className={`flex-1 py-3 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                        form.gender === g.code
                          ? "bg-subcard border-brand-volt text-foreground"
                          : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-xl border border-border-main bg-subcard text-brand-muted font-bold uppercase hover:text-foreground transition-colors cursor-pointer"
                >
                  ⬅ KEMBALI
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-btn-volt-bg text-btn-volt-text font-black py-3.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 disabled:opacity-50 cursor-pointer"
                >
                  {registerMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin text-btn-volt-text" />
                  ) : (
                    "SELESAIKAN DAFTAR ➔"
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="pt-4 border-t border-border-main text-center text-xs font-mono">
          <span className="text-brand-muted">Sudah punya akun Kastabola? </span>
          <Link
            href={`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}${
              actionContext ? `&action=${actionContext}` : ""
            }`}
            className="text-brand-volt font-bold hover:underline"
          >
            Login di Sini
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="bg-background min-h-screen text-foreground font-sans flex items-center justify-center p-4 sm:p-6 select-none py-10 transition-colors">
      <Suspense
        fallback={
          <div className="font-mono text-xs text-brand-volt flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> MEMUAT REGISTRATION
            ENGINE...
          </div>
        }
      >
        <RegisterFormContent />
      </Suspense>
    </div>
  );
}
