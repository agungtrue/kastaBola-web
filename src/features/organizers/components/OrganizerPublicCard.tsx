"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  CheckCircle2,
  Calendar,
  Users,
  Trophy,
  Star,
  Flame,
  Shield,
  Zap,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import { PublicOrganizer } from "../types/organizer.types";

interface OrganizerPublicCardProps {
  organizer: PublicOrganizer;
}

export function OrganizerPublicCard({ organizer }: OrganizerPublicCardProps) {
  const detailHref = `/o/${organizer.slug}`;
  const hasActiveEvents = organizer.activeEventsCount > 0;

  return (
    <div className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-5 sm:p-6 space-y-5 transition-all duration-300 shadow-xl font-mono flex flex-col justify-between group relative overflow-hidden">
      {/* Top Stadium Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-transparent via-brand-volt to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-300" />

      {/* TOP CONTENT */}
      <div className="space-y-4">
        {/* HEADER: LOGO, NAMA EO, VERIFIED & RATING */}
        <div className="flex items-start justify-between gap-3">
          <Link
            href={detailHref}
            className="flex items-center gap-3.5 min-w-0 group/title"
          >
            {/* EO CREST / MONOGRAM */}
            <div className="w-14 h-14 rounded-full bg-subcard border border-border-main group-hover:border-brand-volt/40 flex items-center justify-center font-black text-base text-brand-gold shrink-0 overflow-hidden shadow-inner transition-colors">
              {organizer.logoUrl ? (
                <img
                  src={organizer.logoUrl}
                  alt={organizer.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{organizer.code.slice(0, 3).toUpperCase()}</span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-black text-base sm:text-lg text-foreground uppercase tracking-tight truncate group-hover:text-brand-volt transition-colors">
                  {organizer.name}
                </h3>
                {organizer.isVerified && (
                  <BadgeCheck
                    className="w-4 h-4 text-brand-volt shrink-0"
                    aria-label="Official Verified EO"
                  />
                )}
              </div>

              <p className="text-xs text-brand-muted flex items-center gap-1.5 mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span className="font-bold text-foreground/90">
                  {organizer.city}
                </span>
                <span className="truncate text-brand-muted/75">
                  • {organizer.primaryVenue}
                </span>
              </p>
            </div>
          </Link>

          {/* RATING PILL */}
          <div className="bg-subcard border border-border-main px-2.5 py-1 rounded-xl flex items-center gap-1 shrink-0">
            <Star className="w-3 h-3 text-brand-gold fill-current" />
            <span className="text-[11px] font-black text-foreground tabular-nums">
              {organizer.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* TAGLINE */}
        <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">
          {organizer.tagline}
        </p>

        {/* SPECIALTY TAGS */}
        <div className="flex flex-wrap items-center gap-1.5">
          {organizer.specialties.map((spec) => (
            <span
              key={spec}
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded-md"
            >
              {spec.replace("_", " ")}
            </span>
          ))}
        </div>

        {/* 3-COLUMN EO PERFORMANCE MATRIX */}
        <div className="bg-subcard border border-border-main rounded-2xl p-3.5">
          <div className="grid grid-cols-3 gap-2 text-center divide-x divide-border-main">
            <div className="px-1">
              <span className="text-[9px] text-brand-muted uppercase flex items-center justify-center gap-1">
                <Calendar className="w-3 h-3 text-brand-gold" /> EVENT
              </span>
              <p className="text-base sm:text-lg font-black text-foreground mt-0.5 tabular-nums">
                {organizer.totalEvents}
              </p>
            </div>

            <div className="px-1">
              <span className="text-[9px] text-brand-muted uppercase flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-brand-volt" /> AKTIF
              </span>
              <p
                className={`text-base sm:text-lg font-black mt-0.5 tabular-nums ${
                  hasActiveEvents ? "text-brand-volt" : "text-brand-muted"
                }`}
              >
                {organizer.activeEventsCount}
              </p>
            </div>

            <div className="px-1">
              <span className="text-[9px] text-brand-muted uppercase flex items-center justify-center gap-1">
                <Users className="w-3 h-3 text-brand-muted" /> PESERTA
              </span>
              <p className="text-base sm:text-lg font-black text-foreground mt-0.5 tabular-nums">
                {organizer.totalParticipants}
              </p>
            </div>
          </div>
        </div>

        {/* UPCOMING EVENT HIGHLIGHT (JIKA EO PUNYA EVENT AKTIF) */}
        {hasActiveEvents && organizer.nextEventTitle ? (
          <div className="bg-brand-volt/5 border border-brand-volt/25 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
            <div className="min-w-0">
              <span className="text-[9px] font-black uppercase text-brand-volt block tracking-wider">
                JADWAL TERDEKAT
              </span>
              <p className="font-bold text-foreground truncate">
                {organizer.nextEventTitle}
              </p>
            </div>
            {organizer.nextEventDate && (
              <span className="text-[10px] font-bold text-brand-gold shrink-0 bg-card border border-border-main px-2 py-1 rounded-lg">
                {new Date(organizer.nextEventDate).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            )}
          </div>
        ) : (
          <div className="bg-subcard/60 border border-border-main rounded-xl px-3 py-2.5 text-[10px] text-brand-muted">
            Belum ada jadwal terbuka minggu ini • Cek riwayat event di profil EO
          </div>
        )}
      </div>

      {/* FOOTER CTA -> JALUR MASUK KE DETAIL EO */}
      <div className="pt-3 border-t border-border-main">
        <Link
          href={detailHref}
          className="flex w-full items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-black px-4 py-3 sm:py-2.5 rounded-xl uppercase text-xs sm:text-[11px] tracking-wider hover:opacity-90 transition-all shadow-md active:scale-[0.98]"
        >
          <span>LIHAT EO & EVENT</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
        </Link>
      </div>
    </div>
  );
}
