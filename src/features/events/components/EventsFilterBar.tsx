"use client";

import React from "react";
import {
  MapPin,
  Calendar,
  Shield,
  X,
  Radio,
  Flame,
  CheckCircle2,
  LayoutGrid,
} from "lucide-react";
import {
  EventStatusFilter,
  EventTypeFilter,
  PublicEventsFilter,
} from "../types/event.types";

interface EventsFilterBarProps {
  filters: PublicEventsFilter;
  totalFound: number;
  liveCount: number;
  onChange: (next: Partial<PublicEventsFilter>) => void;
  onReset: () => void;
}

export function EventsFilterBar({
  filters,
  totalFound,
  liveCount,
  onChange,
  onReset,
}: EventsFilterBarProps) {
  const hasActiveFilter =
    filters.location.trim() !== "" ||
    filters.date !== "" ||
    filters.eventType !== "ALL" ||
    filters.status !== "ALL";

  const statusTabs: {
    id: EventStatusFilter;
    label: string;
    badge?: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "ALL",
      label: "SEMUA EVENT",
      icon: <LayoutGrid className="w-3.5 h-3.5" />,
    },
    {
      id: "LIVE",
      label: "SEDANG BERLANGSUNG",
      badge: liveCount,
      icon: <Radio className="w-3.5 h-3.5 animate-pulse" />,
    },
    {
      id: "UPCOMING",
      label: "OPEN SLOT / MENDATANG",
      icon: <Flame className="w-3.5 h-3.5" />,
    },
    {
      id: "COMPLETED",
      label: "SELESAI & REKAP",
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 shadow-2xl font-mono text-xs space-y-4">
      {/* BARIS 1: SINKRON DENGAN QUICK SEARCH HOMEPAGE (LOKASI, TANGGAL, TIPE EVENT) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* LOKASI / VENUE */}
        <div className="space-y-1 text-left">
          <label className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1">
            <MapPin className="w-3 h-3 text-brand-gold" /> Lokasi / Venue / EO
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.location}
              onChange={(e) => onChange({ location: e.target.value })}
              placeholder="Misal: Bekasi, Jakarta, Grand..."
              className="w-full bg-subcard border border-border-main rounded-xl p-3 pr-8 text-foreground placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-volt transition-colors"
            />
            {filters.location && (
              <button
                type="button"
                onClick={() => onChange({ location: "" })}
                aria-label="Hapus lokasi"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* TANGGAL MAIN */}
        <div className="space-y-1 text-left">
          <label className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1">
            <Calendar className="w-3 h-3 text-brand-volt" /> Tanggal Main
          </label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => onChange({ date: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors cursor-pointer"
          />
        </div>

        {/* TIPE EVENT */}
        <div className="space-y-1 text-left">
          <label className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1">
            Tipe Event
          </label>
          <select
            value={filters.eventType}
            onChange={(e) =>
              onChange({ eventType: e.target.value as EventTypeFilter })
            }
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors cursor-pointer"
          >
            <option value="ALL">Semua Tipe Match</option>
            <option value="OPEN_MATCH">Open Play (Slot Individu)</option>
            <option value="SPARING">Sparing Match</option>
            <option value="FEO_MATCH">FEO Match (HTM Per Tim)</option>
            <option value="MINI_LEAGUE">Mini League / Turnamen</option>
          </select>
        </div>
      </div>

      {/* BARIS 2: MOBILE-FIRST SCROLLABLE STATUS TABS */}
      <div className="pt-3 border-t border-border-main flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {statusTabs.map((tab) => {
            const isActive = filters.status === tab.id;
            const isLiveTab = tab.id === "LIVE";

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange({ status: tab.id })}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase border transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? isLiveTab
                      ? "bg-red-500/15 text-red-500 dark:text-red-400 border-red-500/40"
                      : "bg-brand-volt/15 text-brand-volt border-brand-volt/40"
                    : "bg-subcard text-brand-muted hover:text-foreground border-border-main"
                }`}
              >
                {/* {tab.icon} */}
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                      isLiveTab
                        ? "bg-red-500 text-white"
                        : "bg-brand-volt text-btn-volt-text"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* RESULT COUNTER & RESET */}
        <div className="flex items-center justify-between lg:justify-end gap-3 text-[11px] shrink-0">
          <span className="text-brand-muted">
            Ditemukan{" "}
            <strong className="text-foreground">{totalFound}</strong> Event
          </span>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="text-brand-gold hover:underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" /> Reset Filter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}