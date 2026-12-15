"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter, usePathname, notFound } from "next/navigation";
import {
  Calendar,
  MapPin,
  Users,
  Share2,
  Clock,
  Lock,
  Check,
  MessageCircle,
  ShieldAlert,
  Camera,
  Droplets,
  Shield,
  ArrowLeft,
  Shirt,
  Info,
  ChevronRight,
  CheckCircle2,
  HeartPulse,
  BadgeCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { EventDetail } from "@/features/events/api/eventsApi";
import {
  useEventDetail,
  useMyEventRegistration,
} from "@/features/events/hooks/useEventDetail";
import { usePublicEventSchedule } from "@/features/events/hooks/usePublicEventSchedule";
import { ApplyEventModal } from "@/features/events/components/ApplyEventModal";
import PublicEventScheduleTab from "@/features/events/components/PublicEventScheduleTab";
import PublicEventStandingsTab from "@/features/events/components/PublicEventStandingsTab";
import PublicEventStatisticsTab from "@/features/events/components/PublicEventStatisticsTab";
import { useEventKnockoutBracket } from "@/features/events/hooks/useEventKnockoutBracket";
import PublicEventKnockoutTab from "@/features/events/components/PublicEventKnockoutTab";
import DetailPageSkeleton from "@/components/ui/DetailPageSkeleton";
import EventChampionBanner from "@/features/events/components/EventChampionBanner";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { PageBreadcrumb } from "@/components/common/PageBreadcrumb";

// Interfaces & Types (Kompatibel dengan API Backend & Fallback Mock)
export interface EventDetailItem {
  id: string;
  slug: string;
  title: string;
  eventType: "OPEN_MATCH" | "FEO_MATCH" | "MINI_LEAGUE" | "TROFEO" | "SPARING";
  status:
    | "DRAFT"
    | "PUBLISHED"
    | "LIVE"
    | "ONGOING"
    | "ON_GOING"
    | "COMPLETED"
    | "CANCELLED";
  venueName: string;
  pitchName?: string | null;
  address?: string | null;
  eventDate: string;
  durationMinutes: number;
  gameFormat: string; // e.g. "7v7", "8v8"
  includeReferee: boolean;
  includePhotographer: boolean;
  includeWater: boolean;
  includeBibs: boolean;
  pricePerSlot: number;
  pricePerTeam: number;
  maxSlots: number;
  filledSlots: number;
  bannerUrl?: string | null;
  includeFirstAid: boolean;
  includeLaundry: boolean;
  additionalFacilities: string;
  matchRules: string;
  organizer?: {
    id: string;
    name: string;
    slug: string;
    phone?: string | null;
    logoUrl?: string | null;
    verified?: boolean;
    isVerified?: boolean;
    bankAccountInfo?: {
      bankName: string;
      accountNumber: string;
      accountHolder: string;
    } | null;
  } | null;
  registeredTeams?: Array<{
    id: string;
    teamId?: string;
    name: string;
    slug: string;
    logoUrl?: string | null;
    registeredAt: string;
    isVerified: boolean;
  }>;
  showParticipants?: boolean;
  confirmedParticipants?: EventDetail["confirmedParticipants"];
  isPremiumUnlocked?: boolean;
  isRegistrationLocked?: boolean;
}

export default function EventPublicClient() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const slug = params.slug as string;
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [copiedLink, setCopiedLink] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  // Main Tabs State (5 Focused Tabs)
  const [activeTab, setActiveTab] = useState<
    "INFO" | "SCHEDULE" | "STANDINGS" | "STATS" | "BRACKET" | "KNOCKOUT"
  >("INFO");

  // Fase 1.1: Fetch Latest Event Data via TanStack Query
  const {
    data: remoteEvent,
    isLoading: isQueryLoading,
    error,
  } = useEventDetail(slug);

  const errorStatus = (error as any)?.response?.status;
  if (!isQueryLoading && errorStatus === 404) {
    notFound();
  }

  // Gabungkan data API live jika tersedia, atau gunakan fallback mock
  const event: EventDetailItem | null = remoteEvent
    ? {
        ...remoteEvent,
        additionalFacilities: remoteEvent.additionalFacilities ?? "",
        matchRules: remoteEvent.matchRules ?? "",
        registeredTeams:
          remoteEvent.confirmedParticipants
            ?.filter((p) => p.team)
            .map((p) => ({
              id: p.id,
              teamId: p.team!.id,
              name: p.team!.name,
              slug: p.team!.slug,
              logoUrl: p.team!.logoUrl,
              registeredAt: p.registeredAt,
              isVerified: Boolean(
                (p.team as { isVerified?: boolean }).isVerified,
              ),
            })) ?? [],
      }
    : null;

  // Fase 1: Cek status registrasi user saat ini pada event tersebut
  const { data: myRegistration } = useMyEventRegistration(
    remoteEvent?.id,
    isAuthenticated,
  );

  const { data: scheduleData, isLoading: isLoadingScheduleData } =
    usePublicEventSchedule(event?.id);
  // console.log({ scheduleData });

  const { data: knockoutData } = useEventKnockoutBracket(event?.id);

  const showKnockoutTab = Boolean(
    knockoutData?.hasKnockoutStage && knockoutData?.isKnockoutReady,
  );
  const isLoading = isQueryLoading || isLoadingScheduleData;

  if (isLoading) {
    return <DetailPageSkeleton />;
  }

  const isTeamEvent =
    event?.eventType === "FEO_MATCH" ||
    event?.eventType === "MINI_LEAGUE" ||
    event?.eventType === "TROFEO" ||
    (event?.pricePerTeam ?? 0) > 0;

  const isFull = (event?.filledSlots ?? 0) >= (event?.maxSlots ?? 0);
  const isEventEnded =
    event?.status === "ONGOING" ||
    event?.status === "COMPLETED" ||
    event?.status === "CANCELLED";

  const isNotOpenOrLocked = Boolean(
    event?.status === "DRAFT" || event?.isRegistrationLocked,
  );

  const isRegistrationClosed = isEventEnded || isNotOpenOrLocked;

  const remainingSlots = Math.max(
    0,
    (event?.maxSlots ?? 0) - (event?.filledSlots ?? 0),
  );
  const quotaPercent = Math.min(
    100,
    Math.round(((event?.filledSlots ?? 0) / (event?.maxSlots ?? 1)) * 100),
  );

  const handleShareEvent = async () => {
    const eventSlug = event?.slug || slug;
    const shareUrl = `${window.location.origin}/e/${encodeURIComponent(eventSlug)}`;
    const shareTitle = `${event?.title || "Event"} - KastaBola`;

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

      setCopiedLink(true);
      toast.success("TAUTAN EVENT DISALIN!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("GAGAL MENYALIN TAUTAN");
    }
  };

  const handleOpenApplyModal = () => {
    if (!isAuthenticated) {
      toast.info("Silakan login terlebih dahulu untuk mendaftar event.");
      router.push(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    setIsApplyModalOpen(true);
  };

  const handleContactOwnerWA = () => {
    if (!event?.organizer?.phone) {
      toast.error("NOMOR OWNER TIDAK TERSEDIA");
      return;
    }

    const eventSlug = event.slug || slug;
    const shareUrl = `${window.location.origin}/e/${encodeURIComponent(eventSlug)}`;
    const cleanPhone = String(event.organizer.phone)
      .replace(/\D/g, "")
      .replace(/^0/, "62");

    const statusNote =
      myRegistration?.status === "PENDING"
        ? "\n📌 *Status:* Sudah daftar di Kastabola (Menunggu Konfirmasi)"
        : "";

    const waText = `Halo *${event.organizer.name}*, saya ingin bertanya tentang event:\n⚽ *${event.title}*\n📍 *Venue:* ${event.venueName}${statusNote}\n\n${shareUrl}`;

    window.open(
      `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(waText)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  // if (isLoading) {
  //   return (
  //     <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono transition-colors">
  //       <div className="w-10 h-10 border-4 border-brand-volt border-t-transparent rounded-full animate-spin" />
  //       <p className="text-xs font-bold uppercase text-brand-volt">
  //         MEMUAT DETAIL PERTANDINGAN...
  //       </p>
  //     </div>
  //   );
  // }

  //   console.log("event...", { event });

  if (!event) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-4 font-mono p-4 transition-colors">
        <div className="text-xl font-black uppercase text-red-500 dark:text-red-400">
          EVENT TIDAK DITEMUKAN
        </div>
        <Link
          href="/o"
          className="text-xs text-brand-volt hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Organizer
        </Link>
      </div>
    );
  }

  const priceDisplay = isTeamEvent ? event.pricePerTeam : event.pricePerSlot;
  const DEFAULT_SPARING_BANNER_URL =
    "https://kastabola-assets.sgp1.cdn.digitaloceanspaces.com/banners/events/default-sparing-kastabola.webp";

  const isSparing = event.eventType === "SPARING";
  const showStandingsTab = isSparing
    ? false
    : knockoutData
      ? knockoutData.hasGroupStage
      : true;

  // Ambil tim host utama: prioritaskan registeredTeams[0] (tim pendaftar pertama / pembuat sparing),
  // lalu fallback ke scheduleData.matches[0] jika sudah ada match
  const primaryScheduleMatch = scheduleData?.matches?.[0] ?? null;

  const matchedHomeFromRegistered = primaryScheduleMatch?.home
    ? event.registeredTeams?.find(
        (t) =>
          t.name.trim().toLowerCase() ===
          (primaryScheduleMatch.home || "").trim().toLowerCase(),
      )
    : null;

  const hostTeam = isSparing
    ? (matchedHomeFromRegistered ??
      (primaryScheduleMatch?.home
        ? {
            id: primaryScheduleMatch.id,
            teamId: primaryScheduleMatch.id,
            name: primaryScheduleMatch.home,
            slug: primaryScheduleMatch.home
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-"),
            logoUrl: primaryScheduleMatch.homeLogoUrl ?? null,
            isVerified: false,
          }
        : (event.registeredTeams?.[0] ?? null)))
    : null;

  const hostPlayer =
    isSparing && !hostTeam
      ? ((event as any).createdByPlayer ?? (event as any).hostPlayer ?? null)
      : null;

  const resolvedBannerUrl =
    event.bannerUrl || (isSparing ? DEFAULT_SPARING_BANNER_URL : null);

  // Normalisasi objek event untuk prop ApplyEventModal
  const modalEventPayload: EventDetail = {
    id: event.id,
    title: event.title,
    slug: event.slug,
    eventType:
      event.eventType === "TROFEO" || event.eventType === "SPARING"
        ? "FEO_MATCH"
        : event.eventType,
    status: event.status === "ON_GOING" ? "ONGOING" : event.status,
    bannerUrl: event.bannerUrl,
    venueName: event.venueName,
    pitchName: event.pitchName,
    address: event.address,
    eventDate: event.eventDate,
    durationMinutes: event.durationMinutes,
    gameFormat: event.gameFormat,
    includeReferee: event.includeReferee,
    includePhotographer: event.includePhotographer,
    includeWater: event.includeWater,
    includeBibs: event.includeBibs,
    includeFirstAid: event.includeFirstAid,
    includeLaundry: event.includeFirstAid,
    additionalFacilities: event.additionalFacilities,
    matchRules: event.matchRules,
    pricePerSlot: event.pricePerSlot,
    pricePerTeam: event.pricePerTeam,
    maxSlots: event.maxSlots,
    filledSlots: event.filledSlots,
    organizer: event.organizer
      ? {
          id: event.organizer.id,
          name: event.organizer.name,
          slug: event.organizer.slug,
          logoUrl: event.organizer.logoUrl,
          verified: Boolean(event.organizer.verified),
          phone: event.organizer.phone,
          bankAccountInfo: event.organizer.bankAccountInfo ?? null,
        }
      : null,
    confirmedParticipants: event.confirmedParticipants ?? [],
  };

  return (
    <>
      <Header />
      <PageBreadcrumb fallbackHref="/events" items={[]} />
      <div className="bg-background min-h-screen text-foreground font-sans select-none pt-2 md:pt-2 pb-28 md:pb-16 transition-colors">
        {/* HEADER EVENT BRANDING */}
        <div className="relative bg-card border border-border-main rounded-3xl overflow-hidden shadow-2xl select-none max-w-6xl mx-auto">
          {/* BANNER IMAGE — STANDAR ASPECT 3:1 */}
          <div className="relative w-full aspect-[3/1] min-h-[140px] max-h-[380px] bg-gradient-to-r from-card via-subcard to-card overflow-hidden group">
            {resolvedBannerUrl ? (
              <img
                src={resolvedBannerUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full opacity-10 flex items-center justify-center"
                style={{
                  backgroundImage: `radial-gradient(var(--brand-volt) 1px, transparent 1px)`,
                  backgroundSize: "16px 16px",
                }}
              />
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/80 via-card/20 to-transparent" />
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />
          </div>

          {/* HEADER CONTENT — JUDUL SELALU DI AREA CARD (BEBAS OVERLAP BANNER) */}
          <div className="px-5 sm:px-8 pt-4 sm:pt-5 pb-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-5 relative z-10">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5 sm:gap-4 text-center sm:text-left min-w-0 flex-1">
                {/* AVATAR HOST ROUNDED-FULL (SPARING -> TIM/PLAYER | EVENT -> EO) */}
                {(() => {
                  const hostDisplay = isSparing
                    ? hostTeam
                      ? {
                          href: `/t/${encodeURIComponent(hostTeam.slug || hostTeam.teamId || hostTeam.id)}`,
                          name: hostTeam.name,
                          logoUrl: hostTeam.logoUrl,
                          isVerified: Boolean(hostTeam.isVerified),
                          roleLabel: "HOSTED BY:",
                          verifiedTitle: "Verified Club KastaBola",
                        }
                      : hostPlayer
                        ? {
                            href: `/p/${encodeURIComponent(hostPlayer.nickname || hostPlayer.id)}`,
                            name:
                              hostPlayer.fullName ||
                              hostPlayer.nickname ||
                              "Host",
                            logoUrl: hostPlayer.avatarUrl,
                            isVerified: Boolean(hostPlayer.isVerified),
                            roleLabel: "HOSTED BY:",
                            verifiedTitle: "Verified Player KastaBola",
                          }
                        : event.organizer
                          ? {
                              href: `/o/${encodeURIComponent(event.organizer.slug)}`,
                              name: event.organizer.name,
                              logoUrl: event.organizer.logoUrl,
                              isVerified: Boolean(
                                event.organizer.isVerified ||
                                event.organizer.verified,
                              ),
                              roleLabel: "HOST:",
                              verifiedTitle: "Verified Organizer KastaBola",
                            }
                          : null
                    : event.organizer
                      ? {
                          href: `/o/${encodeURIComponent(event.organizer.slug)}`,
                          name: event.organizer.name,
                          logoUrl: event.organizer.logoUrl,
                          isVerified: Boolean(
                            event.organizer.isVerified ||
                            event.organizer.verified,
                          ),
                          roleLabel: "HOST:",
                          verifiedTitle: "Verified Organizer KastaBola",
                        }
                      : null;

                  if (!hostDisplay) return null;

                  return (
                    <Link
                      href={hostDisplay.href}
                      title={hostDisplay.name}
                      className="group relative -mt-12 sm:-mt-14 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-volt/40 hover:ring-brand-volt flex items-center justify-center font-mono font-black text-xl sm:text-2xl text-brand-volt overflow-hidden shadow-2xl shrink-0 transition-all"
                    >
                      {hostDisplay.logoUrl ? (
                        <img
                          src={hostDisplay.logoUrl}
                          alt={hostDisplay.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        hostDisplay.name.slice(0, 2).toUpperCase()
                      )}
                    </Link>
                  );
                })()}

                {/* BLOK IDENTITAS EVENT (BERSIH DI ATAS BG-CARD) */}
                <div className="space-y-2 pt-0.5 sm:pt-3.5 font-mono min-w-0 flex-1">
                  {/* BARIS 1: BADGE EVENT TYPE, FORMAT & LIVE STATUS (SATU BARIS RAPI DI MOBILE & DESKTOP) */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2">
                    <span className="bg-brand-volt/10 text-brand-volt border border-brand-volt/25 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                      <span>{event.eventType}</span>
                    </span>

                    {event.gameFormat && (
                      <span className="bg-subcard text-foreground border border-border-main px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                        {event.gameFormat}
                      </span>
                    )}

                    {event.status === "LIVE" && (
                      <span className="bg-red-500/15 text-red-500 border border-red-500/30 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span>LIVE MATCHDAY</span>
                      </span>
                    )}

                    {event.isPremiumUnlocked && (
                      <span
                        title="Verified Stats & Ranked Event"
                        className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1"
                      >
                        <BadgeCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span>PREMIUM EVENT</span>
                      </span>
                    )}
                  </div>

                  {/* BARIS 2: JUDUL EVENT */}
                  <h1 className="text-xl sm:text-3xl md:text-4xl font-black uppercase text-foreground tracking-tight leading-tight break-words">
                    {event.title}
                  </h1>

                  {/* BARIS 3: HOST / ORGANIZER ATAU HOST TEAM/PLAYER SPARING */}
                  {(() => {
                    const hostMeta = isSparing
                      ? hostTeam
                        ? {
                            href: `/t/${encodeURIComponent(hostTeam.slug || hostTeam.teamId || hostTeam.id)}`,
                            name: hostTeam.name,
                            isVerified: Boolean(hostTeam.isVerified),
                            label: "HOSTED BY:",
                            badgeTitle: "Verified Club KastaBola",
                          }
                        : hostPlayer
                          ? {
                              href: `/p/${encodeURIComponent(hostPlayer.nickname || hostPlayer.id)}`,
                              name:
                                hostPlayer.fullName ||
                                hostPlayer.nickname ||
                                "Host",
                              isVerified: Boolean(hostPlayer.isVerified),
                              label: "HOSTED BY:",
                              badgeTitle: "Verified Player KastaBola",
                            }
                          : event.organizer
                            ? {
                                href: `/o/${encodeURIComponent(event.organizer.slug)}`,
                                name: event.organizer.name,
                                isVerified: Boolean(
                                  event.organizer.isVerified ||
                                  event.organizer.verified,
                                ),
                                label: "HOST:",
                                badgeTitle: "Verified Organizer KastaBola",
                              }
                            : null
                      : event.organizer
                        ? {
                            href: `/o/${encodeURIComponent(event.organizer.slug)}`,
                            name: event.organizer.name,
                            isVerified: Boolean(
                              event.organizer.isVerified ||
                              event.organizer.verified,
                            ),
                            label: "HOST:",
                            badgeTitle: "Verified Organizer KastaBola",
                          }
                        : null;

                    if (!hostMeta) return null;

                    return (
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-xs pt-0.5">
                        <span className="text-brand-muted text-[10px] uppercase font-bold tracking-wider">
                          {hostMeta.label}
                        </span>
                        <Link
                          href={hostMeta.href}
                          className="text-foreground hover:text-brand-volt font-black inline-flex items-center gap-1 transition-colors max-w-full"
                        >
                          <span className="truncate">{hostMeta.name}</span>
                          {hostMeta.isVerified && (
                            <BadgeCheck
                              className="w-4 h-4 text-brand-volt shrink-0"
                              title={hostMeta.badgeTitle}
                            />
                          )}
                        </Link>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* SHARE BUTTON (FULL WIDTH DI MOBILE, COMPACT DI DESKTOP) */}
              <div className="flex items-center gap-2 w-full md:w-auto sm:pt-3.5 font-mono shrink-0">
                <button
                  type="button"
                  onClick={handleShareEvent}
                  className="w-full md:w-auto bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  {copiedLink ? (
                    <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <Share2 className="w-4 h-4 text-brand-volt" />
                  )}
                  <span>{copiedLink ? "TERSALIN" : "BAGIKAN EVENT"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5-TAB NAVIGATION BAR */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 mt-6">
          <div className="flex border-b border-border-main font-mono text-xs gap-4 sm:gap-6 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setActiveTab("INFO")}
              className={`pb-3 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === "INFO"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>INFORMASI</span>
            </button>

            <button
              onClick={() => setActiveTab("SCHEDULE")}
              className={`pb-3 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap relative cursor-pointer ${
                activeTab === "SCHEDULE"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>JADWAL & HASIL</span>

              {event.status === "LIVE" && (
                <span className="flex h-2 w-2 relative ml-0.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-volt opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-volt"></span>
                </span>
              )}
            </button>

            {showStandingsTab && (
              <button
                onClick={() => setActiveTab("STANDINGS")}
                className={`pb-3 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === "STANDINGS"
                    ? "text-brand-volt border-b-2 border-brand-volt"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                <span>KLASEMEN GRUP</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("STATS")}
              className={`pb-3 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === "STATS"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>STATISTIK</span>
            </button>

            {/* <button
              onClick={() => setActiveTab("BRACKET")}
              className={`pb-3 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === "BRACKET"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>FINAL DRAWING</span>
            </button> */}
            {showKnockoutTab && (
              <button
                type="button"
                onClick={() => setActiveTab("KNOCKOUT")}
                className={`pb-3 font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer  ${
                  activeTab === "KNOCKOUT"
                    ? "text-brand-volt border-b-2 border-brand-volt"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                BABAK GUGUR
                {knockoutData?.hasLiveKnockoutMatch && (
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-volt animate-ping" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: INFORMASI EVENT */}
        {activeTab === "INFO" && (
          <div className="max-w-6xl mx-auto px-4 sm:px-8 mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {/* BANNER JUARA TURNAMEN (MUNCUL OTOMATIS SAAT EVENT SELESAI) */}
              <EventChampionBanner
                eventId={event?.id}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />

              <div className="bg-card border border-border-main rounded-3xl p-6 space-y-5 shadow-xl">
                <h2 className="font-mono font-bold text-xs text-brand-volt uppercase tracking-wider flex items-center gap-2 border-b border-border-main pb-3">
                  DETAIL PERTANDINGAN
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                  <div className="space-y-1">
                    <span className="text-brand-muted text-[10px] uppercase flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-brand-volt" />{" "}
                      TANGGAL
                    </span>
                    <p className="font-bold text-foreground">
                      {new Date(event.eventDate).toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-brand-muted text-[10px] uppercase flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-brand-volt" /> WAKTU &
                      DURASI
                    </span>
                    <p className="font-bold text-foreground">
                      {new Date(event.eventDate).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      WIB ({event.durationMinutes} Menit)
                    </p>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <span className="text-brand-muted text-[10px] uppercase flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-gold" /> VENUE &
                      LAPANGAN
                    </span>
                    <p className="font-bold text-foreground">
                      {event.venueName}{" "}
                      {event.pitchName ? `(${event.pitchName})` : ""}
                    </p>
                    {event.address && (
                      <p className="text-[11px] text-brand-muted font-normal leading-relaxed pt-0.5">
                        {event.address}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* FASILITAS TERMASUK */}
              <div className="bg-card border border-border-main rounded-3xl p-6 space-y-4">
                <h3 className="font-mono font-bold text-xs text-brand-gold uppercase tracking-wider flex items-center gap-2">
                  FASILITAS TERMASUK
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
                  <FacilityBadge
                    active={event.includeReferee}
                    icon={ShieldAlert}
                    label="WASIT RESMI"
                    colorClass="text-brand-volt bg-brand-volt/10 border-brand-volt/20"
                  />
                  <FacilityBadge
                    active={event.includePhotographer}
                    icon={Camera}
                    label="FOTOGRAFER"
                    colorClass="text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20"
                  />
                  <FacilityBadge
                    active={event.includeWater}
                    icon={Droplets}
                    label="AIR MINUM"
                    colorClass="text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20"
                  />
                  <FacilityBadge
                    active={event.includeBibs}
                    icon={Shirt}
                    label="ROMPI TIM"
                    colorClass="text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20"
                  />
                  <FacilityBadge
                    active={event.includeFirstAid}
                    icon={HeartPulse}
                    label="P3K / MEDIS"
                    colorClass="text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20"
                  />
                  <FacilityBadge
                    active={event.includeLaundry}
                    icon={Shirt}
                    label="LAUNDRY JERSEY"
                    colorClass="text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20"
                  />
                </div>

                {/* FASILITAS TAMBAHAN OPSIONAL */}
                {event.additionalFacilities &&
                  event.additionalFacilities.length > 0 && (
                    <div className="pt-2 border-t border-border-main flex flex-wrap gap-1.5 font-mono">
                      {event.additionalFacilities.map(
                        (item: string, idx: number) => (
                          <span
                            key={idx}
                            className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-subcard border border-border-main text-foreground"
                          >
                            + {item}
                          </span>
                        ),
                      )}
                    </div>
                  )}
              </div>

              <div className="bg-card border border-border-main rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-main pb-3 font-mono">
                  <div>
                    <h3 className="font-bold text-xs text-foreground uppercase tracking-wider flex items-center gap-2">
                      <Users className="w-4 h-4 text-brand-volt" />
                      {isTeamEvent ? "TIM TERDAFTAR" : "PESERTA SLOT"}
                    </h3>
                    <p className="text-[10px] text-brand-muted mt-0.5">
                      Kuota Terisi: {event.filledSlots} / {event.maxSlots}{" "}
                      {isTeamEvent ? "Tim" : "Slot"}
                    </p>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-3 py-1 rounded-full border ${
                      isFull
                        ? "bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/20"
                        : "bg-brand-volt/10 text-brand-volt border-brand-volt/20"
                    }`}
                  >
                    {isFull
                      ? "KUOTA PENUH"
                      : `SISA ${remainingSlots} ${isTeamEvent ? "TIM" : "SLOT"}`}
                  </span>
                </div>

                <div className="space-y-1.5 font-mono">
                  <div className="w-full bg-subcard h-3 rounded-full overflow-hidden border border-border-main p-0.5">
                    <div
                      className="bg-brand-volt h-full rounded-full transition-all duration-500 shadow-sm shadow-brand-volt/50"
                      style={{ width: `${quotaPercent}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 font-mono text-xs">
                  {event?.showParticipants
                    ? event.registeredTeams?.map((team) => (
                        <Link
                          key={team.id}
                          href={`/t/${team.slug || team.teamId || team.id}`}
                          className="group bg-subcard border border-border-main hover:border-brand-volt/50 hover:bg-card/80 rounded-2xl p-3.5 flex items-center gap-3 transition-all active:scale-[0.99] cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-full bg-card border border-brand-volt/30 group-hover:border-brand-volt flex items-center justify-center font-bold text-[10px] text-brand-volt overflow-hidden shrink-0 transition-colors">
                            {team.logoUrl ? (
                              <img
                                src={team.logoUrl}
                                alt={team.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              team.name.slice(0, 2).toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-foreground group-hover:text-brand-volt uppercase truncate transition-colors">
                              {team.name}
                            </p>
                            <p className="text-[9px] text-green-600 dark:text-green-400 font-semibold">
                              TERKONFIRMASI
                            </p>
                          </div>

                          <ChevronRight className="w-4 h-4 text-brand-muted/60 group-hover:text-brand-volt group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      ))
                    : Array.from({
                        length: Math.max(0, event.filledSlots),
                      }).map((_, i) => (
                        <div
                          key={`booked-${i}`}
                          className="bg-subcard border border-border-main rounded-2xl p-3.5 flex items-center gap-3 select-none"
                        >
                          <div className="w-8 h-8 rounded-full bg-card border border-brand-gold/30 flex items-center justify-center font-bold text-[10px] text-brand-gold shrink-0">
                            <Lock className="w-3.5 h-3.5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-foreground uppercase truncate">
                              BOOKED
                            </p>
                            <p className="text-[9px] text-brand-gold font-semibold uppercase">
                              SLOT {i + 1} TERISI
                            </p>
                          </div>

                          <span className="text-[9px] font-bold bg-brand-gold/10 text-brand-gold border border-brand-gold/25 px-2.5 py-0.5 rounded-full shrink-0">
                            BOOKED
                          </span>
                        </div>
                      ))}

                  {Array.from({ length: Math.max(0, remainingSlots) }).map(
                    (_, i) => (
                      <div
                        key={`empty-${i}`}
                        className="bg-subcard/40 border border-dashed border-border-main rounded-2xl p-3.5 flex items-center gap-3 text-brand-muted"
                      >
                        <div className="w-8 h-8 rounded-xl bg-card border border-border-main flex items-center justify-center font-bold text-[11px] shrink-0">
                          ?
                        </div>
                        <p className="text-[11px] font-medium italic">
                          Slot Kosong Tersedia
                        </p>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* KETENTUAN PERTANDINGAN */}
              <div className="bg-card border border-border-main rounded-3xl p-6 space-y-3 font-mono text-xs text-foreground/90">
                <h3 className="font-bold text-brand-gold uppercase tracking-wider flex items-center gap-2">
                  <Info className="w-4 h-4" /> KETENTUAN PERTANDINGAN
                </h3>
                <ul className="space-y-2 list-disc list-inside text-brand-muted text-[11px] leading-relaxed">
                  {(event.matchRules && event.matchRules.length > 0
                    ? event.matchRules
                    : [
                        "Hadir di lokasi minimal 15 menit sebelum waktu kick-off.",
                        "Wajib menjaga ketersediaan jersey tim / rompi yang disiapkan host.",
                        "Menjaga kesopanan, menghormati lawan bertanding & keputusan wasit.",
                        "Pembatalan pendaftaran H-1 tidak dapat di-refund.",
                      ]
                  ).map((rule: string, idx: number) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* STICKY REGISTRATION CARD (FASE 1 INTEGRATED) */}
            <div className="space-y-4">
              {event?.status === "COMPLETED" ? (
                <div className="bg-card border border-border-main rounded-3xl p-6 space-y-5 sticky top-6 shadow-2xl font-mono">
                  <div className="border-b border-border-main pb-4 space-y-1">
                    <span className="text-brand-muted text-[10px] uppercase font-bold tracking-wider">
                      STATUS ACARA
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-brand-volt tracking-tight">
                      {event?.status === "COMPLETED" ? "SELESAI" : ""}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-card border border-border-main rounded-3xl p-6 space-y-5 sticky top-6 shadow-2xl font-mono">
                  <div className="border-b border-border-main pb-4 space-y-1">
                    <span className="text-brand-muted text-[10px] uppercase font-bold tracking-wider">
                      BIAYA REGISTRASI
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-brand-volt tracking-tight">
                      {priceDisplay <= 0
                        ? "GRATIS"
                        : `Rp ${priceDisplay?.toLocaleString("id-ID")}`}
                      {priceDisplay > 0 && (
                        <span className="text-xs text-brand-muted font-normal ml-1">
                          {isTeamEvent ? "/ Tim" : "/ Slot"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {/* PRIMARY CTA: IN-APP REGISTRATION STATUS / APPLY MODAL */}
                    {myRegistration?.status === "CONFIRMED" ? (
                      <div className="w-full bg-green-500/15 border border-green-500/30 text-green-600 dark:text-green-400 font-black py-3.5 px-4 rounded-2xl uppercase text-xs flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {myRegistration.team
                            ? `TIM TERDAFTAR (${myRegistration.team.shortCode})`
                            : "SLOT KAMU TERKONFIRMASI"}
                        </span>
                      </div>
                    ) : myRegistration?.status === "PENDING" ? (
                      <div className="w-full bg-brand-gold/15 border border-brand-gold/35 text-brand-gold font-black py-3.5 px-4 rounded-2xl uppercase text-xs flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4 shrink-0 animate-pulse" />
                        <span>MENUNGGU VERIFIKASI EO</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isRegistrationClosed || isFull}
                        onClick={handleOpenApplyModal}
                        className={`w-full font-black py-3.5 rounded-2xl uppercase text-xs transition-all flex items-center justify-center gap-2 shadow-lg ${
                          isFull || isRegistrationClosed
                            ? "bg-subcard text-brand-muted border border-border-main cursor-not-allowed"
                            : "bg-btn-volt-bg text-btn-volt-text hover:opacity-90 shadow-brand-volt/10 cursor-pointer"
                        }`}
                      >
                        <span>
                          {isEventEnded
                            ? "PENDAFTARAN DITUTUP"
                            : isNotOpenOrLocked
                              ? "PENDAFTARAN BELUM DIBUKA"
                              : isFull
                                ? "SLOT SUDAH FULL"
                                : isTeamEvent
                                  ? "DAFTAR TIM SEKARANG"
                                  : "BOOKING SLOT SEKARANG"}
                        </span>
                      </button>
                    )}

                    {/* SECONDARY CTA: CHAT OWNER EO VIA WA */}
                    <button
                      type="button"
                      onClick={handleContactOwnerWA}
                      className="w-full bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/40 text-foreground font-bold py-3 rounded-2xl uppercase text-[11px] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 text-brand-volt" />
                      <span>
                        {myRegistration?.status === "PENDING"
                          ? "KONFIRMASI BUKTI BAYAR (WA)"
                          : "TANYA ADMIN EO (WA)"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: JADWAL & HASIL MATCH (IMPROVED STAGE FLOW) */}
        {activeTab === "SCHEDULE" && (
          <PublicEventScheduleTab
            eventId={event?.id}
            eventType={event?.eventType}
          />
        )}

        {/* TAB 3: KLASEMEN GRUP */}
        {showStandingsTab && activeTab === "STANDINGS" && (
          <PublicEventStandingsTab eventId={event?.id} event={event} />
        )}

        {/* TAB 4: TOP STATS LEADERBOARD */}
        {activeTab === "STATS" && (
          <PublicEventStatisticsTab eventId={event?.id} />
        )}

        {showKnockoutTab && activeTab === "KNOCKOUT" && (
          <PublicEventKnockoutTab eventId={event?.id} />
        )}

        {/* MOBILE STICKY BOTTOM ACTION BAR */}
        {!scheduleData?.isPublished && event.status !== "COMPLETED" && (
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 border-t border-border-main p-4 backdrop-blur-md z-50 font-mono">
            <div className="flex items-center justify-between gap-2.5 max-w-md mx-auto">
              <div className="min-w-0">
                <span className="text-[9px] text-brand-muted uppercase font-bold block">
                  BIAYA {isTeamEvent ? "PER TIM" : "PER SLOT"}
                </span>
                <span className="text-base font-black text-brand-volt truncate block">
                  {priceDisplay <= 0
                    ? "GRATIS"
                    : `Rp ${priceDisplay?.toLocaleString("id-ID")}`}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleContactOwnerWA}
                  aria-label="Chat Admin EO via WhatsApp"
                  className="bg-subcard border border-border-main text-foreground p-2.5 rounded-xl hover:border-brand-volt/40 transition-all cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-brand-volt" />
                </button>

                {myRegistration?.status === "CONFIRMED" ? (
                  <span className="bg-green-500/15 border border-green-500/30 text-green-600 dark:text-green-400 font-black px-4 py-2.5 rounded-xl uppercase text-[11px] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>TERDAFTAR</span>
                  </span>
                ) : myRegistration?.status === "PENDING" ? (
                  <span className="bg-brand-gold/15 border border-brand-gold/35 text-brand-gold font-black px-4 py-2.5 rounded-xl uppercase text-[11px] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span>VERIFIKASI</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isFull || isRegistrationClosed}
                    onClick={handleOpenApplyModal}
                    className={`font-black px-4 py-2.5 rounded-xl uppercase text-xs transition-all flex items-center gap-1.5 shadow-lg ${
                      isFull || isRegistrationClosed
                        ? "bg-subcard text-brand-muted border border-border-main cursor-not-allowed"
                        : "bg-btn-volt-bg text-btn-volt-text hover:opacity-90 shadow-brand-volt/10 cursor-pointer"
                    }`}
                  >
                    {isTeamEvent ? (
                      <Shield className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
                    )}
                    <span>
                      {isEventEnded
                        ? "DITUTUP"
                        : isNotOpenOrLocked
                          ? "BELUM DIBUKA"
                          : isFull
                            ? "FULL"
                            : isTeamEvent
                              ? "DAFTAR TIM"
                              : "BOOKING SLOT"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL PENDAFTARAN EVENT */}
      <ApplyEventModal
        event={modalEventPayload}
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
      />
    </>
  );
}

// Helper Badge Fasilitas
function FacilityBadge({
  active,
  icon: Icon,
  label,
  colorClass,
}: {
  active: boolean;
  icon: React.ElementType;
  label: string;
  colorClass: string;
}) {
  return (
    <div
      className={`p-3 rounded-2xl border flex flex-col items-center justify-center text-center transition-all ${
        active
          ? `${colorClass} bg-subcard`
          : "bg-subcard/40 border-border-main text-brand-muted line-through"
      }`}
    >
      <Icon className="w-4 h-4 mb-1.5" />
      <span className="text-[9px] font-bold tracking-wider">{label}</span>
    </div>
  );
}
