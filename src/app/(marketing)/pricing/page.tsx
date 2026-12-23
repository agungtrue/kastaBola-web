"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FadeIn from "@/components/styles/FadeIn";
import {
  CheckCircle2,
  Crown,
  Clock,
  Calendar,
  ShieldCheck,
  ArrowRight,
  CalendarPlus,
  Gift,
  Globe,
  Loader2,
  UserCheck,
  Sparkles,
} from "lucide-react";
import {
  useMyActiveSubscription,
  useSubscriptionPlans,
} from "@/features/subscriptions/hooks/useSubscriptions";

function PricingContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("eventId");
  const organizerId = searchParams.get("organizerId");

  const { activeSubscription, hasActivePass } = useMyActiveSubscription(
    organizerId ?? undefined,
  );
  const { data: apiPlans = [] } = useSubscriptionPlans();

  // Match berdasarkan `code` karena PPE & Kasta Pro sama-sama bertipe PAY_PER_EVENT
  const ppePlan = apiPlans.find((p) => p.code === "PPE_MATCHDAY");
  const plusPlan = apiPlans.find(
    (p) => p.code === "KASTA_PLUS_MONTHLY" || p.type === "MONTHLY_SUBS",
  );
  const proPlan = apiPlans.find((p) => p.code === "PPE_MATCHDAY_PRO");

  const ppePrice = ppePlan ? Number(ppePlan.price) : 89000;
  const plusPrice = plusPlan ? Number(plusPlan.price) : 199000;
  const proPrice = proPlan ? Number(proPlan.price) : 299000;

  const buildCheckoutHref = (planKey: string) => {
    const params = new URLSearchParams();
    params.set("plan", planKey);
    if (eventId) params.set("eventId", eventId);
    if (organizerId) params.set("organizerId", organizerId);
    return `/checkout?${params.toString()}`;
  };

  const featuresList = [
    "Papan Skor Digital & Engine Live Update",
    "Pencatatan Otomatis Gol, Assist & MVP Match",
    "Sinkronisasi Langsung ke Tim/Player Card",
    "Halaman Profil Publik Tim, Statistik & Riwayat Hasil Pertandingan",
  ];

  const proExclusiveFeatures = [
    "Official Resmi KastaBola hadir langsung di pinggir lapangan",
    "Terima beres statistik (gol, assist, kartu & MVP) tanpa perlu input sendiri",
    "Asisten operasional & teknis turnamen selama acara berlangsung",
    "Verifikasi & pendampingan Digital Player ID peserta di lokasi",
  ];

  return (
    <div className="bg-background min-h-screen text-foreground font-sans pt-16 pb-24 md:pt-24 md:pb-28 select-none relative overflow-hidden transition-colors">
      {/* Subtle Tactical Pitch Grid Overlay */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(var(--brand-volt) 1px, transparent 1px),
            linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Background Ambient Glows */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[760px] h-[320px] bg-brand-volt/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-24 right-10 w-[380px] h-[380px] bg-brand-gold/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-7xl">
        {/* ==================== ACTIVE SUBSCRIPTION BANNER ==================== */}
        {hasActivePass && activeSubscription && (
          <div className="max-w-4xl mx-auto mb-10 bg-brand-volt/10 border border-brand-volt/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs shadow-lg">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-brand-volt">
                <Crown className="w-3.5 h-3.5" /> PAKET AKTIF SAAT INI
              </span>
              <p className="font-bold text-foreground text-sm">
                {activeSubscription.plan?.name || "KASTA PLUS PASS"} • Sisa
                Kuota:{" "}
                <span className="text-brand-volt">
                  {activeSubscription.remainingPremiumQuota} Premium Event
                </span>
              </p>
            </div>
            <span className="text-[11px] text-brand-muted">
              Berlaku s/d{" "}
              <strong className="text-foreground">
                {new Date(activeSubscription.endDate).toLocaleDateString(
                  "id-ID",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  },
                )}
              </strong>
            </span>
          </div>
        )}

        {/* ==================== HEADER SECTION ==================== */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-4">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-foreground leading-[1.05]">
            INVESTASI{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-volt via-foreground to-brand-gold">
              KOMUNITAS & TIM
            </span>{" "}
            KAMU
          </h1>

          <p className="text-xs sm:text-sm font-mono text-brand-muted leading-relaxed max-w-2xl mx-auto">
            Pilih fleksibilitas bayar per event (PPE), langganan bulanan hemat
            (Plus), atau layanan harian terima beres bersama Official Resmi
            KastaBola (Pro).
          </p>
        </div>

        {/* ==================== STARTER PLAN (FREE) ==================== */}
        <FadeIn delay={100}>
          <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-8 mb-14 sm:mb-16 relative overflow-hidden shadow-2xl group hover:border-brand-volt/40 transition-all">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-border-main">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-btn-volt-bg text-btn-volt-text font-mono font-black text-[10px] px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-flex items-center gap-1">
                    <Gift className="w-3 h-3 fill-current" /> 100% GRATIS
                  </span>
                  <span className="text-[11px] font-mono font-bold text-brand-muted uppercase tracking-widest">
                    STARTER PLAN • SELAMANYA
                  </span>
                </div>

                <div className="flex items-baseline gap-2.5">
                  <span className="font-black text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight">
                    IDR 0
                  </span>
                  <span className="text-xs text-brand-volt font-mono font-bold uppercase bg-brand-volt/10 border border-brand-volt/20 px-2 py-0.5 rounded-md">
                    / Gratis Tanpa Batas Waktu
                  </span>
                </div>
              </div>

              <Link
                href="/auth/register"
                className="w-full md:w-auto bg-subcard hover:bg-btn-volt-bg hover:text-btn-volt-text border border-border-main hover:border-brand-volt text-foreground font-mono font-black px-6 py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-md active:scale-[0.99]"
              >
                <span>BUAT AKUN GRATIS</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Grid 3 Fitur Gratis */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 pt-6 font-mono">
              <div className="bg-subcard border border-border-main hover:border-brand-volt/30 p-5 rounded-2xl space-y-3 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-brand-volt/10 border border-brand-volt/20 flex items-center justify-center text-brand-volt">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-foreground text-sm uppercase">
                  BUAT TIM & ATUR LINE UP
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Bebas daftarkan klub kamu, atur logo, domisili homeground,
                  formasi & line up serta undang pemain tanpa batasan jumlah
                  roster.
                </p>
              </div>

              <div className="bg-subcard border border-border-main hover:border-brand-volt/30 p-5 rounded-2xl space-y-3 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-brand-volt/10 border border-brand-volt/20 flex items-center justify-center text-brand-volt">
                  <Globe className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-foreground text-sm uppercase">
                  URL PUBLIK PEMAIN, TIM/EO
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Dapatkan link publik resmi untuk profil klub dan Kartu Pemain
                  (FUT Style Card) yang mudah dibagikan ke sosmed.
                </p>
              </div>

              <div className="bg-subcard border border-border-main hover:border-brand-volt/30 p-5 rounded-2xl space-y-3 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-brand-volt/10 border border-brand-volt/20 flex items-center justify-center text-brand-volt">
                  <CalendarPlus className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-foreground text-sm uppercase">
                  BUAT EVENT & SHARE LINK
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Terbitkan jadwal Open Play, FEO, atau Sparing secara gratis,
                  lalu bagikan URL Event langsung ke grup WA.
                </p>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* ==================== PREMIUM SECTION DIVIDER ==================== */}
        <div className="flex items-center justify-center gap-4 mb-9 sm:mb-11 max-w-3xl mx-auto">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border-main to-brand-volt/40" />
          <div className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[11px] sm:text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shrink-0 shadow-sm">
            KASTABOLA PREMIUM FEATURE
          </div>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-border-main to-brand-volt/40" />
        </div>

        {/* ==================== 3 PRICING BOXES ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 lg:gap-6 xl:gap-8 w-full items-stretch">
          {/* BOX 1: PPE MATCHDAY (24 JAM) */}
          <FadeIn delay={200} className="w-full">
            <div className="bg-card border border-border-main hover:border-brand-volt/50 p-5 sm:p-7 rounded-3xl flex flex-col justify-between relative shadow-2xl h-full transition-all group overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-brand-volt/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-brand-muted uppercase bg-subcard px-2.5 py-1 rounded-lg border border-border-main inline-flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-brand-volt" /> PAY PER EVENT
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase text-brand-muted bg-subcard px-2.5 py-1 rounded-lg border border-border-main">
                    SELF-SERVICE
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-2xl sm:text-3xl uppercase text-foreground group-hover:text-brand-volt transition-colors tracking-tight">
                    {ppePlan?.name || "PPE MATCHDAY"}
                  </h3>
                  <p className="text-xs font-mono text-brand-muted mt-1.5 leading-relaxed">
                    Ideal untuk tim, EO, & komunitas yang suka laga sparing, fun
                    game, atau laga patungan. Fleksibel, bayar per laga.
                  </p>
                </div>

                <div className="py-3.5 border-y border-border-main space-y-1.5">
                  {/* <div className="flex items-center gap-2 font-mono">
                    <span className="text-xs sm:text-sm text-brand-muted line-through decoration-red-500/80 decoration-2 font-bold">
                      IDR 129.000
                    </span>
                    <span className="text-[10px] font-black uppercase bg-brand-volt/15 text-brand-volt border border-brand-volt/30 px-2 py-0.5 rounded-md">
                      HEMAT 31%
                    </span>
                  </div> */}

                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-black text-3xl xl:text-4xl text-foreground tracking-tight">
                      IDR {ppePrice.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-brand-volt font-mono font-bold uppercase">
                      /{" "}
                      {ppePlan?.durationDays
                        ? `${ppePlan.durationDays * 24} Jam`
                        : "24 Jam"}
                    </span>
                  </div>
                </div>

                <div className="bg-subcard p-3.5 rounded-2xl border border-border-main font-mono text-xs space-y-1">
                  <div className="flex items-center gap-2 text-brand-volt font-bold">
                    <Clock className="w-4 h-4 shrink-0" /> MASA AKTIF:{" "}
                    {ppePlan?.durationDays
                      ? `${ppePlan.durationDays * 24} JAM`
                      : "24 JAM"}
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-brand-muted leading-normal">
                    Akses sistem live match, pencatatan statistik mandiri, dan
                    laporan berlaku selama 24 jam sejak dimulai.
                  </p>
                </div>

                <div className="bg-brand-volt/5 border border-brand-volt/25 p-3.5 rounded-2xl font-mono text-[10px] sm:text-[11px] text-foreground/90 leading-relaxed space-y-1">
                  <div>
                    <span className="font-bold text-foreground">
                      Patungan (20 Pemain/2 Tim):
                    </span>{" "}
                    Cuma{" "}
                    <span className="text-brand-volt font-bold">
                      ~Rp 4.500 / orang
                    </span>
                    . Lebih murah dari air mineral Rp 5.000.
                  </div>
                  <div className="text-brand-muted text-[9px] sm:text-[10px]">
                    *Ditanggung 1 tim (10 pemain): hanya{" "}
                    <span className="text-foreground font-bold">
                      Rp 8.900 / pemain
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <span className="text-[10px] font-mono text-brand-muted uppercase tracking-widest block font-bold">
                    FITUR YANG DIDAPATKAN:
                  </span>
                  <ul className="space-y-2.5 text-xs font-mono text-foreground/90">
                    {featuresList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-brand-volt shrink-0 mt-0.5" />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-volt shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        Kuota PREMIUM Event max {ppePlan?.maxPremiumQuota ?? 2}{" "}
                        kali
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-border-main">
                <Link
                  href={buildCheckoutHref(ppePlan?.code || "PPE_MATCHDAY")}
                  className="w-full text-center bg-subcard hover:bg-btn-volt-bg border border-border-main hover:border-brand-volt text-foreground hover:text-btn-volt-text font-mono font-black py-3.5 px-4 rounded-2xl transition-all duration-300 uppercase tracking-wider text-[11px] flex items-center justify-center gap-2 shadow-lg active:scale-[0.99]"
                >
                  <span>AKTIVASI PPE ({Math.round(ppePrice / 1000)}K)</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </FadeIn>

          {/* BOX 2: KASTA PLUS MONTHLY (30 HARI) */}
          <FadeIn delay={300} className="w-full">
            <div className="bg-gradient-to-b from-brand-volt/[0.06] via-card to-card border-2 border-brand-volt p-5 sm:p-7 rounded-3xl flex flex-col justify-between relative shadow-2xl shadow-brand-volt/10 h-full transition-all group">
              <div className="absolute -top-3.5 right-4 sm:right-6 z-10 bg-gradient-to-r from-brand-volt to-brand-gold text-brand-dark font-mono font-black text-[9px] sm:text-[10px] px-3.5 py-1 rounded-full uppercase tracking-widest inline-flex items-center gap-1 shadow-lg">
                <Crown className="w-3 h-3 fill-current" /> PALING HEMAT
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 flex-wrap pt-1 sm:pt-0">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-brand-volt uppercase bg-brand-volt/10 px-2.5 py-1 rounded-lg border border-brand-volt/30 inline-flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-brand-volt" /> MONTHLY
                    PASS
                  </span>
                  <span className="text-[10px] font-mono text-brand-volt font-bold bg-brand-volt/10 border border-brand-volt/25 px-2.5 py-1 rounded-lg">
                    SELF-SERVICE
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-2xl sm:text-3xl uppercase text-foreground group-hover:text-brand-volt transition-colors flex items-center gap-2 flex-wrap tracking-tight">
                    KASTA
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-volt via-foreground to-brand-gold">
                      PLUS
                    </span>{" "}
                    MONTHLY
                  </h3>
                  <p className="text-xs font-mono text-brand-muted mt-1.5 leading-relaxed">
                    Ideal untuk tim & EO yang rutin bertanding. Input mandiri
                    tanpa batas, plus {plusPlan?.maxPremiumQuota ?? 6}x PREMIUM
                    Event setiap bulan.
                  </p>
                </div>

                <div className="py-3.5 border-y border-border-main space-y-1.5">
                  {/* <div className="flex items-center gap-2 font-mono">
                    <span className="text-xs sm:text-sm text-brand-muted line-through decoration-red-500/80 decoration-2 font-bold">
                      IDR 349.000
                    </span>
                    <span className="text-[10px] font-black uppercase bg-brand-volt/15 text-brand-volt border border-brand-volt/30 px-2 py-0.5 rounded-md">
                      DISKON 43%
                    </span>
                  </div> */}

                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-black text-3xl xl:text-4xl text-foreground tracking-tight">
                      IDR {plusPrice.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-brand-volt font-mono font-bold uppercase">
                      / {plusPlan?.durationDays ?? 30} HARI
                    </span>
                  </div>
                </div>

                <div className="bg-subcard p-3.5 rounded-2xl border border-brand-volt/40 font-mono text-xs space-y-1">
                  <div className="flex items-center gap-2 text-brand-volt font-bold">
                    <Calendar className="w-4 h-4 shrink-0" /> MASA AKTIF:{" "}
                    {plusPlan?.durationDays ?? 30} HARI PENUH
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-brand-muted leading-normal">
                    Bebas menginput pertandingan, menggelar event FEO/Open List,
                    dan mengelola statistik secara mandiri selama 1 bulan.
                  </p>
                </div>

                <div className="bg-brand-volt/5 border border-brand-volt/25 p-3.5 rounded-2xl font-mono text-[10px] sm:text-[11px] text-foreground/90 leading-relaxed space-y-1">
                  <div>
                    <span className="font-bold text-foreground">
                      Rutin bikin match 4x sebulan?
                    </span>{" "}
                    Cuma ~Rp 49.750 / Event.{" "}
                    <span className="text-brand-volt font-bold">
                      Hemat Rp 157.000 / bulan
                    </span>{" "}
                    vs bayar PPE 4x!
                  </div>
                  <div className="text-brand-muted text-[9px] sm:text-[10px]">
                    *Baru bikin 3 event sudah untung{" "}
                    <span className="text-foreground font-bold">Rp 68.000</span>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <span className="text-[10px] font-mono text-brand-muted uppercase tracking-widest block font-bold">
                    SEMUA FITUR PPE + AKSES BULANAN:
                  </span>
                  <ul className="space-y-2.5 text-xs font-mono text-foreground">
                    {featuresList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-brand-volt shrink-0 mt-0.5" />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-volt shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        Kuota PREMIUM Event max {plusPlan?.maxPremiumQuota ?? 6}{" "}
                        kali
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-border-main">
                <Link
                  href={buildCheckoutHref(
                    plusPlan?.code || "KASTA_PLUS_MONTHLY",
                  )}
                  className="w-full text-center bg-btn-volt-bg hover:opacity-90 text-btn-volt-text font-mono font-black py-3.5 px-4 rounded-2xl transition-all duration-300 uppercase tracking-wider text-[11px] flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/15 active:scale-[0.99]"
                >
                  <span>AKTIVASI KASTA PLUS</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </FadeIn>

          {/* BOX 3: KASTA PRO (OFFICIAL ON-SITE) */}
          <FadeIn delay={400} className="w-full">
            <div className="bg-gradient-to-b from-brand-gold/[0.10] via-card to-card border-2 border-brand-gold/80 hover:border-brand-gold p-5 sm:p-7 rounded-3xl flex flex-col justify-between relative shadow-2xl shadow-brand-gold/15 h-full transition-all group">
              <div className="absolute -top-3.5 right-4 sm:right-6 z-10 bg-brand-gold text-brand-dark font-mono font-black text-[9px] sm:text-[10px] px-3.5 py-1 rounded-full uppercase tracking-widest inline-flex items-center gap-1 shadow-lg">
                TERIMA BERES
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 flex-wrap pt-1 sm:pt-0">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-brand-gold uppercase bg-brand-gold/10 px-2.5 py-1 rounded-lg border border-brand-gold/30 inline-flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-brand-gold" />
                    PAY PER EVENT
                  </span>
                  <span className="text-[10px] font-mono text-brand-gold font-bold bg-brand-gold/10 border border-brand-gold/25 px-2.5 py-1 rounded-lg">
                    OFFICIAL ON-SITE
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-2xl sm:text-3xl uppercase text-foreground group-hover:text-brand-gold transition-colors flex items-center gap-2 flex-wrap tracking-tight">
                    KASTA
                    <span className="text-brand-gold">PRO</span>
                  </h3>
                  <p className="text-xs font-mono text-brand-muted mt-1.5 leading-relaxed">
                    Khusus turnamen & event harian yang ingin tampil
                    profesional. Official resmi KastaBola turun langsung sebagai
                    pencatat & asisten lapangan.
                  </p>
                </div>

                <div className="py-3.5 border-y border-border-main space-y-1.5">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[10px] font-black uppercase bg-brand-gold/15 text-brand-gold border border-brand-gold/30 px-2 py-0.5 rounded-md">
                      PREMIUM PRO EVENT • PER HARI EVENT
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-black text-3xl xl:text-4xl text-foreground tracking-tight">
                      IDR {proPrice.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-brand-gold font-mono font-bold uppercase">
                      / HARI EVENT
                    </span>
                  </div>
                </div>

                <div className="bg-subcard p-3.5 rounded-2xl border border-brand-gold/40 font-mono text-xs space-y-1">
                  <div className="flex items-center gap-2 text-brand-gold font-bold">
                    <UserCheck className="w-4 h-4 shrink-0" /> OFFICIAL &
                    ASISTEN LAPANGAN
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-brand-muted leading-normal">
                    Semua tim & pemain cukup fokus bertanding didampingi EO &
                    OFFICIAL KastaBola. Data pertandingan dan statistik diinput
                    langsung oleh tim resmi KastaBola dari pinggir lapangan.
                  </p>
                </div>

                <div className="bg-brand-gold/10 border border-brand-gold/30 p-3.5 rounded-2xl font-mono text-[10px] sm:text-[11px] text-foreground/90 leading-relaxed space-y-1">
                  <div>
                    <span className="font-bold text-foreground">
                      Bebas repot di pinggir lapangan!
                    </span>{" "}
                    Cocok untuk turnamen 4–16 tim yang butuh validitas statistik
                    tinggi & dukungan operasional penuh.
                  </div>
                  <div className="text-brand-muted text-[9px] sm:text-[10px]">
                    *Booking jadwal official minimal H-3 sebelum kick-off.
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <span className="text-[10px] font-mono text-brand-muted uppercase tracking-widest block font-bold">
                    SEMUA FITUR PREMIUM + LAYANAN PRO:
                  </span>
                  <ul className="space-y-2.5 text-xs font-mono text-foreground">
                    {proExclusiveFeatures.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        Semua fitur Live Score, Player Card & Profil Publik
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-border-main">
                <Link
                  href={buildCheckoutHref(proPlan?.code || "PPE_MATCHDAY_PRO")}
                  className="w-full text-center bg-brand-gold hover:opacity-90 text-brand-dark font-mono font-black py-3.5 px-4 rounded-2xl transition-all duration-300 uppercase tracking-wider text-[11px] flex items-center justify-center gap-2 shadow-lg shadow-brand-gold/20 active:scale-[0.99]"
                >
                  <span>
                    BOOKING KASTA PRO ({Math.round(proPrice / 1000)}K)
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* ==================== FOOTNOTE TRANSPARANSI ==================== */}
        <div className="mt-14 sm:mt-16 max-w-3xl mx-auto bg-card/80 border border-border-main rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left font-mono text-xs text-brand-muted leading-relaxed">
          <ShieldCheck className="w-5 h-5 text-brand-volt shrink-0" />
          <p>
            <span className="text-foreground font-bold">
              Tanpa Biaya Tersembunyi.
            </span>{" "}
            Semua fitur digital aktif di ketiga paket. Khusus{" "}
            <span className="text-brand-gold font-bold">Kasta Pro</span> hanya
            tersedia harian karena mencakup kehadiran personil official resmi
            KastaBola di lokasi.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <>
      <Header />
      <Suspense
        fallback={
          <div className="bg-background min-h-screen flex items-center justify-center font-mono text-xs text-brand-volt gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>MEMUAT KATALOG PAKET...</span>
          </div>
        }
      >
        <PricingContent />
      </Suspense>
      <Footer />
    </>
  );
}