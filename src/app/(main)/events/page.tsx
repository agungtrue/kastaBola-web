"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FadeIn from "@/components/styles/FadeIn";
import { DirectoryLoadMore } from "@/components/DirectoryLoadMore";
import { PlusCircle, Loader2, SearchX } from "lucide-react";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  EventStatusFilter,
  EventTypeFilter,
  PublicEventsFilter,
} from "@/features/events/types/event.types";
import { usePublicEvents } from "@/features/events/hooks/usePublicEvents";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { EventsFilterBar } from "@/features/events/components/EventsFilterBar";
import { EventPublicCard } from "@/features/events/components/EventPublicCard";

function EventsDirectoryContent() {
  const searchParams = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const createEventHref = isAuthenticated
    ? "/dashboard/eo"
    : "/login?redirect=/dashboard/eo";

  const [filters, setFilters] = useState<PublicEventsFilter>(() => {
    const locationParam =
      searchParams.get("location") ||
      searchParams.get("venue") ||
      searchParams.get("q") ||
      "";
    const dateParam = searchParams.get("date") || "";
    const rawType = searchParams.get("type") as EventTypeFilter | null;
    const rawStatus = searchParams.get("status") as EventStatusFilter | null;

    const validTypes: EventTypeFilter[] = [
      "ALL",
      "OPEN_MATCH",
      "FEO_MATCH",
      "MINI_LEAGUE",
    ];
    const validStatuses: EventStatusFilter[] = [
      "ALL",
      "LIVE",
      "UPCOMING",
      "COMPLETED",
    ];

    return {
      location: locationParam,
      date: dateParam,
      eventType: rawType && validTypes.includes(rawType) ? rawType : "ALL",
      status:
        rawStatus && validStatuses.includes(rawStatus) ? rawStatus : "ALL",
    };
  });

  useEffect(() => {
    const locationParam =
      searchParams.get("location") ||
      searchParams.get("venue") ||
      searchParams.get("q") ||
      "";
    const dateParam = searchParams.get("date") || "";
    const rawType = searchParams.get("type") as EventTypeFilter | null;
    const rawStatus = searchParams.get("status") as EventStatusFilter | null;

    setFilters((prev) => ({
      ...prev,
      location: locationParam || prev.location,
      date: dateParam || prev.date,
      eventType:
        rawType &&
        ["ALL", "OPEN_MATCH", "FEO_MATCH", "MINI_LEAGUE"].includes(rawType)
          ? rawType
          : prev.eventType,
      status:
        rawStatus &&
        ["ALL", "LIVE", "UPCOMING", "COMPLETED"].includes(rawStatus)
          ? rawStatus
          : prev.status,
    }));
  }, [searchParams]);

  useEffect(() => {
    const locationParam =
      searchParams.get("location") ||
      searchParams.get("venue") ||
      searchParams.get("q") ||
      "";
    const dateParam = searchParams.get("date") || "";
    const rawType = searchParams.get("type") as EventTypeFilter | null;
    const rawStatus = searchParams.get("status") as EventStatusFilter | null;

    setFilters({
      location: locationParam,
      date: dateParam,
      eventType:
        rawType &&
        ["ALL", "OPEN_MATCH", "FEO_MATCH", "MINI_LEAGUE"].includes(rawType)
          ? rawType
          : "ALL",
      status:
        rawStatus &&
        ["ALL", "LIVE", "UPCOMING", "COMPLETED"].includes(rawStatus)
          ? rawStatus
          : "ALL",
    });
  }, [searchParams]);

  const debouncedLocation = useDebouncedValue(filters.location, 350);

  const queryFilters = useMemo<PublicEventsFilter>(
    () => ({
      ...filters,
      location: debouncedLocation,
    }),
    [filters, debouncedLocation],
  );

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = usePublicEvents(queryFilters, 10);

  const events = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const latestMeta = data?.pages[data.pages.length - 1]?.meta;

  const metrics = useMemo(() => {
    const serverSummary = data?.pages[0]?.summary;
    if (serverSummary) {
      return serverSummary;
    }
    return {
      total: events.length,
      liveCount: events.filter((e) => e.status === "LIVE").length,
      openCount: events.filter(
        (e) => e.status === "UPCOMING" && e.filledSlots < e.maxSlots,
      ).length,
    };
  }, [data, events]);

  const handleUpdateFilters = (next: Partial<PublicEventsFilter>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters({
      location: "",
      date: "",
      eventType: "ALL",
      status: "ALL",
    });
  };

  return (
    <main className="flex-grow">
      {/* 1. SPORTY ARENA HERO & FILTER SECTION */}
      <section className="relative bg-background pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden border-b border-border-main">
        <div
          className="absolute inset-0 opacity-15 dark:opacity-15 pointer-events-none transition-opacity bg-cover bg-center"
          style={{
            backgroundImage: `
              url('/banner_lap_2.jpg'),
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
                  JADWAL{" "}
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                    EVENT & MATCHDAY
                  </span>
                </h1>
              </FadeIn>

              <FadeIn delay={150}>
                <p className="text-xs sm:text-sm md:text-base text-brand-muted font-mono leading-relaxed max-w-2xl">
                  Pantau pertandingan yang{" "}
                  <span className="text-foreground font-bold">
                    sedang berlangsung secara live
                  </span>
                  , amankan slot Open Play perorangan, atau daftarkan tim kamu
                  ke turnamen FEO terdekat.
                </p>
              </FadeIn>
            </div>

            {/* LIVE & SLOT COUNTERS */}
            <FadeIn delay={200}>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 font-mono shrink-0">
                <div className="bg-card border border-red-500/30 rounded-2xl px-3.5 py-3 text-center">
                  <span className="text-[9px] text-red-500 dark:text-red-400 font-bold uppercase flex items-center justify-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    LIVE NOW
                  </span>
                  <span className="text-lg sm:text-2xl font-black text-red-500 dark:text-red-400">
                    {metrics.liveCount}
                  </span>
                </div>

                <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                  <span className="text-[9px] text-brand-muted uppercase block">
                    OPEN SLOT
                  </span>
                  <span className="text-lg sm:text-2xl font-black text-brand-volt">
                    {metrics.openCount}
                  </span>
                </div>

                <div className="bg-card border border-border-main rounded-2xl px-3.5 py-3 text-center">
                  <span className="text-[9px] text-brand-muted uppercase block">
                    TOTAL EVENT
                  </span>
                  <span className="text-lg sm:text-2xl font-black text-foreground">
                    {metrics.total}
                  </span>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* SEARCH & FILTER BAR */}
          <FadeIn delay={250}>
            <EventsFilterBar
              filters={filters}
              totalFound={metrics.total}
              liveCount={metrics.liveCount}
              onChange={handleUpdateFilters}
              onReset={handleResetFilters}
            />
          </FadeIn>
        </div>
      </section>

      {/* 2. EVENTS FEED GRID */}
      <section className="py-12 sm:py-16 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          {isFetching && !isLoading && !isFetchingNextPage && (
            <div className="flex items-center justify-end gap-2 font-mono text-[11px] text-brand-volt">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>MENYINKRONKAN JADWAL MATCHDAY...</span>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-card border border-border-main rounded-3xl p-6 h-80 animate-pulse space-y-4"
                >
                  <div className="flex justify-between">
                    <div className="h-6 bg-subcard rounded-lg w-1/3" />
                    <div className="h-6 bg-subcard rounded-lg w-1/4" />
                  </div>
                  <div className="h-5 bg-subcard rounded w-2/3" />
                  <div className="h-24 bg-subcard rounded-2xl" />
                  <div className="h-10 bg-subcard rounded-xl" />
                </div>
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="bg-card border border-border-main rounded-3xl p-10 sm:p-14 text-center space-y-4 font-mono max-w-xl mx-auto shadow-xl">
              <div className="w-14 h-14 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-muted">
                <SearchX className="w-7 h-7" />
              </div>
              <h3 className="text-lg sm:text-xl font-black uppercase text-foreground">
                TIDAK ADA EVENT YANG COCOK
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Belum ada jadwal pertandingan yang sesuai dengan filter lokasi,
                tanggal, atau tipe event yang kamu pilih.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="bg-btn-volt-bg text-btn-volt-text font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer"
                >
                  TAMPILKAN SEMUA EVENT
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.map((event) => (
                  <EventPublicCard key={event.id} event={event} />
                ))}
              </div>

              <DirectoryLoadMore
                loadedCount={events.length}
                totalItems={latestMeta?.totalItems ?? events.length}
                hasNextPage={Boolean(hasNextPage)}
                isFetchingNextPage={isFetchingNextPage}
                onLoadMore={() => fetchNextPage()}
                itemLabel="event"
              />
            </>
          )}
        </div>
      </section>

      {/* 3. BOTTOM CTA UNTUK ORGANIZER (AUTH-GUARDED) */}
      <section className="bg-card py-16 border-t border-border-main text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[250px] bg-brand-volt/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/25 text-brand-volt font-mono text-[10px] font-bold px-3.5 py-1 rounded-full uppercase tracking-widest">
            PUBLIKASIKAN EVENT KOMUNITAS KAMU
          </div>

          <h2 className="font-black text-2xl sm:text-4xl text-foreground uppercase tracking-tight">
            PUNYA JADWAL MAIN BARENG ATAU{" "}
            <span className="text-brand-volt">TURNAMEN FEO?</span>
          </h2>

          <p className="font-mono text-xs sm:text-sm text-brand-muted max-w-xl mx-auto leading-relaxed">
            Buat event pertandingan kamu, kelola pendaftaran tim, dan gunakan
            Live Match Engine di pinggir lapangan.
          </p>

          <div className="pt-2 space-y-2.5">
            <Link
              href={createEventHref}
              className="inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-mono font-black text-xs sm:text-sm px-8 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all shadow-xl shadow-brand-volt/10"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span>
                {isAuthenticated
                  ? "BUAT EVENT SEKARANG"
                  : "LOGIN & BUAT EVENT GRATIS"}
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
  );
}

export default function PublicEventsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans transition-colors">
      <Header />

      <Suspense
        fallback={
          <main className="flex-grow flex items-center justify-center py-32 font-mono text-xs text-brand-volt gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>MEMUAT ARENA & JADWAL MATCHDAY...</span>
          </main>
        }
      >
        <EventsDirectoryContent />
      </Suspense>

      <Footer />
    </div>
  );
}