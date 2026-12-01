"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Calendar,
  Users,
  Trophy,
  ArrowRight,
  CheckCircle2,
  History,
} from "lucide-react";
import { EventItem } from "@/features/organizers/api/organizersApi";

interface OrganizerPastEventsTabProps {
  events: EventItem[];
}

export function OrganizerPastEventsTab({
  events,
}: OrganizerPastEventsTabProps) {
  if (events.length === 0) {
    return (
      <div className="bg-card border border-border-main rounded-3xl p-10 text-center font-mono text-xs text-brand-muted space-y-2.5 animate-fade-in">
        <div className="w-12 h-12 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-muted">
          <History className="w-6 h-6" />
        </div>
        <p className="font-bold text-foreground uppercase text-sm">
          BELUM ADA ARSIP PERTANDINGAN
        </p>
        <p className="text-[11px] text-brand-muted">
          Riwayat turnamen dan matchday yang telah selesai akan tampil di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
      {events.map((evt) => {
        const isTeamEvent =
          evt.eventType === "FEO_MATCH" || evt.eventType === "MINI_LEAGUE";

        return (
          <div
            key={evt.id}
            className="bg-card border border-border-main hover:border-brand-gold/50 rounded-3xl p-6 space-y-4 transition-all shadow-lg flex flex-col justify-between group"
          >
            <div className="space-y-3.5">
              {/* STATUS & TYPE BADGES */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-black uppercase bg-brand-gold/10 text-brand-gold px-3 py-1 rounded-full border border-brand-gold/25">
                  SELESAI
                </span>

                <span className="text-[10px] font-mono font-bold uppercase bg-subcard text-brand-muted px-2.5 py-1 rounded-lg border border-border-main">
                  {evt.eventType.replace("_", " ")}
                  {/* {evt.gameFormat || "7v7"} */}
                </span>
              </div>

              {/* EVENT TITLE & META */}
              <div>
                <Link
                  href={`/e/${evt.slug || evt.id}`}
                  className="block group-hover:text-brand-gold transition-colors"
                >
                  <h4 className="font-black text-lg text-foreground uppercase tracking-tight group-hover:text-brand-gold transition-colors line-clamp-1">
                    {evt.title}
                  </h4>
                </Link>

                <div className="space-y-1.5 mt-2 text-xs font-mono text-brand-muted">
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                    <span className="truncate">
                      {evt.venueName}
                      {evt.pitchName ? ` (${evt.pitchName})` : ""}
                    </span>
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-volt shrink-0" />
                      {new Date(evt.eventDate).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>

                    <span className="flex items-center gap-1.5 text-foreground font-bold">
                      <Users className="w-3.5 h-3.5 text-brand-volt shrink-0" />
                      {evt.filledSlots}/{evt.maxSlots}{" "}
                      {isTeamEvent ? "Tim" : "Pemain"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* FOOTER CTA KE DETAIL REKAP EVENT */}
            <div className="pt-4 border-t border-border-main font-mono">
              <Link
                href={`/e/${evt.slug || evt.id}`}
                className="w-full bg-subcard hover:bg-background border border-border-main hover:border-brand-gold/50 text-foreground font-black py-3 px-4 rounded-xl uppercase text-xs transition-all flex items-center justify-center gap-2 group-hover:text-brand-gold"
              >
                <Trophy className="w-3.5 h-3.5 text-brand-gold" />
                <span>LIHAT REKAP, SKOR & MVP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}