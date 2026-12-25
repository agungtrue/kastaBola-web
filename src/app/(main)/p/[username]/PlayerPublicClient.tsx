"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter, notFound } from "next/navigation";
import Link from "next/link";
import {
  Share2,
  Check,
  User,
  Trophy,
  Target,
  Shield,
  Save,
  Loader2,
  ExternalLink,
  ChevronRight,
  BadgeCheck,
  MapPin,
  Maximize2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import {
  usePlayerProfile,
  useUpdatePlayerProfile,
  useMyCustomerAccount,
  useUpdateMyCustomerAccount,
} from "@/features/players/hooks/usePlayerProfile";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  PlayerIdentityTab,
  PlayerIdentityFormValues,
} from "@/features/players/components/PlayerIdentityTab";
import {
  PlayerAccountTab,
  PlayerAccountFormValues,
} from "@/features/players/components/PlayerAccountTab";
import { PlayerStatsTab } from "@/features/players/components/PlayerStatsTab";
import { PlayerMatchHistoryTab } from "@/features/players/components/PlayerMatchHistoryTab";
import ImageUploader from "@/components/common/ImageUploader";
import { PageBreadcrumb } from "@/components/common/PageBreadcrumb";
import { useQueryTab } from "@/hooks/useQueryTab";

export type TabIdType = "overview" | "history" | "edit";

const PLAYER_DETAIL_TABS: readonly TabIdType[] = [
  "overview",
  "history",
  "edit",
] as const;

