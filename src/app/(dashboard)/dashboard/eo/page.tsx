"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMyOrganizers } from "@/features/organizers/hooks/useOrganizers";
import { CreateOrganizerDialog } from "@/features/organizers/components/CreateOrganizerDialog";
import { CreateEventDialog } from "@/features/organizers/components/CreateEventDialog";
import {
  MapPin,
  Users,
  ShieldCheck,
  BadgeCheck,
  ExternalLink,
  Settings,
  ArrowRight,
  Clock,
  Trophy,
  Sparkles,
} from "lucide-react";
import Header from "@/components/Header";
import { PageBreadcrumb } from "@/components/common/PageBreadcrumb";

export default function ManageOrganizerPage() {
  const { data: organizers, isLoading } = useMyOrganizers();
  const [eventFilter, setEventFilter] = useState<
    "ACTIVE" | "COMPLETED" | "ALL"
  >("ACTIVE");

  if (isLoading) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono transition-colors">
        <div className="w-10 h-10 border-4 border-brand-volt border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase text-brand-volt">
          MEMUAT ORGANIZER HUB...
        </p>
      </div>
    );
  }

  const totalOrganizers = organizers?.length || 0;
  const allEvents = organizers?.flatMap((eo) => eo.events || []) || [];
  const activeEventsCount = allEvents.filter(
    (e) => e.status !== "COMPLETED",
  ).length;
  const completedEventsCount = allEvents.filter(
    (e) => e.status === "COMPLETED",
  ).length;

  return (
    <>
      <Header />
      <div className="bg-background min-h-screen text-foreground font-sans select-none px-3.5 sm:px-6 py-4 sm:py-8 pb-24 transition-colors">
        <div className="max-w-4xl mx-auto space-y-5 sm:space-y-7">
          <PageBreadcrumb
            maxWidthClass="max-w-4xl"
            fallbackHref="/dashboard"
            items={[
              { label: "DASHBOARD", href: "/dashboard" },
              { label: "ORGANIZER HUB" },
            ]}
          />

          {/* COMPACT HEADER & QUICK METRICS (MOBILE-FIRST) */}
          <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 relative overflow-hidden shadow-xl space-y-4">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="space-y-1">
                {/* <span className="inline-flex items-center gap-1.5 bg-brand-volt/10 text-brand-volt px-2.5 py-0.5 rounded-full border border-brand-volt/25 font-mono text-[10px] font-black uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3" />
                  ORGANIZER HUB
                </span> */}
                <h1 className="text-xl sm:text-2xl font-black uppercase text-foreground tracking-tight">
                  KELOLA EO &amp; PERTANDINGAN
                </h1>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Buat jadwal tanding, atur slot peserta, dan kontrol jalannya
                  pertandingan langsung dari HP.
                </p>
              </div>

              <div className="w-full sm:w-auto shrink-0">
                <CreateOrganizerDialog />
              </div>
            </div>

            {/* 3-KOLOM METRIK RINGKAS SEJAJAR DI MOBILE */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-3.5 border-t border-border-main font-mono">
              <div className="bg-subcard border border-border-main px-3 py-2.5 rounded-2xl text-center sm:text-left">
                <span className="text-[9px] sm:text-[10px] text-brand-muted uppercase font-bold block">
                  PROFIL EO
                </span>
                <span className="text-base sm:text-lg font-black text-brand-volt tabular-nums">
                  {totalOrganizers}
                </span>
              </div>

              <div className="bg-subcard border border-border-main px-3 py-2.5 rounded-2xl text-center sm:text-left">
                <span className="text-[9px] sm:text-[10px] text-brand-muted uppercase font-bold block">
                  AKTIF
                </span>
                <span className="text-base sm:text-lg font-black text-brand-gold tabular-nums">
                  {activeEventsCount}
                </span>
              </div>

              <div className="bg-subcard border border-border-main px-3 py-2.5 rounded-2xl text-center sm:text-left">
                <span className="text-[9px] sm:text-[10px] text-brand-muted uppercase font-bold block">
                  TOTAL EVENT
                </span>
                <span className="text-base sm:text-lg font-black text-foreground tabular-nums">
                  {allEvents.length}
                </span>
              </div>
            </div>
          </div>

          {/* ORGANIZERS & EVENT LIST */}
          {organizers && organizers.length > 0 ? (
            <div className="space-y-5">
              {/* FULL-WIDTH SEGMENTED FILTER BAR (MUDAH DI-TAP DI MOBILE) */}
              <div className="grid grid-cols-3 gap-1 bg-subcard p-1 rounded-2xl border border-border-main font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setEventFilter("ACTIVE")}
                  className={`py-2 px-2 rounded-xl font-black uppercase transition-all cursor-pointer ${
                    eventFilter === "ACTIVE"
                      ? "bg-btn-volt-bg text-btn-volt-text shadow"
                      : "text-brand-muted hover:text-foreground"
                  }`}
                >
                  AKTIF ({activeEventsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setEventFilter("COMPLETED")}
                  className={`py-2 px-2 rounded-xl font-black uppercase transition-all cursor-pointer ${
                    eventFilter === "COMPLETED"
                      ? "bg-btn-volt-bg text-btn-volt-text shadow"
                      : "text-brand-muted hover:text-foreground"
                  }`}
                >
                  SELESAI ({completedEventsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setEventFilter("ALL")}
                  className={`py-2 px-2 rounded-xl font-black uppercase transition-all cursor-pointer ${
                    eventFilter === "ALL"
                      ? "bg-btn-volt-bg text-btn-volt-text shadow"
                      : "text-brand-muted hover:text-foreground"
                  }`}
                >
                  SEMUA ({allEvents.length})
                </button>
              </div>

              {/* EO ITEM CARDS */}
              {organizers.map((eo) => {
                const filteredEvents = (eo.events || []).filter((evt) => {
                  if (eventFilter === "ACTIVE")
                    return evt.status !== "COMPLETED";
                  if (eventFilter === "COMPLETED")
                    return evt.status === "COMPLETED";
                  return true;
                });

                return (
                  <div
                    key={eo.id}
                    className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-xl"
                  >
                    {/* EO HEADER: LOGO ROUNDED-FULL + VERIFIED INLINE + QUICK ACTIONS */}
                    <div className="space-y-3.5 pb-4 border-b border-border-main">
                      <div className="flex items-center justify-between gap-3">
                        <Link
                          href={`/o/${eo.slug}`}
                          className="flex items-center gap-3 min-w-0 group"
                        >
                          {/* STANDAR KB: LOGO ROUNDED-FULL */}
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-background border-2 border-card ring-2 ring-brand-volt/40 group-hover:ring-brand-volt flex items-center justify-center font-mono font-black text-base sm:text-lg text-brand-volt overflow-hidden shrink-0 shadow-md transition-all">
                            {eo.logoUrl ? (
                              <img
                                src={eo.logoUrl}
                                alt={eo.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              eo.name.slice(0, 2).toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h2 className="text-base sm:text-lg font-black uppercase text-foreground group-hover:text-brand-volt tracking-tight truncate transition-colors">
                                {eo.name}
                              </h2>
                              {/* {eo.isVerified && (
                                <BadgeCheck
                                  className="w-4 h-4 sm:w-5 sm:h-5 text-brand-volt shrink-0"
                                  title="Verified Organizer KastaBola"
                                />
                              )} */}
                            </div>

                            <p className="text-[11px] font-mono text-brand-muted truncate">
                              kastabola.id/o/{eo.slug}
                            </p>
                          </div>
                        </Link>

                        {/* TOMBOL ATUR & LIHAT PROFIL PUBLIK */}
                        <div className="flex items-center gap-1.5 shrink-0 font-mono">
                          <Link
                            href={`/o/${eo.slug}/manage`}
                            className="bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/50 text-foreground px-3 py-2 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
                            title="Pengaturan Profil EO & Rekening"
                          >
                            <Settings className="w-3.5 h-3.5 text-brand-volt" />
                            <span className="hidden sm:inline">PENGATURAN</span>
                          </Link>

                          <Link
                            href={`/o/${eo.slug}`}
                            target="_blank"
                            className="bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/50 text-brand-muted hover:text-foreground p-2 rounded-xl transition-colors"
                            title="Lihat Halaman Publik EO"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>

                      {/* CTA BUAT EVENT BARU FULL-WIDTH DI MOBILE */}
                      <div className="w-full">
                        <CreateEventDialog
                          organizerId={eo.id}
                          organizerName={eo.name}
                        />
                      </div>
                    </div>

                    {/* EVENTS LIST UNDER THIS ORGANIZER */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="font-black text-brand-gold uppercase tracking-wider flex items-center gap-1.5">
                          <Trophy className="w-3.5 h-3.5 text-brand-gold" />
                          PERTANDINGAN ({filteredEvents.length})
                        </span>
                      </div>

                      {filteredEvents.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                          {filteredEvents.map((evt) => {
                            const isTeamEvent =
                              evt.pricePerTeam && evt.pricePerTeam > 0;
                            const displayPrice = Number(
                              (isTeamEvent
                                ? evt.pricePerTeam
                                : evt.pricePerSlot) || 0,
                            );
                            const maxSlots = Math.max(1, evt.maxSlots || 1);
                            const filledSlots = evt.filledSlots || 0;
                            const remainingSlots = maxSlots - filledSlots;
                            const progressPercent = Math.min(
                              100,
                              Math.round((filledSlots / maxSlots) * 100),
                            );
                            // const isLive = evt.status === "LIVE";

                            return (
                              <div
                                key={evt.id}
                                className="bg-subcard border border-border-main hover:border-brand-volt/40 rounded-2xl p-3.5 sm:p-4 space-y-3 transition-all flex flex-col justify-between group shadow-sm"
                              >
                                <div className="space-y-2">
                                  {/* BADGES (STATUS / FORMAT / PRO) & PRICE */}
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {/* {isLive && (
                                        <span className="text-[9px] font-black uppercase bg-red-500/15 text-red-500 border border-red-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                          LIVE
                                        </span>
                                      )} */}

                                      <span className="text-[9px] font-bold uppercase bg-brand-volt/10 text-brand-volt px-2 py-0.5 rounded-full border border-brand-volt/20">
                                        {/* {evt.eventType} ({evt.gameFormat || "7v7"}) */}
                                        {evt.eventType}

                                      </span>

                                      {/* {evt.isProUnlocked && (
                                        <span
                                          title="Premium Event Aktif"
                                          className="text-[9px] font-black uppercase bg-brand-gold/15 text-brand-gold px-2 py-0.5 rounded-full border border-brand-gold/30 inline-flex items-center gap-0.5"
                                        >
                                          <Sparkles className="w-2.5 h-2.5" />
                                          PRO
                                        </span>
                                      )} */}
                                    </div>

                                    <span className="text-[11px] text-brand-gold font-black shrink-0 tabular-nums">
                                      {displayPrice > 0 ? (
                                        <>
                                          Rp {displayPrice.toLocaleString("id-ID")}
                                          <span className="text-[9px] text-brand-muted font-normal ml-0.5">
                                            {isTeamEvent ? "/tim" : "/slot"}
                                          </span>
                                        </>
                                      ) : (
                                        "GRATIS"
                                      )}
                                    </span>
                                  </div>

                                  {/* TITLE & VENUE */}
                                  <div>
                                    <h3 className="font-black text-sm text-foreground uppercase group-hover:text-brand-volt transition-colors leading-snug line-clamp-2">
                                      {evt.title}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[10px] text-brand-muted">
                                      <span className="inline-flex items-center gap-1 min-w-0">
                                        <MapPin className="w-3 h-3 text-brand-gold shrink-0" />
                                        <span className="truncate max-w-[160px]">
                                          {evt.venueName}
                                        </span>
                                      </span>
                                      <span className="inline-flex items-center gap-1 shrink-0">
                                        <Clock className="w-3 h-3 text-brand-volt shrink-0" />
                                        <span>
                                          {new Date(
                                            evt.eventDate,
                                          ).toLocaleDateString("id-ID", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                          })}
                                        </span>
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* KUOTA PROGRESS & DIRECT CONTROL ROOM BUTTON */}
                                <div className="pt-2.5 border-t border-border-main space-y-2.5">
                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center text-[10px] tabular-nums">
                                      <span className="text-brand-muted inline-flex items-center gap-1">
                                        <Users className="w-3 h-3 text-brand-volt" />
                                        Terisi {filledSlots}/{maxSlots}{" "}
                                        {isTeamEvent ? "Tim" : "Slot"}
                                      </span>
                                      <span
                                        className={
                                          remainingSlots <= 0
                                            ? "text-red-500 dark:text-red-400 font-black"
                                            : "text-brand-volt font-black"
                                        }
                                      >
                                        {remainingSlots <= 0
                                          ? "PENUH"
                                          : `Sisa ${remainingSlots}`}
                                      </span>
                                    </div>

                                    <div className="w-full bg-card h-1.5 rounded-full overflow-hidden border border-border-main">
                                      <div
                                        className="bg-brand-volt h-full rounded-full transition-all duration-500"
                                        style={{ width: `${progressPercent}%` }}
                                      />
                                    </div>
                                  </div>

                                  {/* ACTION BUTTONS */}
                                  <div className="flex items-center gap-2">
                                    <Link
                                      href={`/e/${evt.slug}`}
                                      target="_blank"
                                      className="bg-card hover:bg-background border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground p-2.5 rounded-xl transition-colors shrink-0"
                                      title="Lihat Event Publik"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </Link>

                                    <Link
                                      href={`/e/${evt.slug}/manage`}
                                      className="flex-1 bg-btn-volt-bg text-btn-volt-text hover:opacity-90 py-2.5 px-3 rounded-xl font-black transition-opacity flex items-center justify-center gap-1.5 text-[11px] uppercase tracking-wider shadow-sm"
                                    >
                                      <span>CONTROL ROOM</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-6 px-4 text-center font-mono text-[11px] text-brand-muted bg-subcard rounded-2xl border border-border-main">
                          Tidak ada pertandingan pada filter ini.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* EMPTY STATE APABILA USER BELUM MEMILIKI EO */
            <div className="bg-card border border-border-main rounded-3xl p-7 sm:p-10 text-center space-y-5 max-w-md mx-auto shadow-xl font-mono">
              <div className="w-16 h-16 rounded-full bg-subcard border-2 border-brand-volt/40 flex items-center justify-center mx-auto text-brand-volt shadow-lg">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-black uppercase text-foreground">
                  BELUM MEMILIKI PROFIL EO
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed font-sans">
                  Buat profil Event Organizer atau komunitas kamu sekarang untuk
                  mulai menerbitkan jadwal tanding dan mengelola slot peserta.
                </p>
              </div>

              <div className="pt-1">
                <CreateOrganizerDialog />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}