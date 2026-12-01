"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FadeIn from "@/components/styles/FadeIn";
import { DirectoryLoadMore } from "@/components/DirectoryLoadMore";
import {
  PlusCircle,
  Loader2,
  SearchX,
  CalendarPlus,
  Coins,
  Swords,
} from "lucide-react";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  OrganizerFilterCategory,
  OrganizerSortOption,
  PublicOrganizersFilter,
} from "@/features/organizers/types/organizer.types";
import { usePublicOrganizers } from "@/features/organizers/hooks/usePublicOrganizers";
import { OrganizersFilterBar } from "@/features/organizers/components/OrganizersFilterBar";
import { OrganizerPublicCard } from "@/features/organizers/components/OrganizerPublicCard";

const INITIAL_FILTERS: PublicOrganizersFilter = {
  search: "",
  region: "Semua Region",
  category: "ALL" as OrganizerFilterCategory,
  sortBy: "MOST_EVENTS" as OrganizerSortOption,
};

export default function PublicEoDirectoryPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const createEoHref = isAuthenticated
    ? "/dashboard/eo"
    : "/login?redirect=/dashboard/eo";

  const [filters, setFilters] =
    useState<PublicOrganizersFilter>(INITIAL_FILTERS);

  const debouncedSearch = useDebouncedValue(filters.search, 350);

  const queryFilters = useMemo<PublicOrganizersFilter>(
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
  } = usePublicOrganizers(queryFilters, 12);

  const organizers = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const latestMeta = data?.pages[data.pages.length - 1]?.meta;

  const summaryMetrics = useMemo(() => {
    const serverSummary = data?.pages[0]?.summary;
    if (serverSummary) {
      return serverSummary;
    }

    return {
      totalEo: organizers.length,
      activeEvents: organizers.reduce(
        (acc, eo) => acc + eo.activeEventsCount,
        0,
      ),
      totalHosted: organizers.reduce((acc, eo) => acc + eo.totalEvents, 0),
    };
  }, [data, organizers]);

  const handleUpdateFilters = (next: Partial<PublicOrganizersFilter>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans transition-colors">
      <Header />

      <main className="flex-grow">
        {/* 1. SPORTY HERO & PUBLIC CREATE EO HEADER */}
        <section className="relative bg-background pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden border-b border-border-main">
          {/* Tactical Stadium Pitch Overlay */}
          <div
            className="absolute inset-0 opacity-15 dark:opacity-15 pointer-events-none transition-opacity bg-cover bg-center"
            style={{
              backgroundImage: `
                url('/banner_lap_1.jpg'),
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
                {/* <FadeIn delay={50}>
                  <div className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/25 px-4 py-1.5 rounded-full font-mono text-[10px] sm:text-xs text-brand-volt uppercase font-bold tracking-wider">
                    OFFICIAL EVENT ORGANIZER HUB
                  </div>
                </FadeIn> */}

                <FadeIn delay={100}>
                  <h1 className="font-black text-4xl sm:text-6xl uppercase leading-none tracking-tight text-foreground">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                      EVENT ORGANIZER
                    </span>
                  </h1>
                </FadeIn>

                <FadeIn delay={150}>
                  <p className="text-xs sm:text-sm md:text-base text-brand-muted font-mono leading-relaxed max-w-2xl">
                    Temukan operator pertandingan & penyelenggara trofeo
                    terpercaya di kotamu. Klik profil EO untuk melihat{" "}
                    <span className="text-foreground font-bold">
                      semua jadwal event aktif, rekam jejak matchday
                    </span>
                    , atau buat profil EO kamu sendiri secara gratis.
                  </p>
                </FadeIn>

                {/* PUBLIC CREATE EO ACTION BUTTON (AUTH-GUARDED) */}
                <FadeIn delay={200}>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1 font-mono">
                    <Link
                      href={createEoHref}
                      className="bg-btn-volt-bg text-btn-volt-text font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all shadow-xl shadow-brand-volt/15 inline-flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <span>
                        {isAuthenticated
                          ? "BUAT / DAFTARKAN EO"
                          : "LOGIN & BUAT EO GRATIS"}
                      </span>
                    </Link>

                    <Link
                      href="/events"
                      className="bg-card border border-border-main hover:border-brand-volt/50 text-foreground font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl uppercase tracking-wider transition-all inline-flex items-center justify-center gap-2"
                    >
                      <span>LIHAT SEMUA JADWAL EVENT ➔</span>
                    </Link>
                  </div>
                </FadeIn>
              </div>

              {/* AGGREGATE EO METRICS (GLOBAL SUMMARY) */}
              <FadeIn delay={220}>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 font-mono shrink-0">
                  <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                    <span className="text-[9px] text-brand-muted uppercase block">
                      PARTNER EO
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-foreground tabular-nums">
                      {summaryMetrics.totalEo}
                    </span>
                  </div>

                  <div className="bg-card border border-brand-volt/30 rounded-2xl px-3.5 py-3 text-center">
                    <span className="text-[9px] text-brand-volt font-bold uppercase block">
                      EVENT AKTIF
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-brand-volt tabular-nums">
                      {summaryMetrics.activeEvents}
                    </span>
                  </div>

                  <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                    <span className="text-[9px] text-brand-muted uppercase block">
                      TOTAL MATCHDAY
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-brand-gold tabular-nums">
                      {summaryMetrics.totalHosted}
                    </span>
                  </div>
                </div>
              </FadeIn>
            </div>

            {/* SEARCH & FILTER BAR */}
            <FadeIn delay={260}>
              <OrganizersFilterBar
                filters={filters}
                totalFound={summaryMetrics.totalEo}
                onChange={handleUpdateFilters}
                onReset={handleResetFilters}
              />
            </FadeIn>
          </div>
        </section>

        {/* 2. ORGANIZER CARDS GRID */}
        <section className="py-12 sm:py-16 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            {isFetching && !isLoading && !isFetchingNextPage && (
              <div className="flex items-center justify-end gap-2 font-mono text-[11px] text-brand-volt">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>MENYINKRONKAN DAFTAR EO...</span>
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
                    <div className="h-10 bg-subcard rounded-xl" />
                    <div className="h-20 bg-subcard rounded-2xl" />
                    <div className="h-10 bg-subcard rounded-xl" />
                  </div>
                ))}
              </div>
            ) : organizers.length === 0 ? (
              <div className="bg-card border border-border-main rounded-3xl p-10 sm:p-14 text-center space-y-4 font-mono max-w-xl mx-auto shadow-xl">
                <div className="w-14 h-14 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-muted">
                  <SearchX className="w-7 h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-black uppercase text-foreground">
                  EVENT ORGANIZER TIDAK DITEMUKAN
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Tidak ada profil EO yang cocok dengan pencarian{" "}
                  <span className="text-foreground font-bold">
                    &quot;{filters.search || filters.region}&quot;
                  </span>
                  . Coba ubah kata kunci atau filter region.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="bg-btn-volt-bg text-btn-volt-text font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer"
                  >
                    TAMPILKAN SEMUA EO
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {organizers.map((eo) => (
                    <OrganizerPublicCard key={eo.id} organizer={eo} />
                  ))}
                </div>

                <DirectoryLoadMore
                  loadedCount={organizers.length}
                  totalItems={latestMeta?.totalItems ?? organizers.length}
                  hasNextPage={Boolean(hasNextPage)}
                  isFetchingNextPage={isFetchingNextPage}
                  onLoadMore={() => fetchNextPage()}
                  itemLabel="EO"
                />
              </>
            )}
          </div>
        </section>

        {/* 3. BOTTOM CTA: CREATE EO & KLAIM FREE TRIAL */}
        <section className="bg-card py-16 sm:py-20 border-t border-border-main relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[280px] bg-brand-volt/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 space-y-10">
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              {/* <div className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[10px] sm:text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-widest">
                BUKA EO KAMU DI KASTABOLA
              </div> */}

              <h2 className="font-black text-2xl sm:text-4xl md:text-5xl text-foreground uppercase tracking-tight leading-tight">
                KELOLA OPEN PLAY & FEO{" "}
                <span className="text-brand-volt">SECARA PROFESIONAL</span>
              </h2>

              <p className="font-mono text-xs sm:text-sm text-brand-muted leading-relaxed">
                Buat halaman profil EO resmi kamu sekarang. Publikasikan jadwal
                matchday, terima pendaftaran tim/individu otomatis, dan pantau
                margin profit operasional tanpa ribet.
              </p>
            </div>

            {/* 3 KEUNGGULAN SINGKAT EO */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
              <div className="bg-subcard border border-border-main rounded-2xl p-5 space-y-2">
                <CalendarPlus className="w-5 h-5 text-brand-volt" />
                <h3 className="font-black text-sm text-foreground uppercase">
                  AUTO-DRAWING & JADWAL
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Susun bagan pertandingan trofeo FEO dan pembagian tim open
                  list dalam hitungan detik.
                </p>
              </div>

              <div className="bg-subcard border border-border-main rounded-2xl p-5 space-y-2">
                <Coins className="w-5 h-5 text-brand-gold" />
                <h3 className="font-black text-sm text-foreground uppercase">
                  FINANCIAL MATRIX
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Hitung otomatis biaya lapangan, wasit, media, hingga proyeksi
                  profit bersih per event.
                </p>
              </div>

              <div className="bg-subcard border border-border-main rounded-2xl p-5 space-y-2">
                <Swords className="w-5 h-5 text-brand-volt" />
                <h3 className="font-black text-sm text-foreground uppercase">
                  LIVE MATCH ENGINE
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Input skor, pencetak gol, assist, dan MVP langsung dari
                  pinggir lapangan.
                </p>
              </div>
            </div>

            <div className="text-center space-y-2.5">
              <Link
                href={createEoHref}
                className="inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-mono font-black text-xs sm:text-sm px-8 sm:px-10 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all shadow-xl shadow-brand-volt/15 active:scale-[0.98]"
              >
                <span>
                  {isAuthenticated
                    ? "CREATE EO SEKARANG"
                    : "LOGIN & CREATE EO GRATIS"}
                </span>
              </Link>
              <p className="font-mono text-[11px] text-brand-muted">
                Gratis manajemen pendaftaran • Termasuk{" "}
                <span className="text-brand-volt font-bold">
                  1x Kuota Event Pro Gratis
                </span>{" "}
                untuk EO baru
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}