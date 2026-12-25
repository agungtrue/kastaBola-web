"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  MapPin,
  ArrowRight,
  RefreshCw,
  Link,
  Users,
  ArrowLeft,
  ShieldOff,
} from "lucide-react";
import Header from "@/components/Header";
import { CreateTeamDialog } from "@/features/teams/components/CreateTeamDialog";
import { TeamDetailTabId } from "@/features/teams/types/team-detail.types";
import { useTeamDetailManager } from "@/features/teams/hooks/useTeamDetailManager";
import { TeamDetailHeader } from "@/features/teams/components/TeamDetailHeader";
import { TeamLineupTab } from "@/features/teams/components/TeamLineupTab";
import { TeamRosterTab } from "@/features/teams/components/TeamRosterTab";
import { TeamStatsTab } from "@/features/teams/components/TeamStatsTab";
import { TeamProfileSettingsTab } from "@/features/teams/components/TeamProfileSettingsTab";
import { TeamMatchHistoryTab } from "@/features/teams/components/TeamMatchHistoryTab";
import { PageBreadcrumb } from "@/components/common/PageBreadcrumb";
import { useQueryTab } from "@/hooks/useQueryTab";

const TEAM_DETAIL_TABS: readonly TeamDetailTabId[] = [
  "lineup",
  "roster",
  "matches",
  "upcoming",
  "stats",
  "settings",
] as const;

