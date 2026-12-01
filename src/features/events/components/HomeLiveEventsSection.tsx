"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarX, PlusCircle } from "lucide-react";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { usePublicEvents } from "../hooks/usePublicEvents";
import { EventPublicCard } from "./EventPublicCard";

const HOME_EVENTS_LIMIT = 4;

export function HomeLiveEventsSection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const createEventHref = isAuthenticated
    ? "/dashboard/eo"
    : "/login?redirect=/dashboard/eo";

  const { data, isLoading } = usePublicEvents(
    {
      location: "",
      date: "",
      eventType: "ALL",
      status: "ALL",
    },
    HOME_EVENTS_LIMIT,
  );

  const firstPage = data?.pages?.[0];
  const events = firstPage?.items ?? [];
  const totalItems = firstPage?.meta?.totalItems ?? events.length;
  const liveCount = firstPage?.summary?.liveCount ?? 0;

  return (
    <section id="live-events" className="py-20 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* SECTION HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-main pb-6">
          <div className="space-y-2">
            {liveCount > 0 && (
              <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 font-mono text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                <span>{liveCount} EVENT SEDANG LIVE SEKARANG</span>
              </div>
            )}

            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
              JADWAL MATCH & EVENT AKTIF
            </h2>
          </div>

          <Link
            href="/events"
            className="font-mono text-xs text-brand-volt font-bold hover:underline flex items-center gap-1.5 shrink-0"
          >
            <span>
              LIHAT SEMUA EVENT{totalItems > 0 ? ` (${totalItems})` : ""}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* CARDS GRID */}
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
          <div className="bg-card border border-border-main rounded-3xl p-10 text-center space-y-4 font-mono max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-muted">
              <CalendarX className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-black uppercase text-foreground">
              BELUM ADA JADWAL MATCHDAY AKTIF
            </h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              Jadilah EO atau komunitas pertama yang mempublikasikan jadwal
              sparing dan turnamen minggu ini.
            </p>
            <div className="pt-1">
              <Link
                href={createEventHref}
                className="inline-flex items-center gap-2 bg-btn-volt-bg text-btn-volt-text font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider hover:opacity-90 transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>
                  {isAuthenticated
                    ? "BUAT EVENT SEKARANG"
                    : "LOGIN & BUAT EVENT"}
                </span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((evt) => (
                <EventPublicCard key={evt.id} event={evt} />
              ))}
            </div>

            {totalItems > events.length && (
              <div className="text-center pt-2">
                <Link
                  href="/events"
                  className="inline-flex items-center justify-center gap-2 bg-card hover:bg-subcard border border-border-main hover:border-brand-volt/50 text-foreground font-mono font-black text-xs px-7 py-3.5 rounded-2xl uppercase tracking-wider transition-all shadow-md"
                >
                  <span>JELAJAHI {totalItems - events.length} EVENT LAINNYA</span>
                  <ArrowRight className="w-4 h-4 text-brand-volt" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}