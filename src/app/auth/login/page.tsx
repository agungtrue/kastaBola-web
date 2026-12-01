"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoginMutation } from "@/features/auth/hooks/useAuthMutations";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  Loader2,
  Eye,
  EyeOff,
  ShieldAlert,
  ArrowLeft,
  Trophy,
} from "lucide-react";
import Logo from "@/components/Logo";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useLoginMutation();
  const consumePendingAction = useAuthStore((s) => s.consumePendingAction);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const actionContext = searchParams.get("action");

  const [form, setForm] = useState({ emailOrPhone: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const resolveDestination = () => {
    const pending = consumePendingAction();
    return pending?.redirectTo || callbackUrl || "/dashboard";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    loginMutation.mutate(form, {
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
          err?.response?.data?.message || "Email/No HP atau Password salah.",
        );
      },
    });
  };

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
      {/* LEFT SIDE: HERO FEATURED CARD */}
      <div className="lg:col-span-5 hidden lg:flex flex-col justify-between h-full min-h-[580px] bg-card border border-border-main rounded-3xl p-5 relative overflow-hidden group shadow-2xl transition-all duration-500 hover:border-brand-volt/30">
        <div className="absolute -top-28 -left-28 w-80 h-80 bg-brand-volt/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-brand-volt/15 transition-all duration-700" />
        <div className="absolute -bottom-28 -right-28 w-80 h-80 bg-brand-gold/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-brand-gold/15 transition-all duration-700" />

        <div
          className="absolute inset-0 opacity-15 pointer-events-none transition-opacity"
          style={{
            backgroundImage: `linear-gradient(var(--border-color) 1px, transparent 1px), linear-gradient(90deg, var(--border-color) 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          {/* <div className="flex items-center gap-2 bg-subcard/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-border-main shadow-inner">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-volt opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-volt" />
            </span>
            <span className="text-[10px] font-mono font-bold text-brand-volt uppercase tracking-widest">
              SEASON 1 | 2026
            </span>
          </div>

          <div className="p-2 rounded-xl bg-subcard/60 border border-border-main text-brand-gold">
            <Trophy className="w-4 h-4" />
          </div> */}
        </div>

        <div className="relative z-10 my-auto py-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-brand-muted uppercase tracking-widest bg-subcard/60 px-3 py-1 rounded-md border border-border-main">
            <Trophy className="w-3.5 h-3.5 text-brand-volt" /> COMMUNITY &amp;
            AUTHENTIC FOOTBALL
          </div>

          <h2 className="text-3xl xl:text-4xl font-black italic uppercase leading-tight text-foreground tracking-tight">
            YOUR GAME. <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
              YOUR COMMUNITY.
            </span>{" "}
            <br />
            YOUR STAGE.
          </h2>

          <p className="text-[14px] sm:text-[16px] font-mono text-brand-muted leading-relaxed max-w-xs pl-2">
            Akses statistik real-time, amankan slot event, dan bangun reputasi
            tim/komunitas kamu di ekosistem Kastabola.
          </p>
        </div>

        <div className="relative z-10 pt-6 border-t border-border-main flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1 rounded-xl bg-subcard/60 border border-border-main">
              <Logo size={32} />
            </div>
            <div>
              <p className="text-xs font-black uppercase text-foreground tracking-wider">
                KASTABOLA
              </p>
              <p className="text-[10px] font-mono text-brand-muted">
                AUTHENTIC FOOTBALL ECOSYSTEM
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: LOGIN PORTAL FORM CONTAINER */}
      <div className="lg:col-span-7 w-full max-w-md mx-auto space-y-6">
        <div className="flex items-center justify-between font-mono text-xs">
          <Link
            href="/"
            className="text-brand-muted hover:text-brand-volt flex items-center gap-1.5 transition-colors font-bold group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />{" "}
            KEMBALI KE BERANDA
          </Link>
        </div>

        <div className="text-left space-y-2">
          <div className="flex items-center gap-3 mb-1 justify-center">
            <Logo size={40} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase text-foreground tracking-tight flex justify-center">
            MASUK AKUN KASTABOLA
          </h1>
        </div>

        {actionContext && (
          <div className="bg-brand-volt/10 border border-brand-volt/30 text-brand-volt p-3.5 rounded-2xl text-xs font-mono flex items-center gap-2.5 animate-fade-in shadow-lg shadow-brand-volt/5">
            <span>
              {actionContext === "book_slot"
                ? "Silakan masuk akun untuk mengunci slot pertandingan kamu."
                : "Silakan masuk akun untuk mulai menerbitkan event komunitas."}
            </span>
          </div>
        )}

        <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 shadow-2xl relative space-y-6">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt rounded-t-3xl" />

          <GoogleAuthButton
            label="LANJUTKAN DENGAN GOOGLE"
            callbackUrl={callbackUrl}
            disabled={loginMutation.isPending}
            onError={(msg) => setErrorMessage(msg)}
            onSuccess={(data) => {
              if (data?.accessToken) {
                localStorage.setItem("accessToken", data.accessToken);
              }
              router.push(resolveDestination());
            }}
          />

          <div className="flex items-center gap-3 font-mono text-[10px] text-brand-muted uppercase">
            <div className="flex-1 h-px bg-border-main" />
            <span>ATAU DENGAN AKUN KASTABOLA</span>
            <div className="flex-1 h-px bg-border-main" />
          </div>

          {errorMessage && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 p-3.5 rounded-2xl text-xs font-mono flex items-center gap-2 animate-shake">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div className="space-y-1.5">
              <label className="text-foreground font-bold uppercase tracking-wider block">
                EMAIL ATAU NOMOR HP
              </label>
              <input
                type="text"
                required
                placeholder="pemain@kastabola.com / 0812..."
                value={form.emailOrPhone}
                onChange={(e) =>
                  setForm({ ...form, emailOrPhone: e.target.value })
                }
                className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-foreground font-bold uppercase tracking-wider block">
                  PASSWORD
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-[10px] text-brand-gold hover:underline"
                >
                  Lupa Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full bg-subcard border border-border-main rounded-xl px-4 py-3 pr-10 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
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
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-4 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 mt-6 disabled:opacity-50 active:scale-[0.99] cursor-pointer"
            >
              {loginMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin text-btn-volt-text" />
              ) : (
                "MASUK AKUN ➔"
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-border-main text-center text-xs font-mono">
            <span className="text-brand-muted">
              Belum punya akun Kastabola?{" "}
            </span>
            <Link
              href={`/auth/register?callbackUrl=${encodeURIComponent(callbackUrl)}${
                actionContext ? `&action=${actionContext}` : ""
              }`}
              className="text-brand-volt font-bold hover:underline"
            >
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="bg-background min-h-screen text-foreground font-sans flex items-center justify-center p-4 sm:p-6 select-none relative overflow-hidden transition-colors">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-volt/5 rounded-full blur-[120px] pointer-events-none" />

      <Suspense
        fallback={
          <div className="font-mono text-xs text-brand-volt flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> MEMUAT GAME AUTH
            ENGINE...
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
    </div>
  );
}