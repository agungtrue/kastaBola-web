"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useOrganizerDetailBySlug } from "@/features/organizers/hooks/useOrganizers";
import {
  Calendar,
  ShieldCheck,
  Share2,
  X,
  Maximize2,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { OrganizerUpcomingEventsTab } from "@/features/organizers/components/OrganizerUpcomingEventsTab";
import { OrganizerRulesTab } from "@/features/organizers/components/OrganizerRulesTab";
import { OrganizerPastEventsTab } from "@/features/organizers/components/OrganizerPastEventsTab";
import { PageBreadcrumb } from "@/components/common/PageBreadcrumb";
import { useQueryTab } from "@/hooks/useQueryTab";

export type TabIdType = "UPCOMING" | "RULES" | "PAST";

const ORGANIZER_DETAIL_TABS: readonly TabIdType[] = [
  "UPCOMING",
  "RULES",
  "PAST",
] as const;

export default function OrganizerPublicClient() {
  const params = useParams();
  const slug = params.organizerSlug as string;
  const { data: organizer, isLoading } = useOrganizerDetailBySlug(slug);

  const { activeTab, setActiveTab } = useQueryTab<TabIdType>({
    paramName: "tab",
    defaultTab: "UPCOMING",
    validTabs: ORGANIZER_DETAIL_TABS,
    historyMode: "replace",
  });

  {
    /* STATE & ESCAPE LISTENER (TAMBAHKAN DI ATAS RETURN) */
  }
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [bannerLoadError, setBannerLoadError] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    title: string;
    subtitle?: string;
    shape: "circle" | "banner";
  } | null>(null);

  const canPreviewLogo = Boolean(organizer?.logoUrl && !avatarLoadError);
  const canPreviewBanner = Boolean(organizer?.bannerUrl && !bannerLoadError);
  const DEFAULT_BANNER_URL =
    "https://kastabola-assets.sgp1.cdn.digitaloceanspaces.com/banners/players/530f99d5-2d90-4fbb-8d64-2ef96b070369.webp";

  useEffect(() => {
    if (!previewImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewImage]);

  const handleShareProfile = async () => {
    const organizerSlug = organizer?.slug || slug;
    const shareUrl = `${window.location.origin}/o/${encodeURIComponent(organizerSlug)}`;
    const shareTitle = `${organizer?.name || "Organizer"} - KastaBola`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      toast.success("TAUTAN PROFIL DISALIN!", {
        description: "Tautan profil EO telah disalin ke clipboard.",
      });
    } catch {
      toast.error("GAGAL MENYALIN TAUTAN");
    }
  };

  const { upcomingEvents, pastEvents, totalPublicEvents } = useMemo(() => {
    const allEvents = organizer?.events ?? [];
    const publicOnly = allEvents.filter(
      (e) => e.status !== "DRAFT" && e.status !== "CANCELLED",
    );

    const upcoming = publicOnly
      .filter((e) => e.status !== "COMPLETED")
      .sort(
        (a, b) =>
          new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
      );

    const past = publicOnly
      .filter((e) => e.status === "COMPLETED")
      .sort(
        (a, b) =>
          new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
      );

    return {
      upcomingEvents: upcoming,
      pastEvents: past,
      totalPublicEvents: publicOnly.length,
    };
  }, [organizer?.events]);

  if (isLoading) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono transition-colors">
        <div className="w-10 h-10 border-4 border-brand-volt border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase text-brand-volt">
          MEMUAT PROFIL KOMUNITAS...
        </p>
      </div>
    );
  }

  if (!organizer) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-4 font-mono p-4 transition-colors">
        <div className="text-xl font-black uppercase text-red-500 dark:text-red-400">
          ORGANIZER TIDAK DITEMUKAN
        </div>
        <Link href="/eo" className="text-xs text-brand-volt hover:underline">
          ⬅ Kembali ke Direktori EO
        </Link>
      </div>
    );
  }

  //   organizer.isVerified = true;

  return (
    <>
      <Header />
      <PageBreadcrumb fallbackHref="/eo" items={[]} />
      <div className="bg-background min-h-screen text-foreground font-sans select-none p-2 md:p-4 pb-16 transition-colors">
        {/* HERO / BRANDING HEADER */}
        <div className="relative bg-card border border-border-main rounded-3xl overflow-hidden shadow-2xl select-none max-w-6xl mx-auto">
          {/* BANNER IMAGE (STANDAR RASIO 3:1 + PREVIEW) */}
          <div className="group relative w-full aspect-[3/1] min-h-[140px] max-h-[360px] bg-gradient-to-r from-card via-subcard to-card overflow-hidden">
            {canPreviewBanner ? (
              <>
                <img
                  src={organizer.bannerUrl!}
                  alt={`${organizer.name} Banner`}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerLoadError(true)}
                  onClick={() =>
                    setPreviewImage({
                      url: organizer.bannerUrl!,
                      title: organizer.name,
                      subtitle: "OFFICIAL ORGANIZER",
                      shape: "banner",
                    })
                  }
                  className="w-full h-full object-cover object-center cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-300"
                />

                <button
                  type="button"
                  onClick={() =>
                    setPreviewImage({
                      url: organizer.bannerUrl!,
                      title: organizer.name,
                      subtitle: "OFFICIAL ORGANIZER",
                      shape: "banner",
                    })
                  }
                  title="Lihat banner penuh"
                  className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 bg-background/80 backdrop-blur-md text-foreground border border-border-main px-2.5 py-1 rounded-full font-mono text-[10px] font-bold inline-flex items-center gap-1.5 shadow-md transition-opacity cursor-zoom-in"
                >
                  <Maximize2 className="w-3 h-3 text-brand-volt" />
                  <span className="hidden sm:inline">LIHAT BANNER</span>
                </button>
              </>
            ) : (
              <img
                src={DEFAULT_BANNER_URL}
                alt="KastaBola default banner"
                className="w-full h-full object-cover object-center select-none pointer-events-none"
              />
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card via-card/30 to-transparent" />
            <div className="pointer-events-none absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt z-10" />
          </div>

          {/* HEADER CONTENT */}
          <div className="px-5 sm:px-8 pb-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-5 relative z-10">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left min-w-0">
                {/* EO LOGO (OVERLAP KE BANNER + ROUNDED-FULL + PREVIEW) */}
                <div className="relative shrink-0 -mt-12 sm:-mt-14 z-10">
                  {canPreviewLogo ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: organizer.logoUrl!,
                          title: organizer.name,
                          subtitle: "OFFICIAL ORGANIZER",
                          shape: "circle",
                        })
                      }
                      title="Lihat logo organizer"
                      aria-label={`Lihat logo ${organizer.name}`}
                      className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-volt/40 hover:ring-brand-volt flex items-center justify-center overflow-hidden shadow-2xl cursor-zoom-in transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-volt"
                    >
                      <img
                        src={organizer.logoUrl!}
                        alt={organizer.name}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarLoadError(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                        <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                      </span>
                    </button>
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-volt/40 flex items-center justify-center font-mono font-black text-2xl sm:text-3xl text-brand-volt overflow-hidden shadow-2xl">
                      {organizer.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* BLOK IDENTITAS (BERSIH DI ATAS BG-CARD SEHINGGA JUDUL 100% KONTRAS) */}
                <div className="space-y-2 pt-1 sm:pt-3.5 font-mono flex-1 min-w-0">
                  {/* BARIS BADGE STATUS: OFFICIAL ORGANIZER + VERIFIED */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    {/* <span className="bg-brand-volt/10 text-brand-volt border border-brand-volt/25 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-volt shrink-0" />
                      <span>OFFICIAL ORGANIZER</span>
                    </span> */}

                    {/* {organizer.isVerified && (
                      <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[10px] sm:text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                        <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>VERIFIED</span>
                      </span>
                    )} */}
                  </div>

                  {/* NAMA EO + CENTANG VERIFIED INLINE */}
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase text-foreground tracking-tight leading-tight break-words">
                      {organizer.name}
                    </h1>

                    {organizer.isVerified && (
                      <BadgeCheck
                        className="w-6 h-6 sm:w-7 sm:h-7 text-brand-volt shrink-0"
                        title="Verified Organizer KastaBola"
                      />
                    )}
                  </div>

                  {/* DESKRIPSI EO */}
                  <p className="text-xs sm:text-sm text-brand-muted max-w-xl mx-auto sm:mx-0 leading-relaxed font-sans">
                    {organizer.description ||
                      "Penyelenggara event pertandingan fun soccer, trofeo & sparing resmi di Kastabola."}
                  </p>

                  {/* TOTAL EVENT COUNTER */}
                  <div className="flex items-center justify-center sm:justify-start gap-4 text-xs pt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-foreground font-bold">
                      <Calendar className="w-3.5 h-3.5 text-brand-volt shrink-0" />
                      <span className="tabular-nums">{totalPublicEvents}</span>{" "}
                      Pertandingan Terdaftar
                    </span>
                  </div>
                </div>
              </div>

              {/* SHARE BUTTON */}
              <div className="flex items-center gap-2 w-full md:w-auto sm:pt-3.5 font-mono shrink-0">
                <button
                  type="button"
                  onClick={handleShareProfile}
                  className="w-full md:w-auto bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-brand-volt" />
                  <span>BAGIKAN PROFIL</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* LIGHTBOX MODAL PREVIEW LOGO & BANNER */}
        {previewImage && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${previewImage.title}`}
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full flex flex-col items-center gap-4 ${
                previewImage.shape === "banner"
                  ? "max-w-4xl"
                  : "max-w-sm sm:max-w-md"
              }`}
            >
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Tutup preview"
                className="self-end w-9 h-9 rounded-full bg-card/90 hover:bg-card text-foreground border border-border-main flex items-center justify-center shadow-lg cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {previewImage.shape === "banner" ? (
                <div className="w-full aspect-[3/1] rounded-2xl sm:rounded-3xl border-2 border-card ring-2 ring-brand-volt/40 overflow-hidden bg-background shadow-2xl">
                  <img
                    src={previewImage.url}
                    alt={previewImage.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border-4 border-card ring-4 ring-brand-volt/40 overflow-hidden bg-background shadow-2xl">
                  <img
                    src={previewImage.url}
                    alt={previewImage.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="bg-card/90 backdrop-blur-md border border-border-main px-4 py-2 rounded-full text-center font-mono shadow-lg">
                <p className="text-xs sm:text-sm font-black uppercase text-foreground">
                  {previewImage.title}
                </p>
                {previewImage.subtitle && (
                  <p className="text-[11px] font-bold text-brand-volt">
                    {previewImage.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CONTENT BODY */}
        <div className="max-w-5xl mx-auto px-2 sm:px-8 mt-8 space-y-6">
          {/* TABS NAVIGATION */}
          <div className="flex border-b border-border-main font-mono text-xs gap-4 sm:gap-6 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("UPCOMING")}
              className={`pb-3 font-bold transition-all relative whitespace-nowrap cursor-pointer ${
                activeTab === "UPCOMING"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              EVENT AKTIF ({upcomingEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("RULES")}
              className={`pb-3 font-bold transition-all relative whitespace-nowrap cursor-pointer ${
                activeTab === "RULES"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              INFO BAYAR & ATURAN
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("PAST")}
              className={`pb-3 font-bold transition-all relative whitespace-nowrap cursor-pointer ${
                activeTab === "PAST"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              RIWAYAT EVENT ({pastEvents.length})
            </button>
          </div>

          {/* ACTIVE TAB PANEL */}
          {activeTab === "UPCOMING" && (
            <OrganizerUpcomingEventsTab
              events={upcomingEvents}
              organizerName={organizer.name}
            />
          )}

          {activeTab === "RULES" && (
            <OrganizerRulesTab bankAccountInfo={organizer.bankAccountInfo} />
          )}

          {activeTab === "PAST" && (
            <OrganizerPastEventsTab events={pastEvents} />
          )}

          {/* VIRAL LOOP FOOTER BADGE */}
          <div className="pt-8 text-center font-mono text-xs text-brand-muted border-t border-border-main">
            <span>POWERED & SUPPORTED BY </span>
            <span className="text-brand-volt font-bold">KASTABOLA</span>
          </div>
        </div>
      </div>
    </>
  );
}
