"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useTeams } from "@/features/teams/hooks/useTeams";
import {
  useMyOrganizers,
  useMySubscription,
  useExploreData,
} from "@/features/dashboard/hooks/useDashboard";
import { CreateTeamDialog } from "@/features/teams/components/CreateTeamDialog";
import { useMySparingEvents } from "@/features/sparing/hooks/useSparing";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import Header from "@/components/Header";
import {
  Shield,
  Briefcase,
  Search,
  Plus,
  ArrowRight,
  Crown,
  Swords,
  Zap,
  MapPin,
  Users,
  CheckCircle2,
  Sparkles,
  Gamepad2,
  Calendar,
  ExternalLink,
  Trophy,
  Flame,
} from "lucide-react";
import { toast } from "sonner";

export default function UserDashboardPage() {
  const router = useRouter();
  const { data: userTeams, isLoading: isLoadingTeams } = useTeams();
  const { data: userOrganizers, isLoading: isLoadingOrganizers } =
    useMyOrganizers();
  const { data: activeSubs } = useMySubscription();
  const user = useAuthStore((s) => s.user);

  const { data: mySparings = [], isLoading: isLoadingSparings } =
    useMySparingEvents();

  // console.log({ activeSubs, userOrganizers, user, mySparings });

  return (
    <>
      <Header />
      <div className="bg-background min-h-screen text-foreground font-sans p-4 md:p-8 select-none relative overflow-hidden transition-colors">
        {/* Background Ambient Glows */}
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

        <div className="max-w-6xl mx-auto space-y-8 relative z-10">
          {/* ==================== 1. HEADER & SYSTEM STATUS ==================== */}
          <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-6 md:p-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 md:gap-6">
              <div className="min-w-0 space-y-1.5">
                {/* BADGE PLAN + NAMA USER */}
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  {activeSubs ? (
                    <span className="text-brand-volt font-black uppercase tracking-wider bg-brand-volt/10 px-3 py-1 rounded-full border border-brand-volt/30 inline-flex items-center gap-1.5 text-[10px] sm:text-xs">
                      {activeSubs?.plan?.name}
                    </span>
                  ) : (
                    <span className="text-brand-muted font-bold uppercase tracking-wider bg-subcard px-3 py-1 rounded-full border border-border-main inline-flex items-center gap-1.5 text-[10px] sm:text-xs">
                      STARTER PLAN
                    </span>
                  )}

                  {user?.fullName && (
                    <>
                      <span className="text-border-main">|</span>
                      <span className="text-brand-muted font-mono text-[11px] tracking-wide truncate max-w-[180px] sm:max-w-xs">
                        {user.fullName}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-foreground leading-tight">
                  DASHBOARD HUB
                </h1>

                <p className="text-xs font-mono text-brand-muted leading-relaxed">
                  Mulai mengelola tim, menerbitkan event, atau menggelar
                  pertandingan.
                </p>
              </div>

              {/* QUICK TEAM CREATE BUTTON — DIPAKSA FULL WIDTH DI MOBILE */}
              <div className="w-full md:w-auto shrink-0 [&>button]:w-full md:[&>button]:w-auto [&>button]:justify-center">
                <CreateTeamDialog
                  onSuccess={(newSlug) => router.push(`/t/${newSlug}`)}
                />
              </div>
            </div>
          </div>

          {/* ==================== 2. GAME MODE SELECTION (3 MAIN BOXES) ==================== */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* BOX 1: MY TEAM */}
              <div
                onClick={() => {
                  const mainTeam = userTeams?.[0];
                  if (mainTeam?.publicSlug) {
                    router.push(`/t/${mainTeam.publicSlug}`);
                  } else {
                    toast.success("Anda belum punya tim, Buat dulu yuk!");
                  }
                }}
                className="bg-card border border-border-main hover:border-brand-volt rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl hover:scale-[1.02]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-volt/5 rounded-full blur-2xl group-hover:bg-brand-volt/15 transition-all" />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider">
                      TIM UTAMA
                    </span>
                    <Users className="w-6 h-6 text-brand-volt group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h3 className="text-2xl font-black uppercase text-foreground group-hover:text-brand-volt transition-colors">
                      MY TEAM
                    </h3>
                    <p className="text-xs font-mono text-brand-muted mt-2 leading-relaxed">
                      Kelola daftar pemain, statistik tim, dan lengkapi data
                      profil klub kamu.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border-main flex items-center justify-between font-mono text-xs relative z-10">
                  <span className="text-brand-muted">
                    {userTeams?.length || 0} Tim Terdaftar
                  </span>
                  <span className="text-brand-volt font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    KELOLA TIM ➔
                  </span>
                </div>
              </div>

              {/* BOX 2: EVENT KOMUNITAS (FEO & OPEN LIST) */}
              <div
                onClick={() => router.push("/dashboard/eo")}
                className="bg-card border border-border-main hover:border-brand-gold rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl hover:scale-[1.02]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/5 rounded-full blur-2xl group-hover:bg-brand-gold/15 transition-all" />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-brand-gold/10 border border-brand-gold/30 text-brand-gold font-mono font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider">
                      Buat & Kelola Event
                    </span>
                    <Trophy className="w-6 h-6 text-brand-gold group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h3 className="text-2xl font-black uppercase text-foreground group-hover:text-brand-gold transition-colors">
                      EVENT KOMUNITAS
                    </h3>
                    <p className="text-xs font-mono text-brand-muted mt-2 leading-relaxed">
                      Terbitkan Open List main bareng, buat event FEO komersial,
                      atau kelola profil Komunitas kamu.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border-main flex items-center justify-between font-mono text-xs relative z-10">
                  <span className="text-brand-muted">
                    {userOrganizers?.length || 0} Profil EO
                  </span>
                  <span className="text-brand-gold font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    BUAT EVENT ➔
                  </span>
                </div>
              </div>

              {/* BOX 3: MATCH (SPARING & CASUAL PPE) */}
              <div
                onClick={() => router.push("/dashboard/matches/create")}
                className="bg-card border border-border-main hover:border-brand-volt rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl hover:scale-[1.02]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-volt/5 rounded-full blur-2xl group-hover:bg-brand-volt/15 transition-all" />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider flex items-center gap-1">
                      MODE VERSUS
                    </span>
                    <Swords className="w-6 h-6 text-brand-volt group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h3 className="text-2xl font-black uppercase text-foreground group-hover:text-brand-volt transition-colors">
                      MATCH & SPARING
                    </h3>
                    <p className="text-xs font-mono text-brand-muted mt-2 leading-relaxed">
                      Tantang tim lain dalam laga Sparing atau Fun Game santai
                      dengan pencatatan fitur PREMIUM Kastabola.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border-main flex items-center justify-between font-mono text-xs relative z-10">
                  <span className="text-brand-muted">Sparing & Fun Game</span>
                  <span className="text-brand-volt font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    CARI LAWAN ➔
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ==================== 3. RINGKASAN TIM & JADWAL SPARING SAYA ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* KOLOM KIRI: DAFTAR TIM SAYA */}
            <div className="bg-card border border-border-main rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-border-main pb-3">
                <span className="text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-brand-volt" /> TIM
                  TERDAFTAR ({userTeams?.length || 0})
                </span>
              </div>

              {isLoadingTeams ? (
                <div className="py-6 text-center font-mono text-xs text-brand-muted">
                  MEMUAT TIM...
                </div>
              ) : userTeams && userTeams.length > 0 ? (
                <div className="space-y-3 font-mono">
                  {userTeams.slice(0, 4).map((team) => (
                    <div
                      key={team.id}
                      onClick={() => router.push(`/t/${team.publicSlug}`)}
                      className="bg-subcard border border-border-main hover:border-brand-volt/50 p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <div className="w-9 h-9 rounded-full bg-card border border-border-main flex items-center justify-center font-bold text-xs text-brand-volt shrink-0 overflow-hidden">
                          {team.logoUrl ? (
                            <img
                              src={team.logoUrl}
                              alt={team.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            team.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="truncate">
                          <h4 className="font-bold text-foreground text-xs uppercase truncate">
                            {team.name}
                          </h4>
                          <p className="text-[10px] text-brand-muted flex items-center gap-1">
                            <MapPin className="w-2.5 h-2.5 text-brand-gold" />{" "}
                            {team.homeground || "Jakarta"}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-brand-muted" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-mono text-brand-muted py-4 text-center">
                  Belum ada tim yang dikelola.
                </p>
              )}
            </div>

            {/* KOLOM KANAN: JADWAL SPARING SAYA (organizerId = null) */}
            <div className="bg-card border border-border-main rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-border-main pb-3 font-mono">
                <span className="text-brand-gold font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-brand-gold" /> JADWAL
                  SPARING SAYA ({mySparings.length})
                </span>
                <button
                  type="button"
                  onClick={() => router.push("/dashboard/matches/create")}
                  className="text-[10px] font-bold text-brand-volt hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> BUAT SPARING
                </button>
              </div>

              {isLoadingSparings ? (
                <div className="py-6 text-center font-mono text-xs text-brand-muted">
                  MEMUAT JADWAL SPARING...
                </div>
              ) : mySparings.length > 0 ? (
                <div className="space-y-3 font-mono">
                  {mySparings.slice(0, 4).map((sparing: any) => {
                    const isOpenSlot =
                      (sparing.filledSlots ?? 0) < (sparing.maxSlots ?? 2);
                    return (
                      <div
                        key={sparing.id}
                        onClick={() => router.push(`/e/${sparing.slug}/manage`)}
                        className="bg-subcard border border-border-main hover:border-brand-gold/50 p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                sparing.isPremiumUnlocked
                                  ? "bg-brand-volt/15 text-brand-volt border border-brand-volt/30"
                                  : "bg-card text-brand-muted border border-border-main"
                              }`}
                            >
                              {sparing.isPremiumUnlocked
                                ? "VERIFIED STATS"
                                : "BASIC SCORE"}
                            </span>
                            {isOpenSlot && (
                              <span className="text-[9px] font-bold text-brand-gold bg-brand-gold/10 border border-brand-gold/25 px-2 py-0.5 rounded-full">
                                CARI LAWAN
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-foreground text-xs uppercase truncate">
                            {sparing.title}
                          </h4>
                          <p className="text-[10px] text-brand-muted flex items-center gap-1.5 truncate">
                            <Calendar className="w-2.5 h-2.5 text-brand-volt shrink-0" />
                            <span>
                              {new Date(sparing.eventDate).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "short",
                                },
                              )}{" "}
                              • {sparing.venueName}
                            </span>
                          </p>
                        </div>

                        <ArrowRight className="w-4 h-4 text-brand-muted shrink-0" />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center space-y-2 font-mono">
                  <p className="text-xs text-brand-muted">
                    Belum ada laga sparing yang dibuat.
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard/matches/create")}
                    className="text-[11px] font-bold text-brand-volt hover:underline cursor-pointer"
                  >
                    + Buat Sparing Pertama Sekarang
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
