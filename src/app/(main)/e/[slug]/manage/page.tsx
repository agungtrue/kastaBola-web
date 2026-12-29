"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  useParams,
  useRouter,
  useSearchParams,
  usePathname,
} from "next/navigation";
import {
  ShieldCheck,
  Check,
  X,
  MapPin,
  ExternalLink,
  MessageCircle,
  Trash2,
  Plus,
  Search,
  LockOpen,
  RefreshCw,
  AlertTriangle,
  Loader2,
  Users,
  Lock,
  Clock,
  UserPlus,
  XCircle,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { EventRegistrationItem } from "@/features/events/api/manageEventApi";
import {
  useManageEventDetail,
  useEventSchedule,
  useManageEventMutations,
  useScheduleMutations,
} from "@/features/events/hooks/useManageEvent";
import CustomTeamRosterModal from "@/features/events/components/CustomTeamRosterModal";
import { EoSearchTeamItem } from "@/features/events/api/manageEventApi";
import { useSearchTeamsForEo } from "@/features/events/hooks/useManageEvent";
import ScheduleGeneratorModal from "@/features/events/components/ScheduleGeneratorModal";
import MatchScoreModal, {
  ManageMatchModalItem,
} from "@/features/events/components/MatchScoreModal";
import ManageEventDrawingTab from "@/features/events/components/ManageEventDrawingTab";
import ManageEventFinancialTab from "@/features/events/components/ManageEventFinancialTab";
import { useMyActiveSubscription } from "@/features/subscriptions/hooks/useSubscriptions";
import PublicEventStandingsTab from "@/features/events/components/PublicEventStandingsTab";
import EOEventInfoSettingsTab from "@/features/events/components/EOEventInfoSettingsTab";
import ManageOpenMatchTab from "@/features/events/components/ManageOpenMatchTab";
import ScoreOnlyModal, {
  BasicScoreMatchItem,
} from "@/features/sparing/components/ScoreOnlyModal";
import { useUnlockEventPremiumMutation } from "@/features/sparing/hooks/useSparing";
import { PageBreadcrumb } from "@/components/common/PageBreadcrumb";
import { SmartInput } from "@/components/common/SmartInput";
import { getWhatsAppUrl } from "@/utils/normalizeIndoPhone";

interface PendingRegistration {
  id: string;
  bookingCode: string;
  teamName: string;
  captainName: string;
  contactPhone: string;
  registeredAt: string;
  logoUrl: string;
  avatarUrl: string;
  notes?: string;
}

interface ConfirmedTeam {
  id: string;
  teamId?: string | null;
  teamName: string;
  publicSlug: string;
  logoUrl?: string;
  avatarUrl?: string;
  captainName: string;
  nickname?: string;
  contactPhone: string;
  confirmedAt: string;
  paidAmount: number;
  isCustom: boolean;
}

export default function EOManageEventPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const slug = params.slug as string;

  type ManageTabKey =
    | "PENDING"
    | "CONFIRMED"
    | "SQUADS"
    | "MANUAL_ADD"
    | "DRAWING"
    | "STANDINGS"
    | "FINANCIAL"
    | "INFO_SETTINGS";

  const VALID_TABS: ManageTabKey[] = [
    "PENDING",
    "CONFIRMED",
    "SQUADS",
    "MANUAL_ADD",
    "DRAWING",
    "STANDINGS",
    "FINANCIAL",
    "INFO_SETTINGS",
  ];

  const tabFromUrl = searchParams.get("tab")?.toUpperCase() as
    | ManageTabKey
    | undefined;
  const initialTab: ManageTabKey =
    tabFromUrl && VALID_TABS.includes(tabFromUrl) ? tabFromUrl : "PENDING";

  const [activeTab, setActiveTab] = useState<ManageTabKey>(initialTab);

  // State Modal Pending Approval / Reject
  const [selectedItem, setSelectedItem] = useState<PendingRegistration | null>(
    null,
  );
  const [modalAction, setModalAction] = useState<"APPROVE" | "REJECT" | null>(
    null,
  );

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // State untuk Modal Roster Tim Custom
  const [rosterModalTeam, setRosterModalTeam] = useState<{
    teamId: string;
    teamName: string;
    isCustom?: boolean;
  } | null>(null);

  // State Generator & Pre-Confirm Modals (Step 3 & 4)
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isPublishConfirmModalOpen, setIsPublishConfirmModalOpen] =
    useState(false);
  const [isReDrawConfirmModalOpen, setIsReDrawConfirmModalOpen] =
    useState(false);

  // State Manual Form
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  //   const [selectedTeam, setSelectedTeam] = useState<RegisteredTeamSearch | null>(
  //     null,
  //   );
  const [selectedTeam, setSelectedTeam] = useState<EoSearchTeamItem | null>(
    null,
  );
  const [customTeamName, setCustomTeamName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  // State modal konfirmasi hapus tim
  const [teamToRemove, setTeamToRemove] = useState<{
    id: string;
    teamName: string;
    isCustom?: boolean;
  } | null>(null);

  // Sinkronisasi jika user menekan tombol Back/Forward browser
  useEffect(() => {
    const currentParam = searchParams.get("tab")?.toUpperCase() as
      | ManageTabKey
      | undefined;
    if (
      currentParam &&
      VALID_TABS.includes(currentParam) &&
      currentParam !== activeTab
    ) {
      setActiveTab(currentParam);
    }
  }, [searchParams]);

  const handleTabChange = (nextTab: ManageTabKey) => {
    setActiveTab(nextTab);
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set("tab", nextTab);
    router.replace(`?${nextParams.toString()}`, { scroll: false });
  };

  // Eksekusi hapus setelah dikonfirmasi di modal
  const handleConfirmRemoveTeam = () => {
    if (!teamToRemove) return;

    removeConfirmedMutation.mutate(teamToRemove.id, {
      onSuccess: () => {
        setTeamToRemove(null);
      },
    });
  };

  // Debounce pencarian tim di tab MANUAL_ADD
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Queries & Mutations
  const { data: remoteEvent, isLoading: isEventLoading } =
    useManageEventDetail(slug);
  //   const { data: remoteSchedule } = useEventSchedule(remoteEvent?.event?.id);
  // console.log({ remoteEvent });

  const {
    approveMutation,
    rejectMutation,
    manualAddMutation,
    removeConfirmedMutation,
    toggleLockMutation,
    cancelEventMutation,
  } = useManageEventMutations(slug, remoteEvent?.event?.id);

  const { data: scheduleData, isLoading: isScheduleLoading } = useEventSchedule(
    remoteEvent?.event?.id,
  );

  const scheduleMatches = scheduleData?.matches ?? [];
  const scheduleTimeSummary = scheduleData?.timeSummary ?? null;

  const { generateScheduleMutation, publishScheduleMutation } =
    useScheduleMutations(slug, remoteEvent?.event?.id);

  // Di dalam komponen ManagePage:
  const [selectedMatchForScore, setSelectedMatchForScore] =
    useState<ManageMatchModalItem | null>(null);

  // Gabungkan Event Remote dengan Default Financial/Ops fields jika belum disediakan BE
  const event = useMemo(() => {
    // console.log({ useMemo: remoteEvent });
    if (!remoteEvent) return {};
    return {
      ...remoteEvent.event,
    };
  }, [remoteEvent]);

  const isEventLiveOrStarted = useMemo(() => {
    if (event?.status === "LIVE" || event?.scheduleStatus === "LIVE") {
      return true;
    }
    return scheduleMatches.some(
      (m) => m.status === "LIVE" || m.status === "FINISHED",
    );
  }, [event?.status, event?.scheduleStatus, scheduleMatches]);

  // Jika event menjadi LIVE saat user masih di tab MANUAL_ADD, otomatis pindah ke DRAWING
  useEffect(() => {
    if (isEventLiveOrStarted && activeTab === "MANUAL_ADD") {
      handleTabChange("DRAWING");
    }
  }, [isEventLiveOrStarted, activeTab]);

  const { hasActivePass } = useMyActiveSubscription(event.organizerId);
  // console.log({ event, remoteEvent, hasActivePass, isEventLiveOrStarted });

  const [basicScoreMatch, setBasicScoreMatch] =
    useState<BasicScoreMatchItem | null>(null);
  const unlockPremiumMutation = useUnlockEventPremiumMutation(slug);
  const isSparingEvent = event?.eventType === "SPARING";
  const isOpenListEvent = event?.eventType === "OPEN_MATCH";
  const primarySparingMatch = isSparingEvent
    ? (scheduleMatches[0] ?? null)
    : null;

  const isSparingFinished =
    event?.status === "COMPLETED" || primarySparingMatch?.status === "FINISHED";

  // Mapping daftar Pending & Confirmed dari API
  const pendingList: PendingRegistration[] = useMemo(() => {
    if (!event?.registrations) return [];

    return event.registrations
      .filter((r) => r.status === "PENDING")
      .map((r: EventRegistrationItem) => {
        const activeCaptain = r.team?.teamPlayers?.find(
          (tp) => tp.isActive && tp.role === "CAPTAIN",
        );

        const resolvedCaptainName =
          activeCaptain?.player?.fullName ||
          activeCaptain?.player?.nickname ||
          r.team?.captainName ||
          r.registeredBy?.fullName ||
          "-";

        const resolvedContactPhone =
          activeCaptain?.player?.customer?.phoneNumber ||
          r.team?.captainPhone ||
          r.registeredBy?.phoneNumber ||
          undefined;

        const resolvedAvatarUrl = r.registeredBy?.avatarUrl || undefined;

        return {
          id: r.id,
          bookingCode: r.bookingCode,
          teamName: r.team?.name,
          logoUrl: r.team?.logoUrl ?? undefined,
          captainName: resolvedCaptainName,
          contactPhone: resolvedContactPhone,
          avatarUrl: resolvedAvatarUrl,
          registeredAt: r.createdAt,
          notes: r.notes ?? undefined,
        };
      });
  }, [event]);

  const confirmedList: ConfirmedTeam[] = useMemo(() => {
    if (!event?.registrations) return [];

    return event.registrations
      .filter((r) => r.status === "CONFIRMED")
      .map((r: EventRegistrationItem) => {
        const activeCaptain = r.team?.teamPlayers?.find(
          (tp) => tp.isActive && tp.role === "CAPTAIN",
        );

        const resolvedCaptainName =
          activeCaptain?.player?.fullName ||
          activeCaptain?.player?.nickname ||
          r.team?.captainName ||
          r.registeredBy?.fullName ||
          "-";

        const resolvedContactPhone =
          activeCaptain?.player?.customer?.phone ||
          activeCaptain?.player?.customer?.phoneNumber ||
          r.team?.captainPhone ||
          r.registeredBy?.phone ||
          undefined;

        const resolvedAvatarUrl = r.registeredBy?.avatarUrl || undefined;
        const resolvedNickname = r.registeredBy?.nickname || undefined;

        return {
          id: r.id,
          teamId: r.teamId,
          teamName: r.team?.name,
          publicSlug: r.team?.publicSlug,
          logoUrl: r.team?.logoUrl ?? undefined,
          captainName: resolvedCaptainName,
          nickname: resolvedNickname,
          contactPhone: resolvedContactPhone,
          avatarUrl: resolvedAvatarUrl,
          confirmedAt: r.updatedAt,
          paidAmount: r.paidAmount ?? event.pricePerTeam,
          isCustom: r.team?.teamType === "CUSTOM_TEMP",
        };
      });
  }, [event]);

  const invitedList = useMemo(() => {
    if (!event?.registrations) return [];
    return event.registrations
      .filter((r) => r.status === "INVITED_TEAM")
      .map((r: EventRegistrationItem) => ({
        id: r.id,
        teamId: r.teamId,
        teamName: r.team?.name ?? "Tim",
        logoUrl: r.team?.logoUrl ?? undefined,
        captainName: r.registeredBy?.fullName ?? "Kapten Tim",
        contactPhone: r.registeredBy?.phone ?? "-",
        invitedAt: r.createdAt,
        notes: r.notes ?? undefined,
      }));
  }, [event]);

  // console.log({
  //   event,
  //   primarySparingMatch,
  //   scheduleMatches,
  //   scheduleData,
  //   isSparingEvent,
  //   isSparingFinished,
  //   invitedList,
  //   pendingList,
  //   confirmedList,
  // });

  // Handler: Lock / Unlock Registration
  const handleToggleLockRegistration = () => {
    const nextState = !event.isRegistrationLocked;

    if (remoteEvent?.event?.id) {
      toggleLockMutation.mutate(nextState);
      return;
    }

    toast.info(
      nextState
        ? "Pendaftaran Dikunci (Locked)."
        : "Pendaftaran Dibuka Kembali.",
    );
  };

  // Buka modal generator (jika belum ada draft sama sekali, otomatis generate draft awal ke DB)
  const handleOpenGeneratorModal = () => {
    if (confirmedList.length < 2) {
      toast.error("MINIMAL 2 TIM TERKONFIRMASI!", {
        description: "Tambahkan tim terlebih dahulu sebelum membuat jadwal.",
      });
      return;
    }

    setIsGenerateModalOpen(true);

    if (scheduleMatches.length === 0 && remoteEvent?.event?.id) {
      generateScheduleMutation.mutate({
        format: "ROUND_ROBIN",
        startTime: "19:00",
        matchDurationMinutes: 20,
        breakMinutes: 5,
        pitchCount: 1,
        shuffle: true,
      });
    }
  };

  // Handler: Execute Final Publish (Step 4)
  const handleExecutePublish = () => {
    if (!remoteEvent?.event?.id) return;

    publishScheduleMutation.mutate(undefined, {
      onSuccess: () => {
        setIsPublishConfirmModalOpen(false);
        setIsGenerateModalOpen(false);
      },
    });
  };

  // Handler: Confirm Re-Draw when already published
  const handleExecuteReDraw = () => {
    setIsReDrawConfirmModalOpen(false);
    setIsGenerateModalOpen(true);

    if (remoteEvent?.event?.id) {
      generateScheduleMutation.mutate({
        format: "ROUND_ROBIN",
        startTime: "19:00",
        matchDurationMinutes: 20,
        breakMinutes: 5,
        pitchCount: 1,
        shuffle: true,
      });
    }
  };

  const handleSelectRegisteredTeam = (team: EoSearchTeamItem) => {
    if (team.isAlreadyRegistered) return;
    setSelectedTeam(team);
    setSearchQuery(team.name);
    setCaptainName(team.captainName || "");
    setContactPhone(team.captainPhone || "");
  };

  const resetManualForm = () => {
    setSelectedTeam(null);
    setSearchQuery("");
    setCustomTeamName("");
    setCaptainName("");
    setContactPhone("");
    setIsCustomMode(false);
  };

  const handleManualAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (event.filledSlots >= event.maxSlots) {
      toast.error("KUOTA EVENT FULL!");
      return;
    }

    const finalTeamName = isCustomMode
      ? customTeamName.trim().toUpperCase()
      : selectedTeam?.name.toUpperCase();

    if (!finalTeamName) {
      toast.error("NAMA TIM WAJIB DIISI!");
      return;
    }

    if (remoteEvent?.event?.id) {
      const wasCustom = isCustomMode;
      manualAddMutation.mutate(
        {
          teamId: isCustomMode ? null : selectedTeam?.id || null,
          customTeamName: isCustomMode ? finalTeamName : undefined,
          captainName: captainName || "Kapten",
          contactPhone: contactPhone || "-",
        },
        {
          onSuccess: () => {
            resetManualForm();
            if (wasCustom) {
              setActiveTab("CONFIRMED");
            } else {
              toast.info(
                "Undangan terkirim ke Kapten Tim. Slot terkunci setelah kapten menyetujui.",
              );
              // setActiveTab("PENDING");
            }
          },
        },
      );
      return;
    }

    resetManualForm();

    toast.success("TIM BERHASIL DITAMBAHKAN!");
    setActiveTab("CONFIRMED");
  };

  const openActionModal = (
    item: PendingRegistration,
    action: "APPROVE" | "REJECT",
  ) => {
    // console.log({ item });
    setSelectedItem(item);
    setModalAction(action);
  };

  const closeModal = () => {
    setSelectedItem(null);
    setModalAction(null);
  };

  const executeApprove = () => {
    if (!selectedItem) return;
    if (event.filledSlots >= event.maxSlots) {
      toast.error("KUOTA FULL!");
      closeModal();
      return;
    }

    // console.log({ remoteEvent, selectedItem });

    if (remoteEvent?.event?.id) {
      approveMutation.mutate(selectedItem.id, {
        onSuccess: () => closeModal(),
      });
      return;
    }

    toast.success("TIM BERHASIL DI-APPROVE!");
    closeModal();
  };

  const executeReject = () => {
    if (!selectedItem) return;

    if (remoteEvent?.event?.id) {
      rejectMutation.mutate(selectedItem.id, {
        onSuccess: () => closeModal(),
      });
      return;
    }

    toast.info("PENDAFTARAN DITOLAK");
    closeModal();
  };

  const handleOpenFieldController = () => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.set("tab", "DRAWING");

    // Opsional: simpan matchId di query agar tab DRAWING langsung membuka controller match tersebut
    if (primarySparingMatch?.id) {
      params.set("matchId", primarySparingMatch.id);
    }

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleCancelEvent = () => {
    if (
      !window.confirm(
        "Yakin ingin membatalkan event ini? Tindakan ini tidak dapat dibatalkan.",
      )
    ) {
      return;
    }
    cancelEventMutation.mutate();
  };

  // Query pencarian tim KB + tim custom milik EO
  const { data: searchedEoTeams = [], isFetching: isSearchingTeams } =
    useSearchTeamsForEo(
      debouncedQuery,
      remoteEvent?.event?.id,
      !isCustomMode && !selectedTeam && debouncedQuery.trim().length >= 2,
    );

  const totalGrossRevenue = event.filledSlots * event.pricePerTeam;
  const totalOpex =
    event.pitchCost +
    event.refereeFee +
    event.photographerFee +
    event.otherCosts;
  const netProfit = totalGrossRevenue - totalOpex;

  const DEFAULT_BANNER_URL =
    "https://kastabola-assets.sgp1.cdn.digitaloceanspaces.com/banners/players/530f99d5-2d90-4fbb-8d64-2ef96b070369.webp";

  if (!remoteEvent && isEventLoading) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono transition-colors">
        <div className="w-10 h-10 border-4 border-brand-volt border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase text-brand-volt">
          MEMUAT EO CONTROL ROOM...
        </p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <PageBreadcrumb
        maxWidthClass="max-w-6xl"
        fallbackHref="/dashboard"
        items={[]}
      />
      <div className="bg-background min-h-screen text-foreground font-sans select-none pb-20 transition-colors">
        {/* HEADER BAR */}
        <div className="bg-card border-b border-border-main overflow-hidden">
          <div className="relative w-full max-w-6xl mx-auto sm:pt-2 sm:px-2">
            <div className="relative w-full aspect-3/1 min-h-32.5 max-h-75 sm:rounded-2xl overflow-hidden border-b sm:border border-border-main bg-subcard shadow-lg">
              <img
                src={event?.bannerUrl || DEFAULT_BANNER_URL}
                alt={
                  event?.bannerUrl ? event.title : "KastaBola default banner"
                }
                className="w-full h-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/90 via-card/30 to-transparent" />
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />
            </div>
          </div>

          {/* 2. CONTROL BAR & EVENT TITLE INFO */}
          <div className="pt-5 pb-6 px-4 sm:px-8">
            <div className="max-w-5xl mx-auto space-y-4">
              <div className="w-full font-mono">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
                  {(event.status === "DRAFT" ||
                    event.status === "PUBLISHED") && (
                    <>
                      <button
                        type="button"
                        onClick={handleToggleLockRegistration}
                        disabled={
                          toggleLockMutation.isPending ||
                          cancelEventMutation.isPending
                        }
                        className={`w-full sm:w-auto justify-center text-[11px] sm:text-xs px-3 py-2 sm:py-1.5 rounded-xl border font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                          event.isRegistrationLocked
                            ? "bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/20"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        }`}
                      >
                        {toggleLockMutation.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        ) : event.isRegistrationLocked ? (
                          <>
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">REGIS DIKUNCI</span>
                          </>
                        ) : (
                          <>
                            <LockOpen className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">REGISTRASI BUKA</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCancelModalOpen(true)}
                        disabled={
                          cancelEventMutation.isPending ||
                          toggleLockMutation.isPending
                        }
                        className="w-full sm:w-auto justify-center text-[11px] sm:text-xs px-3 py-2 sm:py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-500 dark:text-red-400 font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">BATALKAN EVENT</span>
                      </button>
                    </>
                  )}

                  <Link
                    href={`/e/${event.slug}`}
                    target="_blank"
                    className="col-span-2 sm:col-span-1 w-full sm:w-auto justify-center text-[11px] sm:text-xs text-brand-muted hover:text-brand-volt flex items-center gap-1.5 transition-colors bg-subcard px-3 py-2 sm:py-1.5 rounded-xl border border-border-main hover:border-brand-volt/40 font-bold"
                  >
                    <span>LIHAT PUBLIK</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </div>
              </div>

              <div className="space-y-1.5 font-mono">
                <h1 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-foreground leading-tight">
                  {event.title}
                </h1>
                <p className="text-xs text-brand-muted flex items-center gap-1.5 flex-wrap">
                  <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                  <span className="text-foreground/90 font-semibold">
                    {event.venueName}
                  </span>
                  {event.pitchName && (
                    <span className="text-brand-muted">
                      ({event.pitchName})
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK STATS */}
        <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div className="bg-card border border-border-main p-4 rounded-2xl space-y-1">
              <span className="text-[10px] text-brand-muted uppercase font-bold">
                KUOTA TERISI
              </span>
              <div className="text-lg font-black text-foreground">
                {event.filledSlots} / {event.maxSlots}{" "}
                <span className="text-xs font-normal text-brand-muted">
                  Tim
                </span>
              </div>
            </div>

            <div className="bg-card border border-border-main p-4 rounded-2xl space-y-1">
              <span className="text-[10px] text-brand-muted uppercase font-bold">
                ANTREAN PENDING
              </span>
              <div className="text-lg font-black text-brand-gold">
                {pendingList.length}{" "}
                <span className="text-xs font-normal text-brand-muted">
                  Pendaftar
                </span>
              </div>
            </div>

            <div className="bg-card border border-border-main p-4 rounded-2xl space-y-1">
              <span className="text-[10px] text-brand-muted uppercase font-bold">
                STATUS JADWAL
              </span>
              <div className="text-xs font-black uppercase mt-1">
                {event.scheduleStatus === "PUBLISHED" ? (
                  <span className="text-brand-volt bg-brand-volt/10 border border-brand-volt/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    PUBLISHED
                  </span>
                ) : event.scheduleStatus === "DRAFT" ? (
                  <span className="text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border border-yellow-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    DRAFT
                  </span>
                ) : (
                  <span className="text-brand-muted bg-subcard px-2 py-0.5 rounded-full border border-border-main">
                    BELUM ADA
                  </span>
                )}
              </div>
            </div>

            <div className="bg-card border border-border-main p-4 rounded-2xl space-y-1">
              <span className="text-[10px] text-brand-muted uppercase font-bold">
                STATUS ACARA
              </span>
              <div className="text-xs font-black uppercase mt-1">
                {event.status === "COMPLETED" ? (
                  <span className="text-brand-volt bg-brand-volt/10 border border-brand-volt/30 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    COMPLETED
                  </span>
                ) : event.status === "LIVE" ||
                  event.scheduleStatus === "LIVE" ? (
                  <span className="text-red-500 dark:text-red-400 bg-red-500/10 border border-red-500/30 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    LIVE
                  </span>
                ) : event.status === "PUBLISHED" ? (
                  <span className="text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border border-yellow-500/30 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    PUBLISHED
                  </span>
                ) : (
                  <span className="text-brand-muted bg-subcard px-2.5 py-0.5 rounded-full border border-border-main">
                    {event.status || "-"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {isSparingEvent && !isSparingFinished && (
          <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-6">
            <div className="bg-card border border-brand-volt/30 rounded-3xl p-5 sm:p-6 shadow-xl font-mono space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-3">
                <div>
                  <h2 className="text-sm sm:text-base font-black uppercase text-foreground mt-0.5">
                    {primarySparingMatch
                      ? `${primarySparingMatch.homeTeam} (${primarySparingMatch.homeScore ?? 0}) VS (${primarySparingMatch.awayScore ?? 0}) ${primarySparingMatch.awayTeam}`
                      : "MENUNGGU LAWAN TERKONFIRMASI"}
                  </h2>
                </div>

                <span
                  className={`text-[10px] font-black px-3 py-1 rounded-full ${
                    event.isPremiumUnlocked
                      ? "bg-brand-volt/15 text-brand-volt border border-brand-volt/30"
                      : "bg-subcard text-brand-muted border border-border-main"
                  }`}
                >
                  {event.isPremiumUnlocked
                    ? "VERIFIED STATS • PRO"
                    : "BASIC SCORE • GRATIS"}
                </span>
              </div>

              {primarySparingMatch ? (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  {!event.isPremiumUnlocked && (
                    <button
                      type="button"
                      onClick={() =>
                        setBasicScoreMatch({
                          id: primarySparingMatch.id,
                          homeTeam: primarySparingMatch.homeTeam,
                          awayTeam: primarySparingMatch.awayTeam,
                          homeLogoUrl: primarySparingMatch.homeLogoUrl,
                          awayLogoUrl: primarySparingMatch.awayLogoUrl,
                          homeScore: primarySparingMatch.homeScore,
                          awayScore: primarySparingMatch.awayScore,
                          status: primarySparingMatch.status,
                        })
                      }
                      className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black px-4 py-3 sm:py-2.5 rounded-xl text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
                    >
                      INPUT SKOR (GRATIS)
                    </button>
                  )}

                  {event.isPremiumUnlocked ? (
                    <button
                      type="button"
                      onClick={handleOpenFieldController}
                      className="w-full sm:w-auto bg-subcard hover:bg-card border border-brand-volt/40 text-brand-volt font-black px-4 py-3 sm:py-2.5 rounded-xl text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      BUKA FIELD CONTROLLER (PRO)
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={unlockPremiumMutation.isPending}
                      onClick={() =>
                        unlockPremiumMutation.mutate(event.id, {
                          onError: (err: any) => {
                            if (err?.response?.data?.statusCode === 403) {
                              toast.info(
                                "Kuota premium fitur kosong. Silakan pilih paket di halaman Harga.",
                              );
                              window.location.href = "/pricing";
                            } else {
                              toast.error(
                                err?.response?.data?.message ||
                                  "Gagal mengaktifkan fitur Pro.",
                              );
                            }
                          },
                        })
                      }
                      className="w-full sm:w-auto bg-subcard hover:bg-card border border-brand-gold/40 text-brand-gold font-black px-4 py-3 sm:py-2.5 rounded-xl text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      AKTIFKAN MODE STATISTIK
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs text-brand-muted">
                  Approve tim lawan di tab <b>ANTREAN MASUK</b> atau tambahkan
                  manual di <b>INPUT MANUAL</b> agar pertandingan otomatis
                  aktif.
                </p>
              )}
            </div>
          </div>
        )}

        {/* display ditempat yang relevan */}
        {/* {isSparingEvent && isSparingFinished && primarySparingMatch && (
          <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-6">
            <div className="bg-card border border-emerald-500/30 rounded-3xl p-5 sm:p-6 shadow-xl font-mono flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-500 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> PERTANDINGAN SELESAI
                </span>
                <h2 className="text-sm sm:text-base font-black uppercase text-foreground mt-1">
                  {primarySparingMatch.homeTeam} ({primarySparingMatch.homeScore ?? 0}) VS ({primarySparingMatch.awayScore ?? 0}) {primarySparingMatch.awayTeam}
                </h2>
              </div>
              <span className="text-[10px] font-black px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                FULL TIME (FT)
              </span>
            </div>
          </div>
        )} */}

        {/* Render modal Score-Only */}
        <ScoreOnlyModal
          isOpen={Boolean(basicScoreMatch)}
          onClose={() => setBasicScoreMatch(null)}
          match={basicScoreMatch}
          eventSlug={event.slug}
          eventId={event.id}
          isPremiumUnlocked={Boolean(event.isPremiumUnlocked)}
        />

        {/* TABS NAVIGATION */}
        <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-8 space-y-6">
          <div className="flex border-b border-border-main font-mono text-xs gap-4 sm:gap-8 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleTabChange("PENDING")}
              className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === "PENDING"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>ANTREAN MASUK</span>
              {pendingList.length + invitedList.length > 0 && (
                <span className="bg-brand-gold text-brand-dark px-2 py-0.2 text-[10px] rounded-full font-black">
                  {pendingList.length + invitedList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("CONFIRMED")}
              className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === "CONFIRMED"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>
                {" "}
                {isOpenListEvent ? "PEMAIN" : "TIM"} TERKONFIRMASI (
                {confirmedList.length})
              </span>
            </button>

            {isOpenListEvent && (
              <button
                type="button"
                onClick={() => handleTabChange("SQUADS")}
                className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "SQUADS"
                    ? "text-brand-volt border-b-2 border-brand-volt"
                    : "text-brand-muted hover:text-foreground"
                }`}
              >
                <span>TIM ROMPI & LAGA</span>
              </button>
            )}

            {/* SEMBUNYIKAN INPUT MANUAL SAAT EVENT LIVE */}
            {!isOpenListEvent && (
              <>
                {!isEventLiveOrStarted && (
                  <button
                    type="button"
                    onClick={() => handleTabChange("MANUAL_ADD")}
                    className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      activeTab === "MANUAL_ADD"
                        ? "text-brand-volt border-b-2 border-brand-volt"
                        : "text-brand-muted hover:text-foreground"
                    }`}
                  >
                    <span>INPUT MANUAL</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleTabChange("DRAWING")}
                  className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "DRAWING"
                      ? "text-brand-volt border-b-2 border-brand-volt"
                      : "text-brand-muted hover:text-foreground"
                  }`}
                >
                  <span>JADWAL & BAGAN</span>
                  {event.scheduleStatus === "PUBLISHED" && (
                    <span className="w-2 h-2 rounded-full bg-brand-volt" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleTabChange("STANDINGS")}
                  className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "STANDINGS"
                      ? "text-brand-volt border-b-2 border-brand-volt"
                      : "text-brand-muted hover:text-foreground"
                  }`}
                >
                  <span>KLASEMEN</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTabChange("FINANCIAL")}
                  className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "FINANCIAL"
                      ? "text-brand-volt border-b-2 border-brand-volt"
                      : "text-brand-muted hover:text-foreground"
                  }`}
                >
                  <span>OPERATIONAL</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => handleTabChange("INFO_SETTINGS")}
              className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === "INFO_SETTINGS"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>INFO & FASILITAS</span>
            </button>
          </div>

          {/* TAB 1: PENDING QUEUE & INVITED TEAMS */}
          {activeTab === "PENDING" && (
            <div className="space-y-4 font-mono text-xs">
              {/* DAFTAR TIM OFFICIAL YANG DIUNDANG EO (MENUNGGU ACC KAPTEN) */}
              {invitedList.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-black uppercase text-blue-500 dark:text-blue-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      UNDANGAN TERKIRIM • MENUNGGU ACC KAPTEN (
                      {invitedList.length})
                    </span>
                    <span className="text-[10px] text-brand-muted">
                      SLOT BELUM TERKUNCI
                    </span>
                  </div>

                  {invitedList.map((inv) => (
                    <div
                      key={inv.id}
                      className="bg-card border border-blue-500/30 rounded-3xl p-5 space-y-3 shadow-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-main pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-subcard border border-border-main flex items-center justify-center font-black text-xs text-brand-volt overflow-hidden shrink-0">
                            {inv.logoUrl ? (
                              <img
                                src={inv.logoUrl}
                                alt={inv.teamName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              inv.teamName.slice(0, 3).toUpperCase()
                            )}
                          </div>
                          <div>
                            <h3 className="font-black text-base text-foreground uppercase">
                              {inv.teamName}
                            </h3>
                            <p className="text-[11px] text-brand-muted">
                              Undangan dikirim ke notifikasi Kapten Tim •
                              Menunggu konfirmasi
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/25 px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          MENUNGGU ACC KAPTEN
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-brand-muted">
                          Kapten tim dapat menerima/menolak langsung dari
                          lonceng notifikasi KastaBola.
                        </span>

                        <button
                          type="button"
                          disabled={rejectMutation.isPending}
                          onClick={() => rejectMutation.mutate(inv.id)}
                          className="bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20 px-3.5 py-2 rounded-xl font-bold hover:bg-red-500/20 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          BATALKAN UNDANGAN
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* DAFTAR PENDAFTAR YANG SUDAH KONFIRMASI / MENUNGGU VERIFIKASI BAYAR EO */}
              {pendingList.length > 0
                ? pendingList.map((item) => {
                    const cleanWaNumber = (item.contactPhone || "")
                      .replace(/\D/g, "")
                      .replace(/^0/, "62");

                    return (
                      <div
                        key={item.id}
                        className="bg-card border border-border-main hover:border-brand-volt/40 rounded-3xl p-4 sm:p-5 space-y-4 shadow-md transition-colors font-mono"
                      >
                        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Logo Klub Rounded */}
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-subcard border border-border-main overflow-hidden flex items-center justify-center shrink-0">
                              {isOpenListEvent && item.avatarUrl ? (
                                <img
                                  src={item.avatarUrl}
                                  alt={item.teamName || "Foto Pemain"}
                                  className="w-full h-full object-cover"
                                />
                              ) : item.logoUrl ? (
                                <img
                                  src={item.logoUrl}
                                  alt={item.teamName || "Logo Tim"}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-xs sm:text-sm font-black text-brand-volt uppercase">
                                  {(item.teamName || "TM").slice(0, 2)}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 space-y-1">
                              {item.bookingCode && (
                                <span className="text-[10px] text-brand-muted font-bold block">
                                  KODE: {item.bookingCode}
                                </span>
                              )}
                              <h3 className="font-black text-sm sm:text-base text-foreground uppercase truncate">
                                {item.teamName}
                              </h3>
                              <p className="text-[11px] text-brand-muted truncate">
                                {isOpenListEvent ? (
                                  <span className="text-foreground font-bold">
                                    {item.captainName}
                                  </span>
                                ) : (
                                  <>
                                    Kapten:{" "}
                                    <span className="text-foreground font-bold">
                                      {item.captainName}
                                    </span>
                                  </>
                                )}
                              </p>
                              {item.contactPhone && (
                                <p className="text-[11px] text-brand-muted flex items-center gap-1">
                                  <Phone className="w-3 h-3 shrink-0 text-brand-volt" />
                                  <span className="font-medium text-foreground/90">
                                    {item.contactPhone}
                                  </span>
                                </p>
                              )}
                            </div>
                          </div>

                          <span className="shrink-0 text-[10px] bg-brand-gold/10 text-brand-gold border border-brand-gold/25 px-2.5 py-1 rounded-full font-bold uppercase">
                            PENDING
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                          {cleanWaNumber ? (
                            <a
                              href={`https://api.whatsapp.com/send?phone=${cleanWaNumber}`}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full sm:w-auto justify-center bg-subcard border border-border-main text-green-600 dark:text-green-400 px-3.5 py-2.5 sm:py-2 rounded-xl flex items-center gap-1.5 font-bold hover:bg-card transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>CHAT WA</span>
                            </a>
                          ) : (
                            <span className="text-[11px] text-brand-muted italic">
                              No. WA tidak tersedia
                            </span>
                          )}

                          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() => openActionModal(item, "REJECT")}
                              className="w-full sm:w-auto justify-center bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20 px-3.5 py-2.5 sm:py-2 rounded-xl font-bold hover:bg-red-500/20 transition-colors cursor-pointer"
                            >
                              TOLAK
                            </button>
                            <button
                              type="button"
                              onClick={() => openActionModal(item, "APPROVE")}
                              className="w-full sm:w-auto justify-center bg-btn-volt-bg text-btn-volt-text px-4 py-2.5 sm:py-2 rounded-xl font-black flex items-center gap-1 hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              <Check className="w-4 h-4 shrink-0" />
                              <span>APPROVE</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                : invitedList.length === 0 && (
                    <div className="bg-card border border-border-main rounded-3xl p-10 text-center text-brand-muted">
                      Tidak ada antrean pendaftaran baru.
                    </div>
                  )}
            </div>
          )}

          {/* TAB 2: CONFIRMED TEAMS LIST */}
          {activeTab === "CONFIRMED" && (
            <div className="space-y-4 font-mono text-xs">
              <div className="flex justify-between items-center bg-card p-4 rounded-2xl border border-border-main shadow-md">
                <span className="text-brand-muted font-bold uppercase">
                  {isOpenListEvent
                    ? "TOTAL PEMAIN TERKONFIRMASI"
                    : "TOTAL TIM TERKONFIRMASI"}
                  : {confirmedList.length} / {event.maxSlots}
                </span>
              </div>

              {confirmedList.map((team, idx) => {
                const canViewRoster = Boolean(team.teamId);
                const teamSlug = team.publicSlug;
                const playerNickname = team.nickname;
                const profileHref =
                  !team.isCustom &&
                  (isOpenListEvent
                    ? playerNickname
                      ? `/p/${encodeURIComponent(playerNickname)}`
                      : null
                    : teamSlug
                      ? `/t/${teamSlug}`
                      : null);
                const canVisitProfile = Boolean(profileHref);

                const displayAvatar = isOpenListEvent
                  ? team.avatarUrl || team.logoUrl
                  : team.logoUrl;
                const displayName = isOpenListEvent
                  ? team.captainName || team.teamName
                  : team.teamName;

                const waUrl = getWhatsAppUrl(team.contactPhone);

                const handleOpenRosterModal = () => {
                  if (!team.teamId) return;
                  setRosterModalTeam({
                    teamId: team.teamId,
                    teamName: team.teamName,
                    isCustom: team.isCustom,
                  });
                };

                return (
                  <div
                    key={team.id}
                    className="bg-card border border-border-main hover:border-border-main/80 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-md transition-all font-mono"
                  >
                    {/* BAGIAN ATAS / KIRI: NOMOR + LOGO/AVATAR + IDENTITAS */}
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      {/* NOMOR URUT */}
                      <span className="font-black text-xs text-brand-volt bg-brand-volt/10 border border-brand-volt/25 px-2 py-1 rounded-lg text-center shrink-0 tabular-nums mt-0.5 sm:mt-0">
                        #{idx + 1}
                      </span>

                      {/* AVATAR PEMAIN (OPEN MATCH) / CLUB LOGO + FALLBACK INISIAL -> LINK PROFIL */}
                      {canVisitProfile && profileHref ? (
                        <Link
                          href={profileHref}
                          target="_blank"
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-subcard border border-border-main ring-1 ring-brand-gold/30 hover:ring-brand-volt transition-all flex items-center justify-center font-black text-xs text-brand-gold overflow-hidden shrink-0"
                          title={`Lihat Profil ${displayName}`}
                        >
                          {displayAvatar ? (
                            <img
                              src={displayAvatar}
                              alt={displayName || "Foto Profil"}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (displayName || "TM").slice(0, 3).toUpperCase()
                          )}
                        </Link>
                      ) : (
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-subcard border border-border-main ring-1 ring-brand-gold/30 flex items-center justify-center font-black text-xs text-brand-gold overflow-hidden shrink-0">
                          {displayAvatar ? (
                            <img
                              src={displayAvatar}
                              alt={displayName || "Foto Peserta"}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (displayName || "TM").slice(0, 3).toUpperCase()
                          )}
                        </div>
                      )}

                      {/* INFO PESERTA / TIM */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {canVisitProfile && profileHref ? (
                            <Link
                              href={profileHref}
                              target="_blank"
                              className="font-black text-sm sm:text-base text-foreground hover:text-brand-volt uppercase truncate transition-colors"
                            >
                              {displayName}
                            </Link>
                          ) : (
                            <p className="font-black text-sm sm:text-base text-foreground uppercase truncate">
                              {displayName}
                            </p>
                          )}

                          {team.isCustom ? (
                            <span className="text-[9px] bg-brand-gold/10 text-brand-gold border border-brand-gold/25 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0">
                              AKUN KUSTOM
                            </span>
                          ) : (
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 shrink-0">
                              <span>AKUN KB</span>
                              <ShieldCheck className="w-3 h-3" />
                            </span>
                          )}
                        </div>

                        {!isOpenListEvent && (
                          <p className="text-[11px] text-brand-muted truncate">
                            Kapten / PIC:{" "}
                            <span className="text-foreground font-bold">
                              {team.captainName || "-"}
                            </span>
                          </p>
                        )}

                        {team.contactPhone && (
                          <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                            <span className="text-[11px] text-brand-muted">
                              No. WA:
                            </span>
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[11px] font-bold transition-colors"
                                title={`Chat WhatsApp ${displayName}`}
                              >
                                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{team.contactPhone}</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-foreground/90 font-medium">
                                {team.contactPhone}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* BAGIAN BAWAH (MOBILE) / KANAN (DESKTOP): TOMBOL AKSI */}
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-main sm:pt-0 sm:border-t-0 shrink-0">
                      {canViewRoster && team.isCustom && !isOpenListEvent && (
                        <button
                          type="button"
                          onClick={handleOpenRosterModal}
                          className="flex-1 sm:flex-initial justify-center bg-subcard hover:bg-brand-volt/10 text-foreground hover:text-brand-volt border border-border-main hover:border-brand-volt/40 px-3.5 py-2.5 sm:py-2 rounded-xl text-[11px] font-bold uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-brand-volt shrink-0" />
                          <span>KELOLA ROSTER</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setTeamToRemove({
                            id: team.id,
                            teamName: displayName,
                            isCustom: team.isCustom,
                          })
                        }
                        disabled={removeConfirmedMutation.isPending}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-500 dark:text-red-400 border border-red-500/20 p-2.5 sm:p-2 rounded-xl cursor-pointer transition-colors disabled:opacity-50 shrink-0"
                        title={
                          isOpenListEvent
                            ? "Hapus Pemain dari Event"
                            : "Hapus Tim dari Event"
                        }
                        aria-label={
                          isOpenListEvent
                            ? "Hapus Pemain dari Event"
                            : "Hapus Tim dari Event"
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "SQUADS" && isOpenListEvent && (
            <ManageOpenMatchTab
              eventId={event.id}
              eventSlug={event.slug}
              confirmedCount={confirmedList.length}
              scheduleMatches={scheduleMatches}
              isScheduleLoading={isScheduleLoading}
              rentalDurationMinutes={event.durationMinutes}
              isPremiumUnlocked={Boolean(event.isPremiumUnlocked)}
              isActivatingPremium={unlockPremiumMutation.isPending}
              onActivateEventPremium={() =>
                unlockPremiumMutation.mutate(event.id, {
                  onError: (err: any) => {
                    if (err?.response?.data?.statusCode === 403) {
                      toast.info(
                        "Kuota premium fitur kosong. Silakan pilih paket di halaman Harga.",
                      );
                      window.location.href = "/pricing";
                    } else {
                      toast.error(
                        err?.response?.data?.message ||
                          "Gagal mengaktifkan fitur Pro.",
                      );
                    }
                  },
                })
              }
            />
          )}

          {/* TAB 3: DUAL-MODE MANUAL ADD */}
          {activeTab === "MANUAL_ADD" && !isEventLiveOrStarted && (
            <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-6 font-mono text-xs shadow-xl">
              <div className="flex items-center justify-between border-b border-border-main pb-4">
                <div>
                  <h3 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
                    <UserPlus className="w-4 h-4" /> AMBIL / TAMBAH SLOT TIM
                  </h3>
                  <p className="text-[10px] text-brand-muted mt-0.5">
                    Prioritaskan cari akun tim resmi Kastabola agar statistik
                    bertanding tercatat.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCustomMode(!isCustomMode);
                    setSelectedTeam(null);
                    setSearchQuery("");
                  }}
                  className={`px-3 py-1.5 rounded-xl border font-bold text-[10px] transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isCustomMode
                      ? "bg-brand-gold/10 text-brand-gold border-brand-gold/30"
                      : "bg-subcard text-foreground border-border-main hover:border-brand-volt/40"
                  }`}
                >
                  {isCustomMode
                    ? "MODE: CUSTOM / ANONYMOUS"
                    : "GANTI KE: TIM CUSTOM"}
                </button>
              </div>

              <form onSubmit={handleManualAddSubmit} className="space-y-4">
                {!isCustomMode && (
                  <div className="space-y-2 relative">
                    <label className="text-foreground font-bold uppercase flex items-center gap-1.5">
                      <Search className="w-3.5 h-3.5 text-brand-volt" /> CARI
                      TIM TERDAFTAR DI KASTABOLA *
                    </label>

                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Ketik minimal 2 huruf nama tim (contoh: Bingung FC, Julu...)"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setSelectedTeam(null);
                        }}
                        className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3 pr-24 rounded-xl outline-none transition-colors"
                      />

                      {isSearchingTeams && (
                        <Loader2 className="w-4 h-4 text-brand-volt animate-spin absolute right-3 top-3.5" />
                      )}

                      {selectedTeam && (
                        <span className="absolute right-3 top-3 text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                          TERPILIH
                        </span>
                      )}
                    </div>

                    {/* HASIL PENCARIAN LIVE DARI API */}
                    {!selectedTeam && debouncedQuery.trim().length >= 2 && (
                      <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-subcard border border-border-main rounded-2xl overflow-hidden shadow-2xl max-h-56 overflow-y-auto">
                        {searchedEoTeams.length > 0
                          ? searchedEoTeams.map((team) => (
                              <button
                                key={team.id}
                                type="button"
                                disabled={team.isAlreadyRegistered}
                                onClick={() => handleSelectRegisteredTeam(team)}
                                className={`w-full text-left p-3 flex items-center justify-between gap-2 border-b border-border-main/60 transition-colors ${
                                  team.isAlreadyRegistered
                                    ? "opacity-55 cursor-not-allowed bg-card/40"
                                    : "hover:bg-card cursor-pointer"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-7 h-7 rounded-lg bg-card border border-brand-volt/30 flex items-center justify-center font-bold text-[10px] text-brand-volt overflow-hidden shrink-0">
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

                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-foreground uppercase truncate">
                                        {team.name}
                                      </span>
                                      {team.isCustom ? (
                                        <span className="text-[8px] bg-brand-gold/10 text-brand-gold border border-brand-gold/30 px-1.5 py-0.2 rounded font-bold shrink-0">
                                          CUSTOM EO
                                        </span>
                                      ) : (
                                        <span className="text-[8px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 px-1.5 py-0.2 rounded font-bold shrink-0">
                                          KB OFFICIAL
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10px] text-brand-muted block truncate">
                                      Kapten / PJ: {team.captainName}
                                    </span>
                                  </div>
                                </div>

                                {team.isAlreadyRegistered && (
                                  <span className="text-[9px] font-bold bg-red-500/10 text-red-400 border border-red-500/25 px-2 py-0.5 rounded-full shrink-0">
                                    SUDAH TERDAFTAR
                                  </span>
                                )}
                              </button>
                            ))
                          : !isSearchingTeams && (
                              <div className="p-4 text-center space-y-2">
                                <p className="text-[11px] text-brand-muted">
                                  Tim <b>"{debouncedQuery}"</b> tidak ditemukan
                                  di KastaBola.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsCustomMode(true);
                                    setCustomTeamName(
                                      debouncedQuery.toUpperCase(),
                                    );
                                    setSearchQuery("");
                                  }}
                                  className="text-[10px] font-black text-brand-gold bg-brand-gold/10 border border-brand-gold/30 px-3 py-1.5 rounded-xl hover:bg-brand-gold/20 transition-colors cursor-pointer"
                                >
                                  + BUAT SEBAGAI TIM CUSTOM "
                                  {debouncedQuery.toUpperCase()}"
                                </button>
                              </div>
                            )}
                      </div>
                    )}
                  </div>
                )}

                {isCustomMode && (
                  <div className="space-y-1.5">
                    <label className="text-brand-gold font-bold uppercase flex items-center gap-1.5">
                      <UserPlus className="w-3.5 h-3.5" /> NAMA TIM CUSTOM /
                      NON-MEMBER *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: TIM RONDA RW 05"
                      value={customTeamName}
                      onChange={(e) => setCustomTeamName(e.target.value)}
                      className="w-full bg-subcard border border-brand-gold/40 focus:border-brand-gold text-foreground placeholder-brand-muted/70 p-3 rounded-xl outline-none transition-colors"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <label className="text-foreground font-bold uppercase">
                      NAMA KAPTEN / PJ
                    </label>
                    <input
                      type="text"
                      placeholder="Nama Penanggung Jawab"
                      value={captainName}
                      onChange={(e) => setCaptainName(e.target.value)}
                      className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3 rounded-xl outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-foreground font-bold uppercase">
                      NO. WHATSAPP
                    </label>
                    <SmartInput
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={15}
                      placeholder="0812..."
                      value={contactPhone}
                      onValueChange={setContactPhone}
                      className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3 rounded-xl outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={manualAddMutation.isPending}
                  className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-3.5 rounded-2xl uppercase text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 cursor-pointer disabled:opacity-60"
                >
                  {manualAddMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>TAMBAHKAN TIM KE EVENT</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: CONTROL PANEL JADWAL & BAGAN (STEP 3 & STEP 4 INTEGRATED UI) */}
          {activeTab === "DRAWING" && (
            <ManageEventDrawingTab
              isActivatingPremium={unlockPremiumMutation.isPending}
              onActivateEventPremium={() =>
                unlockPremiumMutation.mutate(event.id, {
                  onError: (err: any) => {
                    if (err?.response?.data?.statusCode === 403) {
                      toast.info(
                        "Kuota premium fitur kosong. Silakan pilih paket di halaman Harga.",
                      );
                      window.location.href = "/pricing";
                    } else {
                      toast.error(
                        err?.response?.data?.message ||
                          "Gagal mengaktifkan fitur Pro.",
                      );
                    }
                  },
                })
              }
              event={event}
              eventSlug={event.slug}
              confirmedCount={confirmedList.length}
              scheduleMatches={scheduleMatches}
              isScheduleLoading={isScheduleLoading}
              scheduleTimeSummary={scheduleTimeSummary}
              isApplyingAutoFit={generateScheduleMutation.isPending}
              onApplyAutoFit={(recommendedMinutes) => {
                if (!scheduleTimeSummary) return;
                generateScheduleMutation.mutate({
                  rentalDurationMinutes:
                    scheduleTimeSummary.rentalDurationMinutes,
                  startTime: scheduleTimeSummary.startTime,
                  matchDurationMinutes: recommendedMinutes,
                  breakMinutes: scheduleTimeSummary.breakMinutes,
                  pitchCount: scheduleTimeSummary.pitchCount,
                  autoFitDuration: true,
                  shuffle: false,
                });
              }}
              onOpenGeneratorModal={handleOpenGeneratorModal}
              onOpenReDrawConfirmModal={() => setIsReDrawConfirmModalOpen(true)}
              onOpenPublishConfirmModal={() =>
                setIsPublishConfirmModalOpen(true)
              }
            />
          )}

          {/* TAB 5:STANDINGS */}
          {activeTab === "STANDINGS" && (
            <PublicEventStandingsTab
              eventId={event?.id}
              event={event}
              isEOView
            />
          )}

          {/* TAB 6: FINANCIAL P&L & VENDOR OPS */}
          {activeTab === "FINANCIAL" && (
            <ManageEventFinancialTab
              hasActivePass={hasActivePass}
              event={event}
            />
          )}

          {/* TAB 7 */}
          {activeTab === "INFO_SETTINGS" && event && (
            <EOEventInfoSettingsTab event={event} />
          )}
        </div>

        {/* MODAL 1: STEP 3 PRE-CONFIRM & RE-DRAW PREVIEW MODAL */}
        <ScheduleGeneratorModal
          isOpen={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          confirmedTeamCount={confirmedList.length}
          eventDefaults={{
            eventDate: remoteEvent?.eventDate,
            eventType: remoteEvent?.eventType,
            durationMinutes: remoteEvent?.durationMinutes,
            pitchCount: remoteEvent?.pitchCount,
            defaultMatchDuration: remoteEvent?.defaultMatchDuration,
            defaultBreakMinutes: remoteEvent?.defaultBreakMinutes,
          }}
          matches={scheduleMatches}
          timeSummary={scheduleTimeSummary}
          isGenerating={generateScheduleMutation.isPending}
          onGenerate={(payload) => generateScheduleMutation.mutate(payload)}
          onRequestPublish={() => setIsPublishConfirmModalOpen(true)}
        />

        {/* MODAL 2: STEP 4 CONFIRMATION TO PUBLISH (KONFIRMASI PUBLIKASI) */}
        {isPublishConfirmModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 font-mono select-none">
            <div className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-border-main pb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-brand-volt flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-brand-gold" />{" "}
                  KONFIRMASI PUBLIKASI JADWAL
                </span>
                <button
                  onClick={() => setIsPublishConfirmModalOpen(false)}
                  className="text-brand-muted hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-subcard border border-border-main p-4 rounded-2xl space-y-2">
                  <p className="text-foreground font-bold uppercase">
                    Publikasikan Jadwal & Bagan Sekarang?
                  </p>
                  <ul className="text-brand-muted text-[11px] space-y-1 list-disc list-inside">
                    <li>
                      Tab Jadwal & Hasil di halaman publik akan langsung aktif.
                    </li>
                    <li>Pendaftaran baru akan **otomatis dikunci.</li>
                    <li>
                      Perubahan jadwal publik setelah ini memerlukan re-draw
                      ulang.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setIsPublishConfirmModalOpen(false)}
                  className="flex-1 bg-subcard text-brand-muted hover:text-foreground font-bold py-3 rounded-xl border border-border-main text-xs cursor-pointer transition-colors"
                >
                  PERIKSA LAGI
                </button>
                <button
                  onClick={handleExecutePublish}
                  disabled={publishScheduleMutation.isPending}
                  className="flex-1 bg-btn-volt-bg text-btn-volt-text font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1 shadow-lg shadow-brand-volt/10 cursor-pointer disabled:opacity-60"
                >
                  {publishScheduleMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>YA, PUBLISH JADWAL</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 3: RE-DRAW WARNING MODAL */}
        {isReDrawConfirmModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 font-mono select-none">
            <div className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-border-main pb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-yellow-600 dark:text-yellow-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> PERINGATAN RE-DRAW
                  JADWAL
                </span>
                <button
                  onClick={() => setIsReDrawConfirmModalOpen(false)}
                  className="text-brand-muted hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-subcard border border-yellow-500/30 p-4 rounded-2xl space-y-2">
                  <p className="text-yellow-600 dark:text-yellow-400 font-bold uppercase">
                    Jadwal sudah berstatus Published!
                  </p>
                  <p className="text-brand-muted text-[11px] leading-relaxed">
                    Melakukan acak ulang (*re-draw*) akan meriset susunan jam
                    dan lawan tanding di publik. Pastikan tidak ada match yang
                    sedang berjalan.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setIsReDrawConfirmModalOpen(false)}
                  className="flex-1 bg-subcard text-brand-muted hover:text-foreground font-bold py-3 rounded-xl border border-border-main text-xs cursor-pointer transition-colors"
                >
                  BATAL
                </button>
                <button
                  onClick={handleExecuteReDraw}
                  className="flex-1 bg-yellow-500 text-brand-dark font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <RefreshCw className="w-4 h-4" /> YA, RE-DRAW LAGI
                </button>
              </div>
            </div>
          </div>
        )}

        {isCancelModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-mono"
            onClick={() => {
              if (!cancelEventMutation.isPending) setIsCancelModalOpen(false);
            }}
          >
            <div
              className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Modal */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-500 shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                      KONFIRMASI PEMBATALAN
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-foreground uppercase tracking-tight">
                      BATALKAN EVENT INI?
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cancelEventMutation.isPending}
                  onClick={() => setIsCancelModalOpen(false)}
                  className="p-1.5 rounded-xl text-brand-muted hover:text-foreground hover:bg-subcard transition-colors cursor-pointer disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Warning Box */}
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3.5 space-y-1.5 text-xs">
                <p className="font-bold text-red-500 dark:text-red-400">
                  PERHATIAN: TINDAKAN PERMANEN
                </p>
                <p className="text-brand-muted leading-relaxed">
                  Event{" "}
                  <span className="text-foreground font-bold">
                    {event.title}
                  </span>{" "}
                  akan diubah menjadi{" "}
                  <span className="text-red-400 font-bold">CANCELLED</span>,
                  pendaftaran otomatis ditutup, dan status ini tidak dapat
                  dikembalikan.
                </p>
              </div>

              {/* Action Footer */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-2 border-t border-border-main">
                <button
                  type="button"
                  disabled={cancelEventMutation.isPending}
                  onClick={() => setIsCancelModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-subcard hover:bg-card border border-border-main text-xs font-bold uppercase text-foreground transition-colors cursor-pointer disabled:opacity-50"
                >
                  KEMBALI
                </button>

                <button
                  type="button"
                  disabled={cancelEventMutation.isPending}
                  onClick={async () => {
                    try {
                      await cancelEventMutation.mutateAsync();
                      setIsCancelModalOpen(false);
                    } catch {
                      // Error sudah ditangani di onError mutation
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition-all cursor-pointer disabled:opacity-60"
                >
                  {cancelEventMutation.isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>MEMBATALKAN...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>YA, BATALKAN EVENT</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL APPROVE / REJECT PENDING QUEUE */}
        {selectedItem && modalAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 font-mono select-none">
            <div className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-border-main pb-3">
                <span className="font-bold text-xs uppercase tracking-wider text-brand-volt">
                  {modalAction === "APPROVE"
                    ? "KONFIRMASI APPROVE"
                    : "KONFIRMASI PENOLAKAN"}
                </span>
                <button
                  onClick={closeModal}
                  className="text-brand-muted hover:text-foreground cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-subcard border border-border-main p-4 rounded-2xl space-y-1">
                  <p className="text-brand-muted text-[10px]">
                    {/* KODE: {selectedItem.bookingCode} */}
                  </p>
                  <p className="text-base font-black text-foreground uppercase">
                    {selectedItem.teamName}
                  </p>
                  <p className="text-brand-muted">
                    Kapten: {selectedItem.captainName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={closeModal}
                  className="flex-1 bg-subcard text-brand-muted hover:text-foreground font-bold py-3 rounded-xl border border-border-main text-xs cursor-pointer transition-colors"
                >
                  BATAL
                </button>
                {modalAction === "APPROVE" ? (
                  <button
                    onClick={executeApprove}
                    disabled={approveMutation.isPending}
                    className="flex-1 bg-btn-volt-bg text-btn-volt-text font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer hover:opacity-90 disabled:opacity-60"
                  >
                    {approveMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>YA, APPROVE</span>
                  </button>
                ) : (
                  <button
                    onClick={executeReject}
                    disabled={rejectMutation.isPending}
                    className="flex-1 bg-red-500/20 text-red-500 dark:text-red-400 border border-red-500/30 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer hover:bg-red-500/30 disabled:opacity-60"
                  >
                    {rejectMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <X className="w-4 h-4" />
                    )}
                    <span>YA, TOLAK</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {teamToRemove && (
          <div
            onClick={() => {
              if (!removeConfirmedMutation.isPending) setTeamToRemove(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 font-mono select-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 space-y-5 shadow-2xl animate-fade-in"
            >
              {/* HEADER */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-500 shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-foreground uppercase tracking-wide">
                      HAPUS TIM DARI EVENT?
                    </h3>
                    <p className="text-[10px] text-brand-muted mt-0.5">
                      Tindakan ini akan membatalkan slot tim.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={removeConfirmedMutation.isPending}
                  onClick={() => setTeamToRemove(null)}
                  className="text-brand-muted hover:text-foreground p-1.5 rounded-xl bg-subcard border border-border-main cursor-pointer transition-colors disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* DETAIL TIM YANG DIHAPUS */}
              <div className="bg-subcard border border-border-main rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-brand-muted font-bold uppercase">
                    TIM TERPILIH
                  </span>
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      teamToRemove.isCustom
                        ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/25"
                        : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/25"
                    }`}
                  >
                    {teamToRemove.isCustom ? "AKUN KUSTOM" : "AKUN KB"}
                  </span>
                </div>

                <p className="font-black text-sm text-foreground uppercase truncate">
                  {teamToRemove.teamName}
                </p>

                <p className="text-[11px] text-brand-muted leading-relaxed pt-1">
                  Kuota terisi event akan otomatis berkurang{" "}
                  <span className="text-brand-volt font-bold">(-1 slot)</span>{" "}
                  dan slot kembali terbuka untuk tim lain.
                </p>
              </div>

              {/* ACTION BUTTONS */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={removeConfirmedMutation.isPending}
                  onClick={() => setTeamToRemove(null)}
                  className="w-full bg-subcard hover:bg-card text-foreground border border-border-main font-bold py-3 rounded-xl text-xs uppercase transition-colors cursor-pointer disabled:opacity-50"
                >
                  BATAL
                </button>

                <button
                  type="button"
                  disabled={removeConfirmedMutation.isPending}
                  onClick={handleConfirmRemoveTeam}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-black py-3 rounded-xl text-xs uppercase flex items-center justify-center gap-1.5 shadow-lg shadow-red-500/20 transition-all cursor-pointer disabled:opacity-60"
                >
                  {removeConfirmedMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>MENGHAPUS...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>YA, HAPUS TIM</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {rosterModalTeam && (
          <CustomTeamRosterModal
            isOpen={Boolean(rosterModalTeam)}
            onClose={() => setRosterModalTeam(null)}
            teamId={rosterModalTeam.teamId}
            teamName={rosterModalTeam.teamName}
            isCustom={rosterModalTeam.isCustom}
          />
        )}

        {event?.id && (
          <MatchScoreModal
            isOpen={Boolean(selectedMatchForScore)}
            onClose={() => setSelectedMatchForScore(null)}
            eventId={event.id}
            match={selectedMatchForScore}
          />
        )}
      </div>
    </>
  );
}
