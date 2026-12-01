"use client";

import React, { useState } from "react";
import {
  Camera,
  Droplets,
  HeartPulse,
  ImageIcon,
  Info,
  Loader2,
  Plus,
  Save,
  ShieldAlert,
  Shirt,
  Sparkles,
  X,
} from "lucide-react";
import { useUpdateEventDetails } from "../hooks/useUpdateEventDetails";
import ImageUploader from "@/components/common/ImageUploader";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";

interface EOEventInfoSettingsTabProps {
  event: {
    id: string;
    slug: string;
    title: string;
    venueName: string;
    pitchName?: string | null;
    address?: string | null;
    bannerUrl?: string | null;
    durationMinutes: number;
    includeReferee?: boolean;
    includePhotographer?: boolean;
    includeWater?: boolean;
    includeBibs?: boolean;
    includeFirstAid?: boolean;
    includeLaundry?: boolean;
    additionalFacilities?: string[] | null;
    matchRules?: string[] | null;
  };
}

export default function EOEventInfoSettingsTab({
  event,
}: EOEventInfoSettingsTabProps) {
  const updateMutation = useUpdateEventDetails(event.id, event.slug);
  const token = useAuthStore((s) => s.token ?? "");

  const [form, setForm] = useState({
    title: event.title ?? "",
    venueName: event.venueName ?? "",
    pitchName: event.pitchName ?? "",
    address: event.address ?? "",
    bannerUrl: (event.bannerUrl ?? null) as string | null,
    durationMinutes: event.durationMinutes ?? 120,
    includeReferee: Boolean(event.includeReferee),
    includePhotographer: Boolean(event.includePhotographer),
    includeWater: Boolean(event.includeWater),
    includeBibs: Boolean(event.includeBibs),
    includeFirstAid: Boolean(event.includeFirstAid),
    includeLaundry: Boolean(event.includeLaundry),
    additionalFacilities: Array.isArray(event.additionalFacilities)
      ? event.additionalFacilities
      : [],
    matchRulesText: Array.isArray(event.matchRules)
      ? event.matchRules.join("\n")
      : "",
  });

  const [facilityInput, setFacilityInput] = useState("");

  const toggleFacility = (
    key:
      | "includeReferee"
      | "includePhotographer"
      | "includeWater"
      | "includeBibs"
      | "includeFirstAid"
      | "includeLaundry",
  ) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddFacility = () => {
    const trimmed = facilityInput.trim();
    if (!trimmed) return;
    if (!form.additionalFacilities.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        additionalFacilities: [...prev.additionalFacilities, trimmed],
      }));
    }
    setFacilityInput("");
  };

  const handleRemoveFacility = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      additionalFacilities: prev.additionalFacilities.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      title: form.title.trim(),
      venueName: form.venueName.trim(),
      pitchName: form.pitchName.trim(),
      address: form.address.trim(),
      bannerUrl: form.bannerUrl || '',
      durationMinutes: Number(form.durationMinutes),
      includeReferee: form.includeReferee,
      includePhotographer: form.includePhotographer,
      includeWater: form.includeWater,
      includeBibs: form.includeBibs,
      includeFirstAid: form.includeFirstAid,
      includeLaundry: form.includeLaundry,
      additionalFacilities: form.additionalFacilities,
      matchRules: form.matchRulesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card border border-border-main rounded-3xl p-5 sm:p-7 space-y-6 font-mono text-xs shadow-xl"
    >
      <div className="border-b border-border-main pb-4">
        <h2 className="font-bold text-sm text-brand-volt uppercase tracking-wider">
          PENGATURAN INFO, FASILITAS & KETENTUAN
        </h2>
        <p className="text-[11px] text-brand-muted mt-0.5">
          Perubahan langsung tampil di halaman publik pendaftaran peserta.
        </p>
      </div>

      {/* BANNER SAMPUL EVENT (STANDAR ASPECT 3:1) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-brand-muted text-[10px] uppercase font-bold tracking-wider">
            BANNER SAMPUL EVENT (RASIO 3:1)
          </label>
          {form.bannerUrl && (
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, bannerUrl: null }))}
              className="text-[10px] text-red-500 hover:underline font-bold cursor-pointer"
            >
              HAPUS BANNER
            </button>
          )}
        </div>

        <div className="relative w-full aspect-[3/1] min-h-[120px] max-h-[260px] rounded-2xl bg-subcard border border-border-main overflow-hidden group">
          {form.bannerUrl ? (
            <img
              src={form.bannerUrl}
              alt={form.title || "Banner Event"}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full opacity-20 flex flex-col items-center justify-center gap-1.5"
              style={{
                backgroundImage: `radial-gradient(var(--brand-volt) 1px, transparent 1px)`,
                backgroundSize: "16px 16px",
              }}
            >
              <ImageIcon className="w-5 h-5 text-brand-muted" />
              <span className="text-[10px] text-brand-muted font-bold">
                BELUM ADA BANNER EVENT (REKOMENDASI 1200x400 PX)
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-card/80 via-card/20 to-transparent" />

          {token && (
            <div className="absolute top-3 right-3 z-20">
              <ImageUploader
                variant="compact-button"
                category="EVENT_BANNER"
                aspectRatio={3}
                shape="banner"
                label={form.bannerUrl ? "UBAH BANNER" : "UPLOAD BANNER"}
                value={form.bannerUrl}
                token={token}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, bannerUrl: url }))
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* DETAIL VENUE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-brand-muted text-[10px] uppercase block">
            JUDUL EVENT *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted text-[10px] uppercase block">
            NAMA VENUE / STADION *
          </label>
          <input
            type="text"
            required
            value={form.venueName}
            onChange={(e) => setForm({ ...form, venueName: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-brand-muted text-[10px] uppercase block">
            LAPANGAN / PITCH
          </label>
          <input
            type="text"
            value={form.pitchName}
            onChange={(e) => setForm({ ...form, pitchName: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-brand-muted text-[10px] uppercase block">
            ALAMAT LENGKAP VENUE
          </label>
          <input
            type="text"
            placeholder="Contoh: Jl. Raya Pekayon No. 12, Bekasi Selatan"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground focus:outline-none focus:border-brand-volt"
          />
        </div>
      </div>

      {/* FASILITAS TERMASUK */}
      <div className="space-y-3 pt-2 border-t border-border-main">
        <span className="text-brand-gold font-bold uppercase tracking-wider block text-xs">
          FASILITAS TERMASUK
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {[
            {
              key: "includeReferee" as const,
              label: "Wasit Resmi",
              icon: ShieldAlert,
            },
            {
              key: "includePhotographer" as const,
              label: "Fotografer",
              icon: Camera,
            },
            {
              key: "includeWater" as const,
              label: "Air Minum",
              icon: Droplets,
            },
            {
              key: "includeBibs" as const,
              label: "Rompi Tim",
              icon: Shirt,
            },
            {
              key: "includeFirstAid" as const,
              label: "P3K / Medis",
              icon: HeartPulse,
            },
            {
              key: "includeLaundry" as const,
              label: "Laundry Rompi",
              icon: Sparkles,
            },
          ].map((item) => {
            const Icon = item.icon;
            const isChecked = form[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleFacility(item.key)}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-[11px] transition-all cursor-pointer ${
                  isChecked
                    ? "bg-brand-volt/10 border-brand-volt text-brand-volt"
                    : "bg-subcard border-border-main text-brand-muted hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* FASILITAS TAMBAHAN */}
        <div className="space-y-2 pt-2">
          <label className="text-brand-muted block text-[10px] uppercase">
            FASILITAS TAMBAHAN OPSIONAL
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Contoh: Trophy & Medali, Drone, Parkir Gratis..."
              value={facilityInput}
              onChange={(e) => setFacilityInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddFacility();
                }
              }}
              className="flex-1 bg-subcard border border-border-main rounded-xl px-3 py-2 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt"
            />
            <button
              type="button"
              onClick={handleAddFacility}
              className="px-3.5 py-2 rounded-xl bg-subcard border border-border-main hover:border-brand-volt text-brand-volt font-bold text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>TAMBAH</span>
            </button>
          </div>

          {form.additionalFacilities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {form.additionalFacilities.map((fac, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] font-bold"
                >
                  <span>+ {fac}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFacility(idx)}
                    className="hover:text-foreground cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* KETENTUAN PERTANDINGAN */}
      <div className="space-y-2 pt-2 border-t border-border-main">
        <label className="text-brand-gold font-bold uppercase tracking-wider flex items-center gap-1.5 text-xs">
          <Info className="w-4 h-4" /> KETENTUAN PERTANDINGAN (1 BARIS = 1 POIN)
        </label>
        <textarea
          rows={4}
          placeholder={`Hadir di lokasi minimal 15 menit sebelum waktu kick-off.\nWajib menjaga ketersediaan jersey tim / rompi yang disiapkan host.\nMenjaga kesopanan, menghormati lawan bertanding & keputusan wasit.\nPembatalan pendaftaran H-1 tidak dapat di-refund.`}
          value={form.matchRulesText}
          onChange={(e) =>
            setForm({ ...form, matchRulesText: e.target.value })
          }
          className="w-full bg-subcard border border-border-main rounded-xl p-3 text-xs text-foreground placeholder-brand-muted/60 focus:outline-none focus:border-brand-volt leading-relaxed resize-y"
        />
      </div>

      {/* SUBMIT */}
      <div className="flex justify-end pt-2 border-t border-border-main">
        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="bg-btn-volt-bg text-btn-volt-text font-black px-6 py-3 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
        >
          {updateMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>SIMPAN PERUBAHAN</span>
        </button>
      </div>
    </form>
  );
}