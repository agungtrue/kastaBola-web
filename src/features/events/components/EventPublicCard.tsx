"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Users,
  Shield,
  Zap,
  Trophy,
  CheckCircle2,
  ShieldAlert,
  Camera,
  Droplets,
  Shirt,
  HeartPulse,
  Sparkles,
  Activity,
  Radio,
} from "lucide-react";
import { PublicEvent } from "../types/event.types";

interface EventPublicCardProps {
  event: PublicEvent;
}

export function EventPublicCard({ event }: EventPublicCardProps) {
  const isTeamEvent =
    event.eventType === "FEO_MATCH" ||
    event.eventType === "MINI_LEAGUE" ||
    event.eventType === "SPARING";

  const hostAvatar = event.organizerLogo || event.createdBy?.avatarUrl;
  const createdByUser = event.createdBy?.nickname;
  const hostHref = event.organizerSlug
    ? `/o/${event.organizerSlug}`
    : createdByUser
      ? `/p/${createdByUser}`
      : null;

  const isLive = event.status === "LIVE";
  const isCompleted = event.status === "COMPLETED";
  const isFull = event.filledSlots >= event.maxSlots;

  const displayPrice = isTeamEvent
    ? `Rp ${(event.pricePerTeam || 0).toLocaleString("id-ID")} / Tim`
    : `Rp ${(event.pricePerSlot || 0).toLocaleString("id-ID")} / Slot`;

  const slotPercentage = Math.min(
    Math.round(((event.filledSlots || 0) / (event.maxSlots || 1)) * 100),
    100,
  );

  const extraFacilitiesCount = Array.isArray(event.additionalFacilities)
    ? event.additionalFacilities.length
    : 0;

  return (
    <div
      className={`bg-card border rounded-3xl p-5 sm:p-6 space-y-5 transition-all duration-300 shadow-xl font-mono flex flex-col justify-between group relative overflow-hidden ${
        isLive
          ? "border-red-500/40 hover:border-red-500/70"
          : "border-border-main hover:border-brand-volt/50"
      }`}
    >
      {/* Top Accent Line */}
      <div
        className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent to-transparent transition-opacity duration-300 ${
          isLive
            ? "via-red-500 opacity-90"
            : "via-brand-volt opacity-30 group-hover:opacity-100"
        }`}
      />

      {/* TOP CONTENT */}
      <div className="space-y-4">
        {/* TYPE BADGE + STATUS / PRICE */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase bg-brand-volt/10 text-brand-volt px-2.5 py-1 rounded-lg border border-brand-volt/20 flex items-center gap-1.5 shrink-0">
              {event.eventType.replace("_", " ")}
            </span>

            {isLive && (
              <span className="text-[10px] font-black uppercase bg-red-500/15 text-red-500 dark:text-red-400 border border-red-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                LIVE NOW
              </span>
            )}
          </div>

          <span className="text-sm sm:text-base text-brand-volt font-black tracking-wide">
            {isCompleted ? "SELESAI" : displayPrice}
          </span>
        </div>

        {/* ORGANIZER IDENTITY */}
        <div className="flex items-center gap-2 pt-0.5">
          {hostHref ? (
            <Link
              href={hostHref}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 min-w-0 no-underline hover:text-brand-volt transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-subcard border border-border-main flex items-center justify-center font-bold text-[10px] text-brand-gold shrink-0 overflow-hidden">
                {hostAvatar ? (
                  <img
                    src={hostAvatar}
                    alt={event.organizerName || "Host"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (event.organizerName || "EO").slice(0, 2).toUpperCase()
                )}
              </div>
              <span className="text-xs sm:text-sm font-bold text-foreground truncate">
                {event.organizerName}
              </span>
            </Link>
          ) : (
            <div className="inline-flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-full bg-subcard border border-border-main flex items-center justify-center font-bold text-[10px] text-brand-gold shrink-0 overflow-hidden">
                {hostAvatar ? (
                  <img
                    src={hostAvatar}
                    alt={event.organizerName || "Host"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (event.organizerName || "SP").slice(0, 2).toUpperCase()
                )}
              </div>
              <span className="text-xs sm:text-sm font-bold text-foreground truncate">
                {event.organizerName}
              </span>
            </div>
          )}

          {event.isOrganizerVerified && (
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-volt shrink-0" />
          )}
        </div>

        {/* TITLE & VENUE / TIME */}
        <div>
          <h3 className="font-black text-lg sm:text-xl text-foreground uppercase tracking-tight group-hover:text-brand-volt transition-colors line-clamp-1">
            <Link href={`/e/${event.slug || event.id}`}>{event.title}</Link>
          </h3>
          <div className="space-y-1.5 mt-2.5 text-xs">
            <p className="flex items-center gap-2 text-brand-muted truncate">
              <MapPin className="w-3.5 h-3.5 text-brand-volt shrink-0" />
              <span className="truncate">
                <strong className="text-foreground/90">
                  {event.venueName}
                </strong>{" "}
                •{" "}
                <span className="text-brand-muted/75">({event.pitchName})</span>
              </span>
            </p>
            <p className="flex items-center gap-2 text-brand-muted">
              <Clock className="w-3.5 h-3.5 text-brand-volt shrink-0" />
              <span>
                {new Date(event.eventDate).toLocaleDateString("id-ID", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                WIB
              </span>
            </p>
          </div>
        </div>

        {/* LIVE MATCH TICKER / COMPLETED RECAP BANNER */}
        {(isLive || isCompleted) && event.liveMatchInfo && (
          <div
            className={`p-3 rounded-xl border text-[11px] font-bold flex items-center gap-2 ${
              isLive
                ? "bg-red-500/10 border-red-500/30 text-red-500 dark:text-red-400"
                : "bg-subcard border-border-main text-brand-gold"
            }`}
          >
            {isLive ? (
              <Radio className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            ) : (
              <Trophy className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{event.liveMatchInfo}</span>
          </div>
        )}

        {/* FACILITIES PILLS */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {event.includeReferee && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
              <ShieldAlert className="w-3 h-3" /> WASIT
            </span>
          )}
          {event.includePhotographer && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
              <Camera className="w-3 h-3" /> MEDIA
            </span>
          )}
          {event.includeWater && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
              <Droplets className="w-3 h-3" /> AIR MINUM
            </span>
          )}
          {event.includeBibs && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
              <Shirt className="w-3 h-3" /> ROMPI
            </span>
          )}
          {event.includeFirstAid && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
              <HeartPulse className="w-3 h-3" /> P3K
            </span>
          )}
          {event.includeLaundry && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md">
              <Shirt className="w-3 h-3" /> LAUNDRY JERSEY
            </span>
          )}
          {event.includeLiveStats && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-brand-gold/10 text-brand-gold border border-brand-gold/25 px-2.5 py-0.5 rounded-md">
              <Activity className="w-3 h-3" /> LIVE STATS
            </span>
          )}
          {extraFacilitiesCount > 0 && (
            <span
              title={event.additionalFacilities?.join(", ")}
              className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold bg-subcard text-foreground border border-border-main px-2.5 py-0.5 rounded-md"
            >
              +{extraFacilitiesCount} FASILITAS
            </span>
          )}
        </div>
      </div>

      {/* BOTTOM SLOT PROGRESS & ACTION CTA */}
      <div className="space-y-3 pt-4 border-t border-border-main">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-brand-muted">
            <span className="flex items-center gap-1.5 font-bold">
              <Users className="w-3.5 h-3.5" />
              {event.filledSlots}/{event.maxSlots}{" "}
              {isTeamEvent ? "Tim" : "Slot"} Terisi
            </span>
            <span className="text-foreground font-bold">{slotPercentage}%</span>
          </div>
          <div className="w-full h-1.5 bg-subcard rounded-full overflow-hidden border border-border-main">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isLive
                  ? "bg-red-500"
                  : "bg-gradient-to-r from-brand-volt to-brand-gold"
              }`}
              style={{ width: `${slotPercentage}%` }}
            />
          </div>
        </div>

        <div className="pt-1">
          <Link
            href={`/e/${event.slug || event.id}`}
            className={`flex w-full items-center justify-center font-black px-4 sm:px-5 py-2.5 rounded-xl uppercase text-xs transition-all shadow-md active:scale-[0.98] shrink-0 ${
              isLive
                ? "bg-red-500 hover:bg-red-600 text-white"
                : isCompleted || isFull
                  ? "bg-subcard hover:bg-background text-foreground border border-border-main"
                  : "bg-btn-volt-bg text-btn-volt-text hover:opacity-90"
            }`}
          >
            {isLive
              ? "PANTAU LIVE ➔"
              : isCompleted
                ? "LIHAT REKAP ➔"
                : isFull
                  ? "DETAIL EVENT ➔"
                  : isTeamEvent
                    ? "DAFTAR TIM ➔"
                    : "AMBIL SLOT ➔"}
          </Link>
        </div>
      </div>
    </div>
  );
}
