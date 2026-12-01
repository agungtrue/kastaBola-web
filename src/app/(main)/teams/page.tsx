"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FadeIn from "@/components/styles/FadeIn";
import { DirectoryLoadMore } from "@/components/DirectoryLoadMore";
import { PlusCircle, Loader2, SearchX } from "lucide-react";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  PublicTeamsFilter,
  TeamFilterStatus,
  TeamSortOption,
} from "@/features/teams/types/team.types";
import { usePublicTeams } from "@/features/teams/hooks/usePublicTeams";
import { TeamsFilterBar } from "@/features/teams/components/TeamsFilterBar";
import { TeamPublicCard } from "@/features/teams/components/TeamPublicCard";

const INITIAL_FILTERS: PublicTeamsFilter = {
  search: "",
  region: "Semua Region",
  status: "ALL" as TeamFilterStatus,
  sortBy: "WIN_RATE" as TeamSortOption,
};

export default function PublicTeamsPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const createTeamHref = isAuthenticated
    ? "/dashboard"
    : "/login?redirect=/dashboard";

  const [filters, setFilters] = useState<PublicTeamsFilter>(INITIAL_FILTERS);

  const debouncedSearch = useDebouncedValue(filters.search, 350);

  const queryFilters = useMemo<PublicTeamsFilter>(
    () => ({
      ...filters,
      search: debouncedSearch,
    }),
    [filters, debouncedSearch],
  );

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = usePublicTeams(queryFilters, 12);

  const teams = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const latestMeta = data?.pages[data.pages.length - 1]?.meta;

  const summaryStats = useMemo(() => {
    const serverSummary = data?.pages[0]?.summary;
    if (serverSummary) {
      return serverSummary;
    }

    const totalTeams = teams.length;
    const totalPlayers = teams.reduce((acc, t) => acc + t.totalSquad, 0);
    const avgWinRate =
      totalTeams > 0
        ? Math.round(teams.reduce((acc, t) => acc + t.winRate, 0) / totalTeams)
        : 0;

    return { totalTeams, totalPlayers, avgWinRate };
  }, [data, teams]);

  const handleUpdateFilters = (next: Partial<PublicTeamsFilter>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans transition-colors">
      <Header />

      <main className="flex-grow">
        {/* 1. HERO & DIRECTORY HEADER */}
        <section className="relative bg-background pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden border-b border-border-main">
          {/* Efek Grid Lapangan */}
          <div
            className="absolute inset-0 opacity-15 dark:opacity-15 pointer-events-none transition-opacity bg-cover bg-center"
            style={{
              backgroundImage: `
              url('/banner_lap_3.jpg'),
              linear-gradient(var(--brand-volt) 1px, transparent 1px),
              linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)
            `,
              backgroundSize: "cover, 50px 50px, 50px 50px",
              backgroundPosition: "center, 0 0, 0 0",
            }}
          />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-4 max-w-3xl">
                <FadeIn delay={100}>
                  <h1 className="font-black text-4xl sm:text-6xl uppercase leading-none tracking-tight text-foreground">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                      Official TEAM
                    </span>
                  </h1>
                </FadeIn>

                <FadeIn delay={150}>
                  <p className="text-xs sm:text-sm md:text-base text-foreground font-mono leading-relaxed max-w-2xl">
                    Jelajahi profil klub amatir & komunitas sepak bola di
                    ekosistem Kastabola. Pantau{" "}
                    <span className="font-bold">
                      Win Rate, total skuad, rekor bertanding
                    </span>
                    , hingga ajak sparring langsung.
                  </p>
                </FadeIn>
              </div>

              {/* MINI COMMUNITY METRICS (GLOBAL SUMMARY) */}
              <FadeIn delay={200}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 font-mono shrink-0">
                  <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                    <span className="text-[9px] text-brand-muted uppercase block">
                      TIM AKTIF
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-brand-volt">
                      {summaryStats.totalTeams}
                    </span>
                  </div>

                  <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                    <span className="text-[9px] text-brand-muted uppercase block">
                      TOTAL SKUAD
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-foreground">
                      {summaryStats.totalPlayers}
                    </span>
                  </div>

                  {/* <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                    <span className="text-[9px] text-brand-muted uppercase block">
                      AVG WIN RATE
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-brand-gold">
                      {summaryStats.avgWinRate}%
                    </span>
                  </div> */}
                </div>
              </FadeIn>
            </div>

            {/* SEARCH & FILTER BAR */}
            <FadeIn delay={250}>
              <TeamsFilterBar
                filters={filters}
                totalFound={summaryStats.totalTeams}
                onChange={handleUpdateFilters}
                onReset={handleResetFilters}
              />
            </FadeIn>
          </div>
        </section>

        {/* 2. TEAMS GRID LIST */}
        <section className="py-12 sm:py-16 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            {isFetching && !isLoading && !isFetchingNextPage && (
              <div className="flex items-center justify-end gap-2 font-mono text-[11px] text-brand-volt">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>MEMPERBARUI DAFTAR TIM...</span>
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="bg-card border border-border-main rounded-3xl p-6 h-80 animate-pulse space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-subcard" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-subcard rounded w-2/3" />
                        <div className="h-3 bg-subcard rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-28 bg-subcard rounded-2xl" />
                    <div className="h-10 bg-subcard rounded-xl" />
                  </div>
                ))}
              </div>
            ) : teams.length === 0 ? (
              <div className="bg-card border border-border-main rounded-3xl p-10 sm:p-14 text-center space-y-4 font-mono max-w-xl mx-auto shadow-xl">
                <div className="w-14 h-14 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-muted">
                  <SearchX className="w-7 h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-black uppercase text-foreground">
                  TIM TIDAK DITEMUKAN
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Tidak ada tim yang cocok dengan kata kunci{" "}
                  <span className="text-foreground font-bold">
                    &quot;{filters.search || filters.region}&quot;
                  </span>
                  . Coba ubah filter region atau kata kunci pencarian.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="bg-btn-volt-bg text-btn-volt-text font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer"
                  >
                    TAMPILKAN SEMUA TIM
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teams.map((team) => (
                    <TeamPublicCard key={team.id} team={team} />
                  ))}
                </div>

                <DirectoryLoadMore
                  loadedCount={teams.length}
                  totalItems={latestMeta?.totalItems ?? teams.length}
                  hasNextPage={Boolean(hasNextPage)}
                  isFetchingNextPage={isFetchingNextPage}
                  onLoadMore={() => fetchNextPage()}
                  itemLabel="tim"
                />
              </>
            )}
          </div>
        </section>

        {/* 3. CTA DAFTARKAN TIM */}
        <section className="bg-card py-16 border-t border-border-main text-center relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-brand-volt/5 rounded-full blur-[110px] pointer-events-none" />

          <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5 relative z-10">

            <h2 className="font-black text-2xl sm:text-4xl text-foreground uppercase tracking-tight">
              TIM KAMU BELUM TERDAFTAR DI{" "}
              <span className="text-brand-volt">KASTABOLA?</span>
            </h2>

            <p className="font-mono text-xs sm:text-sm text-brand-muted max-w-xl mx-auto leading-relaxed">
              Buat profil resmi tim kamu sekarang, kelola daftar pemain, atur
              formasi line-up, dan kumpulkan statistik pertandingan resmi secara
              otomatis.
            </p>

            <div className="pt-2">
              <Link
                href={createTeamHref}
                className="inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-mono font-black text-xs sm:text-sm px-8 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all shadow-xl shadow-brand-volt/10"
              >
                <span>
                  {isAuthenticated
                    ? "DAFTARKAN TIM SEKARANG"
                    : "LOGIN & DAFTARKAN TIM"}
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}