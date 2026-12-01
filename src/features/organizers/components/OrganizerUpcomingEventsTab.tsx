"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Users,
  Clock,
  ShieldAlert,
  Camera,
  Droplets,
  Shield,
  Share2,
  Radio,
  ArrowRight,
  CalendarX,
} from "lucide-react";
import { EventItem } from "@/features/organizers/api/organizersApi";

interface OrganizerUpcomingEventsTabProps {
  events: EventItem[];
  organizerName: string;
}

export function OrganizerUpcomingEventsTab({
  events,
  organizerName,
}: OrganizerUpcomingEventsTabProps) {
  const handleShareEventWhatsApp = (evt: EventItem) => {
    const eventUrl = `${window.location.origin}/e/${evt.slug || evt.id}`;
    const isTeamEvent =
      evt.eventType === "FEO_MATCH" || evt.eventType === "MINI_LEAGUE";

    const dateFormatted = new Date(evt.eventDate).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const facilities = [
      evt.includeReferee && "Wasit Resmi",
      evt.includePhotographer && "Fotografer/Media",
      evt.includeWater && "Air Minum",
    ]
      .filter(Boolean)
      .join(", ");

    const rawPrice =
      isTeamEvent && evt.pricePerTeam && evt.pricePerTeam > 0
        ? evt.pricePerTeam
        : (evt.pricePerSlot ?? 0);

    const displayPrice =
      rawPrice <= 0
        ? "GRATIS"
        : `Rp ${rawPrice.toLocaleString("id-ID")} ${isTeamEvent ? "/ Tim" : "/ Slot"}`;

    const quotaLabel = isTeamEvent
      ? `${evt.filledSlots}/${evt.maxSlots} Tim Terdaftar`
      : `${evt.filledSlots}/${evt.maxSlots} Slot Terisi`;

    const waText = `⚽ *${evt.title.toUpperCase()}*
Host: *${organizerName}*

📍 *Venue:* ${evt.venueName}${evt.pitchName ? ` (${evt.pitchName})` : ""}
📅 *Waktu:* ${dateFormatted} WIB (${evt.durationMinutes || 120} Menit)
⚽ *Format:* ${evt.gameFormat || "7v7"}
💵 *HTM:* ${displayPrice}
👥 *Kuota:* ${quotaLabel}
✨ *Fasilitas:* ${facilities || "Standar"}

📲 *Daftar / Cek Detail di KastaBola:*
${eventUrl}`;

    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(waText)}`,
      "_blank",
    );
  };

  if (events.length === 0) {
    return (
      <div className="bg-card border border-border-main rounded-3xl p-10 text-center font-mono text-xs text-brand-muted space-y-2.5 animate-fade-in">
        <div className="w-12 h-12 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-muted">
          <CalendarX className="w-6 h-6" />
        </div>
        <p className="font-bold text-foreground uppercase text-sm">
          BELUM ADA JADWAL PERTANDINGAN AKTIF
        </p>
        <p className="text-[11px] text-brand-muted max-w-md mx-auto">
          Pantau halaman profil EO ini secara berkala untuk update pembukaan
          slot pertandingan berikutnya.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
      {events.map((evt) => {
        const isTeamEvent =
          evt.eventType === "FEO_MATCH" || evt.eventType === "MINI_LEAGUE";
        const isLive = evt.status === "LIVE";
        const isFull = (evt.filledSlots ?? 0) >= (evt.maxSlots ?? 1);

        const priceDisplay =
          isTeamEvent && evt.pricePerTeam && evt.pricePerTeam > 0
            ? evt.pricePerTeam
            : (evt.pricePerSlot ?? 0);

        const slotPct = Math.min(
          Math.round(((evt.filledSlots ?? 0) / (evt.maxSlots || 1)) * 100),
          100,
        );

        return (
          <div
            key={evt.id}
            className={`bg-card border rounded-3xl p-4 space-y-5 transition-all shadow-xl flex flex-col justify-between group ${
              isLive
                ? "border-red-500/40 hover:border-red-500/70"
                : "border-border-main hover:border-brand-volt/50"
            }`}
          >
            <div className="space-y-4">
              {/* TYPE, LIVE STATUS & DYNAMIC PRICE BADGE */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase bg-brand-volt/10 text-brand-volt px-3 py-1 rounded-full border border-brand-volt/20 flex items-center gap-1">
                    {/* {isTeamEvent && <Shield className="w-3 h-3" />} */}
                    {evt.eventType.replace("_", " ")}
                  </span>

                  {isLive && (
                    <span className="text-[10px] font-mono font-black uppercase bg-red-500/15 text-red-500 dark:text-red-400 border border-red-500/30 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                      <Radio className="w-3 h-3 animate-pulse" />
                      LIVE
                    </span>
                  )}
                </div>

                <span className="font-mono text-xs text-brand-gold font-black">
                  {priceDisplay <= 0
                    ? "GRATIS"
                    : `Rp ${priceDisplay.toLocaleString("id-ID")}`}
                  {priceDisplay > 0 && (
                    <span className="text-[10px] text-brand-muted font-normal ml-1">
                      {isTeamEvent ? "/ Tim" : "/ Slot"}
                    </span>
                  )}
                </span>
              </div>

              {/* TITLE & VENUE */}
              <div>
                <Link
                  href={`/e/${evt.slug || evt.id}`}
                  className="block group-hover:text-brand-volt transition-colors"
                >
                  <h3 className="font-black text-lg text-foreground uppercase tracking-tight group-hover:text-brand-volt transition-colors line-clamp-1">
                    {evt.title}
                  </h3>
                </Link>
                <p className="text-xs font-mono text-brand-muted flex items-center gap-1.5 mt-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                  <span className="truncate">
                    {evt.venueName}{" "}
                    {evt.pitchName ? `(${evt.pitchName})` : ""}
                  </span>
                </p>
                <p className="text-xs font-mono text-brand-muted flex items-center gap-1.5 mt-1">
                  <Clock className="w-3.5 h-3.5 text-brand-volt shrink-0" />
                  <span>
                    {new Date(evt.eventDate).toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    WIB
                  </span>
                </p>
              </div>

              {/* FASILITAS BADGES */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {evt.includeReferee && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
                    <ShieldAlert className="w-3 h-3" /> WASIT
                  </span>
                )}
                {evt.includePhotographer && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 px-2.5 py-0.5 rounded-md">
                    <Camera className="w-3 h-3" /> MEDIA
                  </span>
                )}
                {evt.includeWater && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-md">
                    <Droplets className="w-3 h-3" /> AIR MINUM
                  </span>
                )}
              </div>
            </div>

            {/* ACTIONS & KUOTA DYNAMIC */}
            <div className="pt-4 border-t border-border-main font-mono text-xs space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-foreground">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-brand-volt" />
                    <span className="font-bold">
                      {evt.filledSlots}/{evt.maxSlots}
                    </span>{" "}
                    <span className="text-brand-muted">
                      {isTeamEvent ? "Tim Terdaftar" : "Slot Terisi"}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-brand-muted">
                    {slotPct}%
                  </span>
                </div>

                <div className="w-full h-1.5 bg-subcard rounded-full overflow-hidden border border-border-main">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isLive
                        ? "bg-red-500"
                        : "bg-gradient-to-r from-brand-volt to-brand-gold"
                    }`}
                    style={{ width: `${slotPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/e/${evt.slug || evt.id}`}
                  className={`flex-1 font-black py-3 px-4 rounded-xl uppercase text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg ${
                    isLive
                      ? "bg-red-500 text-white"
                      : isFull
                        ? "bg-subcard text-foreground border border-border-main"
                        : "bg-btn-volt-bg text-btn-volt-text shadow-brand-volt/10"
                  }`}
                >
                  <span>
                    {isLive
                      ? "PANTAU LIVE"
                      : isFull
                        ? "LIHAT DETAIL"
                        : "LIHAT & DAFTAR"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => handleShareEventWhatsApp(evt)}
                  title="Bagikan jadwal ke WhatsApp"
                  className="bg-subcard hover:bg-background border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-brand-volt p-3 rounded-xl transition-all shrink-0 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}