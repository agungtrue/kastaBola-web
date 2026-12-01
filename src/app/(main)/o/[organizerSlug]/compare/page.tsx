"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useOrganizerDetailById, useOrganizerDetailBySlug } from "@/features/organizers/hooks/useOrganizers";
import { CreateEventDialog } from "@/features/organizers/components/CreateEventDialog";
import {
  Building2,
  Calendar,
  Coins,
  Users,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  ShieldAlert,
  Camera,
  Droplets,
  MapPin,
  Clock,
  Shield,
} from "lucide-react";

export default function ManagementOrganizerDetailPage() {
  const params = useParams();
  const organizerId = params.id as string;
  const organizerSlug = params.organizerSlug as string;

  const {
    data: organizerData,
    isLoading,
    refetch,
  } = useOrganizerDetailBySlug(organizerSlug);

  const events = organizerData?.events;
  const organizer = organizerData;

  // Real-time Total Revenue Calculation (Support HTM Per Tim & Per Slot)
  const totalStats = useMemo(() => {
    if (!events) return { revenue: 0, totalSlots: 0, filledSlots: 0 };
    return events.reduce(
      (acc, evt) => {
        const isTeamEvent =
          evt.eventType === "FEO_MATCH" || evt.eventType === "MINI_LEAGUE";
        const effectivePrice =
          isTeamEvent && evt.pricePerTeam && evt.pricePerTeam > 0
            ? evt.pricePerTeam
            : evt.pricePerSlot;

        acc.revenue += effectivePrice * evt.filledSlots;
        acc.totalSlots += evt.maxSlots;
        acc.filledSlots += evt.filledSlots;
        return acc;
      },
      { revenue: 0, totalSlots: 0, filledSlots: 0 },
    );
  }, [events]);

  if (isLoading) {
    return (
      <div className="bg-[#0B0E11] min-h-screen text-white flex flex-col items-center justify-center space-y-3 font-mono">
        <div className="w-10 h-10 border-4 border-[#CCFF00] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase text-[#CCFF00]">
          MEMUAT DASHBOARD MANAGEMENT ORGANIZER...
        </p>
      </div>
    );
  }

  if (!organizer) {
    return (
      <div className="bg-[#0B0E11] min-h-screen text-white flex flex-col items-center justify-center space-y-4 font-mono p-4">
        <div className="text-xl font-black uppercase text-red-400">
          ORGANIZER TIDAK DITEMUKAN
        </div>
        <Link
          href="/organizers/manage"
          className="text-xs text-[#CCFF00] hover:underline"
        >
          ⬅ Kembali ke Daftar EO Saya
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#0B0E11] min-h-screen text-white font-sans p-4 md:p-8 select-none">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* MANAGEMENT BREADCRUMB & HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
              <Link href="/organizers/manage" className="hover:text-white">
                EO HUB
              </Link>
              <span>/</span>
              <span className="text-[#CCFF00] font-bold">{organizer.name}</span>
            </div>
            <h1 className="text-3xl font-black uppercase text-white tracking-tight flex items-center gap-3">
              MANAJEMEN KOMUNITAS
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/organizers/${organizer.slug}`}
              target="_blank"
              className="bg-[#1A1F26] border border-gray-800 hover:border-[#CCFF00]/40 text-gray-300 font-mono text-xs font-bold px-4 py-3 rounded-2xl transition-colors flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4 text-[#CCFF00]" />
              <span>PROFIL PUBLIK ↗</span>
            </Link>

            <CreateEventDialog
              organizerId={organizer.id}
              organizerName={organizer.name}
              defaultEventType="FEO_MATCH"
              onSuccess={() => refetch()}
            />
          </div>
        </div>

        {/* METRICS DASHBOARD CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
          <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-gray-400 text-xs">
              <Coins className="w-4 h-4 text-[#FFA800]" />
              <span className="uppercase">TOTAL OMSET EVENT</span>
            </div>
            <div className="text-2xl font-black text-[#CCFF00]">
              Rp {totalStats.revenue.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-gray-400 text-xs">
              <Calendar className="w-4 h-4 text-[#CCFF00]" />
              <span className="uppercase">TOTAL EVENT DITERBITKAN</span>
            </div>
            <div className="text-2xl font-black text-white">
              {events?.length || 0} Sesi
            </div>
          </div>

          <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-gray-400 text-xs">
              <Users className="w-4 h-4 text-[#CCFF00]" />
              <span className="uppercase">TOTAL SLOT / TIM TERJUAL</span>
            </div>
            <div className="text-2xl font-black text-[#FFA800]">
              {totalStats.filledSlots} / {totalStats.totalSlots}
            </div>
          </div>
        </div>

        {/* EVENT CONTROL TABLE / LIST */}
        <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-800 pb-4">
            <h2 className="text-lg font-black uppercase text-white tracking-tight">
              DAFTAR EVENT DITERBITKAN
            </h2>
          </div>

          {events && events.length > 0 ? (
            <div className="space-y-3 font-mono">
              {events.map((evt) => {
                const isTeamEvent =
                  evt.eventType === "FEO_MATCH" ||
                  evt.eventType === "MINI_LEAGUE";

                const displayPrice =
                  isTeamEvent && evt.pricePerTeam && evt.pricePerTeam > 0
                    ? evt.pricePerTeam
                    : evt.pricePerSlot;
                const priceUnit = isTeamEvent ? "/ Tim" : "/ Slot";
                const quotaUnit = isTeamEvent ? "Tim Terdaftar" : "Slot Terisi";

                return (
                  <div
                    key={evt.id}
                    className="bg-[#0B0E11] border border-gray-800 hover:border-[#CCFF00]/40 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-2">
                      {/* EVENT TYPE & DATETIME */}
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold uppercase bg-[#CCFF00]/10 text-[#CCFF00] px-2 py-0.5 rounded border border-[#CCFF00]/20 flex items-center gap-1">
                          {isTeamEvent && <Shield className="w-3 h-3" />}
                          {evt.eventType}
                        </span>
                        <span className="text-xs text-gray-400 font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-500" />
                          {new Date(evt.eventDate).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      {/* EVENT TITLE */}
                      <div className="font-bold text-sm text-white uppercase tracking-tight">
                        {evt.title}
                      </div>

                      {/* VENUE & PITCH INFO */}
                      <div className="text-xs text-gray-400 flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1 text-gray-300">
                          <MapPin className="w-3.5 h-3.5 text-[#FFA800]" />
                          {evt.venueName}
                          {evt.pitchName ? ` (${evt.pitchName})` : ""}
                        </span>
                        {evt.gameFormat && (
                          <span className="text-[9px] bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded font-bold">
                            {evt.gameFormat}
                          </span>
                        )}
                        {evt.durationMinutes && (
                          <span className="text-[10px] text-gray-500">
                            &bull; {evt.durationMinutes} Menit
                          </span>
                        )}
                      </div>

                      {/* BADGES FASILITAS */}
                      <div className="flex items-center gap-1.5 pt-1">
                        {evt.includeReferee && (
                          <span className="inline-flex items-center gap-1 text-[9px] bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/20 px-2 py-0.5 rounded-md font-bold">
                            <ShieldAlert className="w-3 h-3" /> WASIT
                          </span>
                        )}
                        {evt.includePhotographer && (
                          <span className="inline-flex items-center gap-1 text-[9px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-md font-bold">
                            <Camera className="w-3 h-3" /> MEDIA
                          </span>
                        )}
                        {evt.includeWater && (
                          <span className="inline-flex items-center gap-1 text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-md font-bold">
                            <Droplets className="w-3 h-3" /> AIR MINUM
                          </span>
                        )}
                      </div>
                    </div>

                    {/* SLOT PRICING & ROSTER ACTION */}
                    <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-gray-800/80 pt-3 md:pt-0">
                      <div className="text-left md:text-right space-y-0.5">
                        <div className="text-xs font-bold text-[#FFA800]">
                          Rp {displayPrice.toLocaleString("id-ID")}{" "}
                          <span className="text-[10px] text-gray-400 font-normal">
                            {priceUnit}
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {evt.filledSlots}/{evt.maxSlots} {quotaUnit}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            alert(`Kontrol Roster Event: ${evt.id}`)
                          }
                          className="bg-[#1A1F26] hover:bg-[#CCFF00] hover:text-[#0B0E11] border border-gray-700 text-gray-300 font-bold px-3 py-2 rounded-xl text-xs transition-colors flex items-center gap-1"
                        >
                          <span>KELOLA ROSTER</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center font-mono text-xs text-gray-500 bg-[#0B0E11] rounded-2xl border border-gray-800/60 space-y-3">
              <p>Belum ada event yang diterbitkan oleh komunitas ini.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
