"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Trophy, Search, Radio, Zap } from "lucide-react";
import { EventTypeFilter } from "../types/event.types";

export function HomeEventsSearchBar() {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [eventType, setEventType] = useState<EventTypeFilter>("ALL");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (date) params.set("date", date);
    if (eventType !== "ALL") params.set("type", eventType);

    const queryString = params.toString();
    router.push(queryString ? `/events?${queryString}` : "/events");
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-3 font-mono">
      <form
        onSubmit={handleSubmit}
        className="bg-card/95 backdrop-blur-md border border-border-main rounded-3xl p-3 sm:p-4 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
      >
        {/* INPUT LOKASI / VENUE */}
        <div className="md:col-span-5 relative flex items-center bg-subcard border border-border-main focus-within:border-brand-volt/60 rounded-2xl px-3.5 py-3 transition-colors">
          {/* <MapPin className="w-4 h-4 text-brand-volt shrink-0 mr-2.5" /> */}
          <div className="w-full min-w-0">
            <label className="block text-[9px] text-brand-muted uppercase font-bold tracking-wider">
              KOTA / VENUE / NAMA EVENT
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Bekasi, Pancoran, FEO..."
              className="w-full bg-transparent text-xs sm:text-sm text-foreground placeholder:text-brand-muted/60 focus:outline-none font-bold"
            />
          </div>
        </div>

        {/* INPUT TANGGAL */}
        <div className="md:col-span-3 relative flex items-center bg-subcard border border-border-main focus-within:border-brand-volt/60 rounded-2xl px-3.5 py-3 transition-colors">
          {/* <Calendar className="w-4 h-4 text-brand-volt shrink-0 mr-2.5" /> */}
          <div className="w-full min-w-0">
            <label className="block text-[9px] text-brand-muted uppercase font-bold tracking-wider">
              TANGGAL MAIN
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm text-foreground focus:outline-none font-bold"
            />
          </div>
        </div>

        {/* PILIH TIPE EVENT */}
        <div className="md:col-span-2 relative flex items-center bg-subcard border border-border-main focus-within:border-brand-volt/60 rounded-2xl px-3.5 py-3 transition-colors">
          {/* <Trophy className="w-4 h-4 text-brand-volt shrink-0 mr-2.5" /> */}
          <div className="w-full min-w-0">
            <label className="block text-[9px] text-brand-muted uppercase font-bold tracking-wider">
              FORMAT
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as EventTypeFilter)}
              className="w-full bg-transparent text-xs sm:text-sm text-foreground focus:outline-none font-bold cursor-pointer"
            >
              <option value="ALL" className="bg-card text-foreground">
                Semua Tipe
              </option>
              <option value="OPEN_MATCH" className="bg-card text-foreground">
                Open Match
              </option>
              <option value="FEO_MATCH" className="bg-card text-foreground">
                FEO / Trofeo
              </option>
              <option value="MINI_LEAGUE" className="bg-card text-foreground">
                Mini League
              </option>
            </select>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full h-full min-h-[52px] bg-btn-volt-bg text-btn-volt-text font-black text-xs uppercase tracking-wider px-5 py-3.5 rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-brand-volt/15 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
            <span>CARI</span>
          </button>
        </div>
      </form>

      {/* QUICK SHORTCUT PILLS KE /events */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px]">
        <Link
          href="/events?status=LIVE"
          className="inline-flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 dark:text-red-400 border border-red-500/30 px-3 py-1 rounded-full font-bold transition-colors"
        >
          <Radio className="w-3 h-3 animate-pulse" />
          <span>Sedang Live</span>
        </Link>
        <Link
          href="/events?type=OPEN_MATCH&status=UPCOMING"
          className="inline-flex items-center gap-1.5 bg-card hover:bg-subcard text-foreground border border-border-main hover:border-brand-volt/40 px-3 py-1 rounded-full font-bold transition-colors"
        >
          <span>Open Play Slot</span>
        </Link>
        <Link
          href="/events?type=FEO_MATCH&status=UPCOMING"
          className="inline-flex items-center gap-1.5 bg-card hover:bg-subcard text-foreground border border-border-main hover:border-brand-volt/40 px-3 py-1 rounded-full font-bold transition-colors"
        >
          <span>Turnamen FEO</span>
        </Link>
      </div>
    </div>
  );
}