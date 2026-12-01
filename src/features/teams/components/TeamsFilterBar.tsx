"use client";

import React from "react";
import {
  Search,
  MapPin,
  ArrowUpDown,
  X,
  Swords,
  UserPlus,
  LayoutGrid,
} from "lucide-react";
import {
  PublicTeamsFilter,
  TEAM_REGIONS,
  TeamFilterStatus,
  TeamSortOption,
} from "../types/team.types";

interface TeamsFilterBarProps {
  filters: PublicTeamsFilter;
  totalFound: number;
  onChange: (next: Partial<PublicTeamsFilter>) => void;
  onReset: () => void;
}

const STATUS_TABS: {
  id: TeamFilterStatus;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "ALL",
    label: "SEMUA TIM",
    icon: <LayoutGrid className="w-3.5 h-3.5" />,
  },
  {
    id: "OPEN_SPARRING",
    label: "OPEN SPARRING",
    icon: <Swords className="w-3.5 h-3.5" />,
  },
  {
    id: "OPEN_RECRUITMENT",
    label: "OPEN REKRUTMEN",
    icon: <UserPlus className="w-3.5 h-3.5" />,
  },
];

export function TeamsFilterBar({
  filters,
  totalFound,
  onChange,
  onReset,
}: TeamsFilterBarProps) {
  const hasActiveFilter =
    filters.search.trim() !== "" ||
    filters.region !== "Semua Region" ||
    filters.status !== "ALL";

  return (
    <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 shadow-2xl font-mono text-xs space-y-4">
      {/* BARIS 1: SEARCH, REGION, SORT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* SEARCH NAMA / KODE TIM */}
        <div className="md:col-span-6 space-y-1">
          <label className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1.5">
            <Search className="w-3 h-3 text-brand-volt" /> Cari Nama Tim /
            Kapten / Homebase
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Misal: Laskar FC, LFC, Grand Mini Soccer..."
              className="w-full bg-subcard border border-border-main rounded-xl py-3 pl-3.5 pr-9 text-foreground placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-volt transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ search: "" })}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-foreground p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* FILTER REGION */}
        <div className="md:col-span-3 space-y-1">
          <label className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-brand-gold" /> Region / Kota
          </label>
          <select
            value={filters.region}
            onChange={(e) => onChange({ region: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors cursor-pointer"
          >
            {TEAM_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        {/* SORTING */}
        <div className="md:col-span-3 space-y-1">
          <label className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1.5">
            <ArrowUpDown className="w-3 h-3 text-brand-volt" /> Urutkan
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ sortBy: e.target.value as TeamSortOption })
            }
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors cursor-pointer"
          >
            <option value="WIN_RATE">Win Rate Tertinggi</option>
            <option value="MATCHES">Match Terbanyak</option>
            <option value="SQUAD">Total Skuad Terbesar</option>
            <option value="NAME_ASC">Nama Tim (A - Z)</option>
          </select>
        </div>
      </div>

      {/* BARIS 2: MOBILE-SCROLLABLE STATUS CHIPS & RESULT COUNTER */}
      <div className="pt-3 border-t border-border-main flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {STATUS_TABS.map((tab) => {
            const active = filters.status === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange({ status: tab.id })}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase border transition-all flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-brand-volt/15 text-brand-volt border-brand-volt/40"
                    : "bg-subcard text-brand-muted hover:text-foreground border-border-main"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div> */}

        <div className="flex items-center justify-between sm:justify-end gap-3 text-[11px]">
          <span className="text-brand-muted">
            Menampilkan{" "}
            <strong className="text-foreground">{totalFound}</strong> Tim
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