export default function PlayerPublicClient() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.username || "");

  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token ?? "");
  const setUser = useAuthStore((s) => s.setUser);

  const { data: apiPlayer, isLoading, isError, error } = usePlayerProfile(slug);

  const isOwner = Boolean(
    user?.id && apiPlayer?.customerId && user.id === apiPlayer.customerId,
  );

  const updatePlayerMutation = useUpdatePlayerProfile(slug, apiPlayer?.id);
  const { data: myAccount } = useMyCustomerAccount(isOwner);
  const updateCustomerAccountMutation = useUpdateMyCustomerAccount();

  const { activeTab, setActiveTab } = useQueryTab<TabIdType>({
    paramName: "tab",
    defaultTab: "overview",
    validTabs: PLAYER_DETAIL_TABS,
    historyMode: "replace",
  });

  const [activeEditSubTab, setActiveEditSubTab] = useState<
    "identity" | "account"
  >("identity");

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [avatarLoadError, setAvatarLoadError] = useState<boolean>(false);
  const [bannerLoadError, setBannerLoadError] = useState<boolean>(false);
  const [teamLogoError, setTeamLogoError] = useState<boolean>(false);

  const [identityForm, setIdentityForm] = useState<PlayerIdentityFormValues>({
    fullName: "",
    nickname: "",
    position: "MF",
    dominantFoot: "RIGHT",
    primaryTeamId: "",
    jerseyNumber: "",
    city: "",
    instagram: "",
    tiktok: "",
    bio: "",
  });

  const [accountForm, setAccountForm] = useState<PlayerAccountFormValues>({
    email: "",
    phone: "",
    birthDate: "",
    googleConnected: false,
  });

  // const [isAvatarPreviewOpen, setIsAvatarPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    title: string;
    subtitle?: string;
    shape: "circle" | "banner";
  } | null>(null);
  const canPreviewAvatar = Boolean(apiPlayer?.avatarUrl && !avatarLoadError);
  const hasCustomBanner = Boolean(apiPlayer?.bannerUrl && !bannerLoadError);

  const DEFAULT_BANNER_URL =
    "https://kastabola-assets.sgp1.cdn.digitaloceanspaces.com/banners/players/530f99d5-2d90-4fbb-8d64-2ef96b070369.webp"; // atau URL CDN kamu

  const activeBannerUrl =
    hasCustomBanner && apiPlayer?.bannerUrl
      ? apiPlayer.bannerUrl!
      : DEFAULT_BANNER_URL;

  useEffect(() => {
    if (!previewImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewImage]);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [apiPlayer?.avatarUrl]);

  useEffect(() => {
    setBannerLoadError(false);
  }, [apiPlayer?.bannerUrl]);

  useEffect(() => {
    setTeamLogoError(false);
  }, [apiPlayer?.team?.logoUrl]);

  // 1. Isi identityForm dari apiPlayer (termasuk city, bio, instagram, tiktok)
  useEffect(() => {
    if (!apiPlayer) return;
    const resolvedPrimaryId =
      apiPlayer.primaryTeamId || apiPlayer.team?.id || "";
    setIdentityForm({
      fullName: apiPlayer.fullName || "",
      nickname: apiPlayer.nickname || "",
      position: apiPlayer.position || "MF",
      dominantFoot: apiPlayer.dominantFoot || "RIGHT",
      primaryTeamId: resolvedPrimaryId,
      jerseyNumber:
        apiPlayer.jerseyNumber != null ? String(apiPlayer.jerseyNumber) : "",
      city: apiPlayer.city || "",
      instagram: apiPlayer.socialMedia?.instagram || "",
      tiktok: apiPlayer.socialMedia?.tiktok || "",
      bio: apiPlayer.bio || "",
    });
  }, [apiPlayer]);

  // 2. Isi accountForm dari useMyCustomerAccount(isOwner)
  useEffect(() => {
    if (!myAccount) return;
    setAccountForm({
      email: myAccount.email || "",
      phone: myAccount.phone || "",
      birthDate: myAccount.birthDate
        ? String(myAccount.birthDate).slice(0, 10)
        : "",
      googleConnected:
        myAccount.authProvider === "GOOGLE" || Boolean(myAccount.googleId),
    });
  }, [myAccount]);

  const errorStatus = (error as any)?.response?.status;
  if (!isLoading && (errorStatus === 404 || (isError && errorStatus === 404))) {
    notFound();
  }

  useEffect(() => {
    if (!isOwner && activeTab === "edit") {
      setActiveTab("overview");
    }
  }, [isOwner, activeTab]);

  const stats = apiPlayer?.stats;
  const matchHistory = apiPlayer?.matchHistory ?? [];

  const copyFallback = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
  };

  const handleShareProfile = async () => {
    if (!apiPlayer) return;

    const shareUrl = `${window.location.origin}/p/${encodeURIComponent(
      apiPlayer.nickname || apiPlayer.id,
    )}`;
    const shareTitle = `${apiPlayer.fullName} (@${apiPlayer.nickname}) - KastaBola`;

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
        copyFallback(shareUrl);
      }

      setCopiedLink(true);
      toast.success("TAUTAN PROFIL DISALIN!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("GAGAL MENYALIN TAUTAN");
    }
  };

  // 3. Simpan perubahan identitas pemain (termasuk city, bio, socialMedia)
  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiPlayer?.id || !isOwner) return;

    const cleanInstagram = identityForm.instagram.replace(/^@+/, "").trim();
    const cleanTiktok = identityForm.tiktok.replace(/^@+/, "").trim();
    const trimmedNickname = identityForm.nickname.trim();

    updatePlayerMutation.mutate(
      {
        fullName: identityForm.fullName.trim(),
        nickname: trimmedNickname,
        position: identityForm.position,
        dominantFoot: identityForm.dominantFoot,
        primaryTeamId: identityForm.primaryTeamId || null,
        city: identityForm.city.trim() || null,
        bio: identityForm.bio.trim() || null,
        socialMedia:
          cleanInstagram || cleanTiktok
            ? {
                instagram: cleanInstagram || null,
                tiktok: cleanTiktok || null,
              }
            : null,
      },
      {
        onSuccess: (updated) => {
          toast.success("PROFIL PEMAIN DIPERBARUI!");
          const nextSlug = updated?.nickname || trimmedNickname;
          if (nextSlug && nextSlug.toLowerCase() !== slug.toLowerCase()) {
            router.replace(`/p/${encodeURIComponent(nextSlug)}`);
          }
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message || "Gagal memperbarui profil pemain.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  // 4. Simpan perubahan akun & kontak customer (phone & birthDate)
  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;

    updateCustomerAccountMutation.mutate(
      {
        phone: accountForm.phone.trim() || null,
        birthDate: accountForm.birthDate || null,
      },
      {
        onSuccess: () => {
          toast.success("DATA AKUN & KONTAK DIPERBARUI!");
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message ||
            "Gagal memperbarui data akun & kontak.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  const handleUpdateAvatarUrl = (url: string | null) => {
    if (!apiPlayer?.id || !isOwner) return;

    updatePlayerMutation.mutate(
      { avatarUrl: url },
      {
        onSuccess: () => {
          setUser({ avatarUrl: url });
          toast.success(
            url ? "FOTO PROFIL DIPERBARUI!" : "FOTO PROFIL DIHAPUS!",
          );
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message || "Gagal menyimpan foto profil.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  const handleUpdateBannerUrl = (url: string | null) => {
    if (!apiPlayer?.id || !isOwner) return;

    updatePlayerMutation.mutate(
      { bannerUrl: url },
      {
        onSuccess: () => {
          toast.success(
            url ? "BANNER SAMPUL DIPERBARUI!" : "BANNER SAMPUL DIHAPUS!",
          );
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message || "Gagal menyimpan banner sampul.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  if (isLoading && !apiPlayer) {
    return (
      <>
        <Header />
        <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono">
          <Loader2 className="w-8 h-8 animate-spin text-brand-volt" />
          <p className="text-xs font-bold uppercase tracking-widest text-brand-volt">
            MEMUAT PROFIL PEMAIN...
          </p>
        </div>
      </>
    );
  }

  if (!apiPlayer) {
    return null;
  }

  const cleanIg = apiPlayer.socialMedia?.instagram?.replace(/^@+/, "").trim();
  const cleanTiktok = apiPlayer.socialMedia?.tiktok?.replace(/^@+/, "").trim();

  //   console.log({ apiPlayer });
  //   apiPlayer.isVerified = true;

  return (
    <>
      <Header />
      {/* <PageBreadcrumb fallbackHref="/" items={[]} /> */}
      <div className="bg-background min-h-screen text-foreground font-sans px-2 md:p-2 select-none transition-colors">
        <div className="max-w-5xl mx-auto space-y-6">
          <PageBreadcrumb
            maxWidthClass="max-w-5xl"
            fallbackHref={apiPlayer.team ? `/t/${apiPlayer.team.slug}` : "/tim"}
            items={[]}
          />
          {/* PLAYER HEADER CARD */}
          <div className="relative bg-card border border-border-main rounded-3xl overflow-hidden shadow-2xl">
            {/* BANNER SECTION */}
            <div className="group relative w-full aspect-[3/1] min-h-[130px] max-h-[340px] bg-gradient-to-r from-card via-subcard to-card overflow-hidden">
              {hasCustomBanner ? (
                <>
                  <img
                    src={activeBannerUrl}
                    alt={`${apiPlayer.fullName} banner`}
                    referrerPolicy="no-referrer"
                    onError={() => setBannerLoadError(true)}
                    onClick={() =>
                      setPreviewImage({
                        url: activeBannerUrl,
                        title: apiPlayer.fullName,
                        subtitle: apiPlayer.nickname
                          ? `@${apiPlayer.nickname}`
                          : undefined,
                        shape: "banner",
                      })
                    }
                    className="w-full h-full object-cover object-center cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-300"
                  />

                  {/* INDIKATOR HALUS DI POJOK KIRI ATAS SAAT HOVER */}
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewImage({
                        url: activeBannerUrl,
                        title: apiPlayer.fullName,
                        subtitle: apiPlayer.nickname
                          ? `@${apiPlayer.nickname}`
                          : undefined,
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

              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/80 via-card/20 to-transparent pointer-events-none" />
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt z-10 pointer-events-none" />

              {/* TOMBOL UPLOAD OWNER TERISOLASI DI Z-20 */}
              <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 font-mono flex items-center gap-2">
                {isOwner && token && (
                  <ImageUploader
                    variant="compact-button"
                    category="PLAYER_BANNER"
                    aspectRatio={3}
                    shape="banner"
                    label="BANNER"
                    value={apiPlayer.bannerUrl}
                    token={token}
                    onChange={handleUpdateBannerUrl}
                  />
                )}
              </div>
            </div>

            {/* PROFILE CONTENT SECTION */}
            <div className="px-5 sm:px-8 pb-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 text-center sm:text-left">
                {/* HANYA AVATAR YANG OVERLAP KE BANNER */}
                {/* AVATAR CONTAINER */}
                <div className="relative shrink-0 -mt-12 sm:-mt-14 z-10">
                  {canPreviewAvatar ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: apiPlayer.avatarUrl!,
                          title: apiPlayer.fullName,
                          subtitle: apiPlayer.nickname
                            ? `@${apiPlayer.nickname}`
                            : undefined,
                          shape: "circle",
                        })
                      }
                      title="Lihat foto profil"
                      aria-label={`Lihat foto profil ${apiPlayer.fullName}`}
                      className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-volt/40 hover:ring-brand-volt flex items-center justify-center overflow-hidden shadow-2xl cursor-zoom-in transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-volt"
                    >
                      <img
                        src={apiPlayer.avatarUrl!}
                        alt={apiPlayer.fullName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarLoadError(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                        <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                      </span>
                    </button>
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-background border-4 border-card ring-2 ring-brand-volt/40 flex items-center justify-center overflow-hidden shadow-2xl">
                      <User className="w-12 h-12 text-brand-muted" />
                    </div>
                  )}

                  {apiPlayer.jerseyNumber != null && (
                    <span className="pointer-events-none absolute -top-1 -left-1 bg-card text-brand-volt border border-brand-volt/40 font-mono font-black text-[10px] px-2 py-0.5 rounded-md shadow-md">
                      #{apiPlayer.jerseyNumber}
                    </span>
                  )}

                  {isOwner && token && (
                    <div className="absolute -bottom-0.5 -right-0.5 z-20">
                      <ImageUploader
                        variant="avatar-badge"
                        category="PLAYER_AVATAR"
                        aspectRatio={1}
                        shape="circle"
                        label="Ganti Foto Profil"
                        value={apiPlayer.avatarUrl}
                        token={token}
                        onChange={handleUpdateAvatarUrl}
                      />
                    </div>
                  )}
                </div>

                {/* LIGHTBOX MODAL PREVIEW AVATAR */}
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
                          <p className="text-[11px] font-bold text-brand-gold">
                            {previewImage.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* BLOK IDENTITAS DUDUK RAPI DI BAWAH BANNER */}
                <div className="space-y-2.5 pt-1 sm:pt-3 font-mono flex-1 min-w-0 text-center sm:text-left">
                  {/* BARIS 1: KLUB UTAMA (CLICKABLE + LOGO + VERIFIED), POSISI & STATUS VERIFIED PLAYER */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    {apiPlayer.team && (
                      <Link
                        href={`/t/${encodeURIComponent(apiPlayer.team.slug)}`}
                        className="group bg-subcard hover:bg-card text-foreground border border-border-main hover:border-brand-volt/50 pl-1.5 pr-2.5 py-1 rounded-full inline-flex items-center gap-2 transition-all shadow-sm max-w-full"
                      >
                        {/* LOGO KLUB */}
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-background border border-border-main ring-1 ring-brand-gold/40 flex items-center justify-center overflow-hidden shrink-0">
                          {apiPlayer.team.logoUrl && !teamLogoError ? (
                            <img
                              src={apiPlayer.team.logoUrl}
                              alt={apiPlayer.team.name}
                              referrerPolicy="no-referrer"
                              onError={() => setTeamLogoError(true)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Shield className="w-3.5 h-3.5 text-brand-gold" />
                          )}
                        </div>

                        {/* NAMA KLUB + VERIFIED KLUB */}
                        <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-foreground group-hover:text-brand-volt transition-colors truncate max-w-[165px] sm:max-w-[230px]">
                          {apiPlayer.team.name}
                        </span>

                        {apiPlayer.team.isVerified && (
                          <BadgeCheck
                            className="w-3.5 h-3.5 text-brand-volt shrink-0"
                            title="Verified Club"
                          />
                        )}

                        <ChevronRight className="w-3.5 h-3.5 text-brand-muted group-hover:text-brand-volt group-hover:translate-x-0.5 transition-all shrink-0" />
                      </Link>
                    )}

                    {apiPlayer.position && (
                      <span className="bg-brand-volt/10 text-brand-volt border border-brand-volt/25 text-[10px] sm:text-[11px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">
                        {apiPlayer.position}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={handleShareProfile}
                      className="bg-background/85 hover:bg-background border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground px-2.5 py-1.5 sm:px-3.5 rounded-xl text-[10px] sm:text-xs font-bold transition-all flex items-center gap-1.5 backdrop-blur-md shadow-lg cursor-pointer"
                    >
                      {copiedLink ? (
                        <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5 text-brand-volt" />
                      )}
                      <span>{copiedLink ? "TERSALIN" : "BAGIKAN"}</span>
                    </button>
                  </div>

                  {/* BARIS 2: NAMA LENGKAP + CENTANG VERIFIED INLINE */}
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-foreground leading-tight break-words">
                      {apiPlayer.fullName}
                    </h1>
                    {apiPlayer.isVerified && (
                      <BadgeCheck
                        className="w-6 h-6 sm:w-7 sm:h-7 text-brand-volt shrink-0"
                        title="Verified Player KastaBola"
                      />
                    )}
                  </div>

                  {/* BARIS 3: HANDLE NICKNAME & DOMISILI KOTA */}
                  {(apiPlayer.nickname || apiPlayer.city) && (
                    <div className="text-xs text-brand-muted flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                      {apiPlayer.nickname && (
                        <span className="font-bold text-brand-gold">
                          @{apiPlayer.nickname}
                        </span>
                      )}

                      {apiPlayer.nickname && apiPlayer.city && (
                        <span className="text-border-main">•</span>
                      )}

                      {apiPlayer.city && (
                        <span className="inline-flex items-center gap-1 text-foreground/90">
                          <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                          <span>{apiPlayer.city}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* BARIS 4: BIO SINGKAT */}
                  {apiPlayer.bio && (
                    <p className="text-xs sm:text-sm font-sans text-brand-muted max-w-xl mx-auto sm:mx-0 pt-0.5 leading-relaxed">
                      {apiPlayer.bio}
                    </p>
                  )}

                  {/* BARIS 5: TAUTAN SOSIAL MEDIA PUBLIK */}
                  {(cleanIg || cleanTiktok) && (
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      {cleanIg && (
                        <a
                          href={`https://instagram.com/${cleanIg}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Instagram @${cleanIg}`}
                          aria-label={`Instagram @${cleanIg}`}
                          className="inline-flex items-center gap-1.5 text-[11px] bg-subcard hover:border-brand-gold/50 border border-border-main text-foreground px-2.5 py-1.5 rounded-xl transition-colors"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-3.5 h-3.5 text-brand-gold shrink-0"
                          >
                            <rect
                              width="20"
                              height="20"
                              x="2"
                              y="2"
                              rx="5"
                              ry="5"
                            />
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                          </svg>
                          <span className="truncate max-w-[120px] sm:max-w-[160px]">
                            @{cleanIg}
                          </span>
                        </a>
                      )}

                      {cleanTiktok && (
                        <a
                          href={`https://www.tiktok.com/@${cleanTiktok}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`TikTok @${cleanTiktok}`}
                          aria-label={`TikTok @${cleanTiktok}`}
                          className="inline-flex items-center gap-1.5 text-[11px] bg-subcard hover:border-brand-volt/50 border border-border-main text-foreground px-2.5 py-1.5 rounded-xl transition-colors"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-3.5 h-3.5 text-brand-volt shrink-0"
                          >
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                          </svg>
                          <span className="truncate max-w-[120px] sm:max-w-[160px]">
                            @{cleanTiktok}
                          </span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* MAIN NAVIGATION TABS */}
          <div className="flex border-b border-border-main font-mono text-xs overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`px-5 py-3 font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "overview"
                  ? "border-brand-volt text-brand-volt"
                  : "border-transparent text-brand-muted hover:text-foreground"
              }`}
            >
              STATISTIK
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`px-5 py-3 font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "history"
                  ? "border-brand-volt text-brand-volt"
                  : "border-transparent text-brand-muted hover:text-foreground"
              }`}
            >
              RIWAYAT LAGA ({matchHistory.length})
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className={`px-5 py-3 font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === "edit"
                    ? "border-brand-volt text-brand-volt"
                    : "border-transparent text-brand-muted hover:text-foreground"
                }`}
              >
                EDIT PROFIL
              </button>
            )}
          </div>

          {/* TAB 1: STATISTIK */}
          {activeTab === "overview" && <PlayerStatsTab stats={stats} />}

          {/* TAB 2: RIWAYAT LAGA */}
          {activeTab === "history" && (
            <PlayerMatchHistoryTab matchHistory={matchHistory} />
          )}

          {/* TAB 3: EDIT PROFIL (IDENTITAS & AKUN TERPISAH) */}
          {activeTab === "edit" && isOwner && (
            <div className="bg-card border border-border-main rounded-3xl p-5 sm:p-6 space-y-6 font-mono text-xs shadow-xl">
              <div className="flex items-center gap-2 border-b border-border-main pb-3 overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveEditSubTab("identity")}
                  className={`px-4 py-2 rounded-xl font-bold uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeEditSubTab === "identity"
                      ? "bg-btn-volt-bg text-btn-volt-text"
                      : "bg-subcard text-brand-muted hover:text-foreground border border-border-main"
                  }`}
                >
                  IDENTITAS & GAYA MAIN
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEditSubTab("account")}
                  className={`px-4 py-2 rounded-xl font-bold uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeEditSubTab === "account"
                      ? "bg-btn-volt-bg text-btn-volt-text"
                      : "bg-subcard text-brand-muted hover:text-foreground border border-border-main"
                  }`}
                >
                  AKUN & KONTAK
                </button>
              </div>

              {activeEditSubTab === "identity" && (
                <form onSubmit={handleSaveIdentity} className="space-y-6">
                  <PlayerIdentityTab
                    value={identityForm}
                    onChange={setIdentityForm}
                    activeTeams={apiPlayer.activeTeams ?? []}
                  />
                  <button
                    type="submit"
                    disabled={updatePlayerMutation.isPending}
                    className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black py-3 px-6 rounded-xl uppercase flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                  >
                    {updatePlayerMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>SIMPAN IDENTITAS PEMAIN</span>
                  </button>
                </form>
              )}

              {activeEditSubTab === "account" && (
                <PlayerAccountTab
                  value={accountForm}
                  onChange={setAccountForm}
                  onSubmit={handleSaveAccount}
                  isSubmitting={updateCustomerAccountMutation.isPending}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
