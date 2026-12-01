"use client";

import React from "react";
import {
  Search,
  MapPin,
  ArrowUpDown,
  X,
  LayoutGrid,
  Flame,
  CheckCircle2,
  Shield,
  Zap,
} from "lucide-react";
import {
  ORGANIZER_REGIONS,
  OrganizerFilterCategory,
  OrganizerSortOption,
  PublicOrganizersFilter,
} from "../types/organizer.types";

interface OrganizersFilterBarProps {
  filters: PublicOrganizersFilter;
  totalFound: number;
  onChange: (next: Partial<PublicOrganizersFilter>) => void;
  onReset: () => void;
}

const CATEGORY_TABS: {
  id: OrganizerFilterCategory;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "ALL",
    label: "SEMUA EO",
    icon: <LayoutGrid className="w-3.5 h-3.5" />,
  },
  {
    id: "HAS_ACTIVE_EVENT",
    label: "EVENT AKTIF",
    icon: <Flame className="w-3.5 h-3.5" />,
  },
  {
    id: "VERIFIED",
    label: "VERIFIED EO",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  {
    id: "FEO_SPECIALIST",
    label: "FEO & TURNAMEN",
    icon: <Shield className="w-3.5 h-3.5" />,
  },
  {
    id: "OPEN_PLAY",
    label: "OPEN PLAY",
    icon: <Zap className="w-3.5 h-3.5" />,
  },
];

export function OrganizersFilterBar({
  filters,
  totalFound,
  onChange,
  onReset,
}: OrganizersFilterBarProps) {
  const hasActiveFilter =
    filters.search.trim() !== "" ||
    filters.region !== "Semua Region" ||
    filters.category !== "ALL";

  return (
    <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 shadow-2xl font-mono text-xs space-y-4">
      {/* BARIS 1: SEARCH EO, REGION, SORT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* SEARCH NAMA EO / VENUE */}
        <div className="md:col-span-6 space-y-1 text-left">
          <label
            htmlFor="search-eo-input"
            className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1.5"
          >
            <Search className="w-3 h-3 text-brand-volt" /> Cari Nama EO /
            Komunitas / Homebase
          </label>
          <div className="relative">
            <input
              id="search-eo-input"
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Misal: Bekasi Football Hub, Julu, Grand Mini Soccer..."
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
        <div className="md:col-span-3 space-y-1 text-left">
          <label
            htmlFor="filter-eo-region"
            className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1.5"
          >
            <MapPin className="w-3 h-3 text-brand-gold" /> Region / Kota
          </label>
          <select
            id="filter-eo-region"
            value={filters.region}
            onChange={(e) => onChange({ region: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors cursor-pointer"
          >
            {ORGANIZER_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        {/* SORTING */}
        <div className="md:col-span-3 space-y-1 text-left">
          <label
            htmlFor="sort-eo-select"
            className="text-brand-muted text-[10px] uppercase font-bold flex items-center gap-1.5"
          >
            <ArrowUpDown className="w-3 h-3 text-brand-volt" /> Urutkan
          </label>
          <select
            id="sort-eo-select"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ sortBy: e.target.value as OrganizerSortOption })
            }
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt transition-colors cursor-pointer"
          >
            <option value="MOST_EVENTS">Event Digelar Terbanyak</option>
            <option value="ACTIVE_FIRST">Event Aktif Terbanyak</option>
            <option value="MOST_PARTICIPANTS">Total Peserta Terbesar</option>
            <option value="NAME_ASC">Nama EO (A - Z)</option>
          </select>
        </div>
      </div>

      {/* BARIS 2: MOBILE-SCROLLABLE CATEGORY CHIPS & COUNTER */}
      <div className="pt-3 border-t border-border-main flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {CATEGORY_TABS.map((tab) => {
            const active = filters.category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange({ category: tab.id })}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase border transition-all flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-brand-volt/15 text-brand-volt border-brand-volt/40"
                    : "bg-subcard text-brand-muted hover:text-foreground border-border-main"
                }`}
              >
                {/* {tab.icon} */}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 text-[11px] shrink-0">
          <span className="text-brand-muted">
            Menampilkan{" "}
            <strong className="text-foreground">{totalFound}</strong> EO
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