export default function TeamPublicClient() {
  const router = useRouter();
  const {
    slug,
    user,
    teamData,
    userTeams,
    isLoading,
    isLoadingTeams,
    isError,
    error,
    isOwner,
    token,
    players,
    topPerformers,
    statsSummary,
    recentForm,
    resolvedLogoUrl,
    resolvedBannerUrl,
    logoInputRef,
    bannerInputRef,
    handleLogoChange,
    handleBannerChange,
    handleShareTeam,
  } = useTeamDetailManager();

  const { activeTab, setActiveTab } = useQueryTab<TeamDetailTabId>({
    paramName: "tab",
    defaultTab: "lineup",
    validTabs: TEAM_DETAIL_TABS,
    historyMode: "replace",
  });

  // MODE HUB: Jika dibuka tanpa slug (/dashboard/teams/manage)
  if (!slug) {
    return (
      <>
        <Header />
        <PageBreadcrumb fallbackHref="/teams" items={[]} />
        <div className="bg-background min-h-screen text-foreground font-sans p-4 md:p-8 select-none transition-colors">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-main pb-6">
              <div>
                <span className="text-brand-volt font-mono text-xs font-bold uppercase tracking-widest bg-brand-volt/10 px-3 py-1 rounded-full border border-brand-volt/20">
                  TEAM MANAGEMENT HUB
                </span>
                <h1 className="text-3xl font-black uppercase tracking-tight mt-2 text-foreground">
                  PILIH ATAU DRAFT TIM KAMU
                </h1>
                <p className="text-xs font-mono text-brand-muted mt-1">
                  Kelola pemain, rekam jejak statistik, dan informasi klubmu.
                </p>
              </div>
            </div>

            {isLoadingTeams ? (
              <div className="flex flex-col items-center justify-center py-20 font-mono text-brand-muted space-y-3">
                <div className="w-10 h-10 border-4 border-brand-volt border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-bold text-brand-volt uppercase tracking-wider">
                  MEMUAT DAFTAR TIM...
                </p>
              </div>
            ) : userTeams && userTeams.length > 0 ? (
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-brand-gold uppercase tracking-wider block">
                  TIM TERDAFTAR MILIKMU ({userTeams.length})
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {userTeams.map((t) => (
                    <div
                      key={t.id}
                      onClick={() =>
                        router.push(
                          `/dashboard/teams/manage?name=${t.publicSlug}`,
                        )
                      }
                      className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-6 cursor-pointer transition-all duration-200 group flex flex-col justify-between space-y-5 hover:scale-[1.01]"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-subcard border border-border-main flex items-center justify-center font-mono font-black text-xl text-brand-volt shrink-0 overflow-hidden group-hover:border-brand-volt">
                          {t.logoUrl ? (
                            <img
                              src={t.logoUrl}
                              alt={t.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            t.name.slice(0, 2).toUpperCase()
                          )}
                        </div>

                        <div className="space-y-1 truncate">
                          <h3 className="font-black text-lg uppercase text-foreground group-hover:text-brand-volt transition-colors truncate">
                            {t.name}
                          </h3>
                          <p className="text-xs font-mono text-brand-muted flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-brand-gold" />{" "}
                            {t.homeground || "Indonesia"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border-main font-mono text-xs">
                        <span className="text-brand-muted">
                          {t.playerCount?.length || 0} Players
                        </span>
                        <span className="text-brand-volt font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Buka Dashboard <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border-main rounded-3xl p-12 text-center space-y-5 max-w-lg mx-auto shadow-2xl">
                <div className="w-16 h-16 rounded-2xl bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-volt">
                  <Shield className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-black uppercase text-foreground tracking-tight">
                    BELUM ADA TIM TERDAFTAR
                  </h3>
                  <p className="text-xs font-mono text-brand-muted leading-relaxed">
                    Kamu belum memiliki atau terdaftar di tim manapun. Daftarkan
                    tim pertamamu sekarang untuk mulai mengatur roster dan
                    mengikuti matchday, atau minta PIC team lain untuk
                    mengundang anda untuk bergabung!
                  </p>
                </div>

                <div className="pt-2 w-full [&>button]:w-full">
                  <CreateTeamDialog
                    onSuccess={(newSlug) =>
                      router.push(`/dashboard/teams/manage?name=${newSlug}`)
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono transition-colors">
        <div className="w-12 h-12 border-4 border-brand-volt border-t-transparent rounded-full animate-spin shadow-lg shadow-brand-volt/20" />
        <p className="text-xs font-bold uppercase tracking-widest text-brand-volt">
          MEMUAT PROFIL & DATA TIM...
        </p>
      </div>
    );
  }

  if (isError || !teamData?.team) {
    // console.log({ isError, error })
    const errStatus =
      (error as any)?.status ?? (error as any)?.response?.status;
    const errMessage = String((error as any)?.message || "").toLowerCase();

    const isNotFound =
      !isError ||
      errStatus === 404 ||
      errMessage.includes("404") ||
      errMessage.includes("not found") ||
      errMessage.includes("tidak ditemukan");

    return (
      <div className="bg-background min-h-screen text-foreground px-4 py-12 flex items-center justify-center transition-colors">
        <div className="w-full max-w-md bg-card border border-border-main rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500/70 via-brand-gold to-red-500/70" />

          {/* ICON SHIELD */}
          <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-500 dark:text-red-400 shadow-inner">
            <ShieldOff className="w-8 h-8" />
          </div>

          {/* JUDUL & DESKRIPSI */}
          <div className="space-y-2">
            <span className="inline-block font-mono text-[10px] font-black uppercase tracking-widest text-red-500 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded-full">
              {isNotFound ? "404 • TIM TIDAK DITEMUKAN" : "GANGGUAN KONEKSI"}
            </span>

            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
              {isNotFound ? "TIM TIDAK DITEMUKAN" : "GAGAL MEMUAT DATA TIM"}
            </h1>

            <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
              {isNotFound
                ? "Tautan profil tim mungkin sudah berubah, dihapus, atau slug tim tidak terdaftar di KastaBola."
                : "Terjadi kendala saat menghubungkan ke server KastaBola. Periksa koneksi internet kamu lalu coba muat ulang."}
            </p>
          </div>

          {/* AKSI NAVIGASI & RETRY */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => {
                if (
                  typeof window !== "undefined" &&
                  window.history.length > 1
                ) {
                  router.back();
                } else {
                  router.push("/");
                }
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-brand-muted hover:text-foreground font-bold px-3 py-2.5 rounded-xl uppercase tracking-wider transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>KEMBALI</span>
            </button>

            <button
              type="button"
              onClick={() => {
                router.push("/");
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-brand-muted hover:text-foreground font-bold px-3 py-2.5 rounded-xl uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>Homepage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: TeamDetailTabId; label: string }[] = [
    { id: "lineup", label: "FORMASI" },
    { id: "roster", label: `DAFTAR PEMAIN (${players.length})` },
    {
      id: "matches",
      label: `RIWAYAT LAGA`,
    },
    {
      id: "upcoming",
      label: `JADWAL PERTANDINGAN`,
    },
    { id: "stats", label: "STATISTIK" },
    { id: "settings", label: "PROFIL & KONTAK TIM" },
  ];

  return (
    <>
      <Header />
      <PageBreadcrumb fallbackHref="/teams" items={[]} />
      <div className="bg-background min-h-screen text-foreground font-sans px-2 md:p-2 select-none transition-colors">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* TEAM HEADER & CORE METRICS */}
          <TeamDetailHeader
            team={teamData.team}
            statsSummary={statsSummary}
            activePlayersCount={players.filter((p) => p.isActive).length}
            recentForm={recentForm}
            isOwner={isOwner}
            token={token}
            logoUrl={resolvedLogoUrl}
            bannerUrl={resolvedBannerUrl}
            logoInputRef={logoInputRef}
            bannerInputRef={bannerInputRef}
            onLogoChange={handleLogoChange}
            onBannerChange={handleBannerChange}
            onShare={handleShareTeam}
          />

          {/* NAVIGATION TABS */}
          <div className="relative border-b border-border-main">
            <div
              role="tablist"
              aria-label="Navigasi Detail Tim"
              className="flex items-center overflow-x-auto font-mono text-[11px] sm:text-xs select-none scroll-smooth snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={(e) => {
                      setActiveTab(tab.id);
                      e.currentTarget.scrollIntoView({
                        behavior: "smooth",
                        inline: "center",
                        block: "nearest",
                      });
                    }}
                    className={`shrink-0 whitespace-nowrap snap-start px-4 sm:px-6 py-3 sm:py-3.5 font-bold border-b-2 transition-colors cursor-pointer active:opacity-80 ${
                      isActive
                        ? "border-brand-volt text-brand-volt"
                        : "border-transparent text-brand-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-card to-transparent sm:hidden" />
          </div>

          {/* ACTIVE TAB PANEL */}
          {activeTab === "lineup" && (
            <TeamLineupTab
              teamName={teamData.team.name}
              teamLogoUrl={teamData.team?.logoUrl ?? ""}
              players={players}
              user={user}
              isOwner={isOwner}
              onGoToRoster={() => setActiveTab("roster")}
            />
          )}

          {activeTab === "roster" && (
            <TeamRosterTab
              teamId={teamData.team.id}
              teamName={teamData.team.name}
              players={players}
              teamSlug={teamData.team.publicSlug}
              openRecruitment={teamData.team.openRecruitment}
              isOwner={isOwner}
            />
          )}

          {activeTab === "matches" && (
            <TeamMatchHistoryTab
              mode="HISTORY"
              slug={teamData.team.publicSlug}
              teamName={teamData.team.name}
              teamShortCode={teamData.team.shortCode || ""}
              teamLogoUrl={resolvedLogoUrl}
              statsSummary={statsSummary}
            />
          )}

          {activeTab === "upcoming" && (
            <TeamMatchHistoryTab
              mode="UPCOMING"
              slug={teamData.team.publicSlug}
              teamName={teamData.team.name}
              teamShortCode={teamData.team.shortCode || ""}
              teamLogoUrl={resolvedLogoUrl}
            />
          )}

          {activeTab === "stats" && (
            <TeamStatsTab
              statsSummary={statsSummary}
              topPerformers={topPerformers}
            />
          )}

          {activeTab === "settings" && (
            <TeamProfileSettingsTab team={teamData.team} />
          )}
        </div>
      </div>
    </>
  );
}
