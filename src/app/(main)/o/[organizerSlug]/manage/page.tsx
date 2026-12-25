"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ShieldCheck,
  Building2,
  CreditCard,
  Link2,
  Save,
  ExternalLink,
  Calendar,
  Camera,
  ImageIcon,
  ToggleLeft,
  ToggleRight,
  Plus,
  ArrowRight,
  Loader2,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { AccessStatusNotice } from "@/components/AccessStatusNotice";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  useOrganizerDetailBySlug,
  useUpdateOrganizer,
} from "@/features/organizers/hooks/useOrganizers";
import ImageUploader from "@/components/common/ImageUploader";
import { SmartInput } from "@/components/common/SmartInput";
import { useQueryTab } from "@/hooks/useQueryTab";

interface OrganizerFormData {
  name: string;
  slug: string;
  logoUrl: string;
  bannerUrl: string;
  description: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isActive: boolean;
}

export type TabIdType = "PROFILE" | "BANK" | "EVENTS";

const EO_DETAIL_TABS: readonly TabIdType[] = [
  "PROFILE",
  "BANK",
  "EVENTS",
] as const;

export default function EOManageProfilePage() {
  const params = useParams();
  const router = useRouter();
  const organizerSlug = (params?.organizerSlug || params?.slug) as string;

  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token ?? "");
  // console.log({ token });
  const {
    data: organizer,
    isLoading,
    isError,
  } = useOrganizerDetailBySlug(organizerSlug);

  const updateOrganizerMutation = useUpdateOrganizer(
    organizer?.id,
    organizerSlug,
  );

  const { activeTab, setActiveTab } = useQueryTab<TabIdType>({
    paramName: "tab",
    defaultTab: "PROFILE",
    validTabs: EO_DETAIL_TABS,
    historyMode: "replace",
  });

  const [formData, setFormData] = useState<OrganizerFormData>({
    name: "",
    slug: organizerSlug || "",
    logoUrl: "",
    bannerUrl: "",
    description: "",
    bankName: "",
    accountNumber: "",
    accountHolder: "",
    isActive: true,
  });

  const DEFAULT_BANNER_URL =
    "https://kastabola-assets.sgp1.cdn.digitaloceanspaces.com/banners/players/530f99d5-2d90-4fbb-8d64-2ef96b070369.webp";

  // console.log({ organizer });

  useEffect(() => {
    if (!organizer) return;
    setFormData({
      name: organizer.name || "",
      slug: organizer.slug || organizerSlug || "",
      logoUrl: organizer.logoUrl || "",
      bannerUrl: organizer.bannerUrl || "",
      description: organizer.description || "",
      bankName: organizer.bankAccountInfo?.bankName || "",
      accountNumber: organizer.bankAccountInfo?.accountNumber || "",
      accountHolder: organizer.bankAccountInfo?.accountHolder || "",
      isActive: organizer.isActive ?? true,
    });
  }, [organizer, organizerSlug]);

  const isOwner = Boolean(
    user?.id && organizer && organizer.ownerId === user.id,
  );

  const eoEvents = organizer?.events ?? [];
  const isVerified = false;

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawSlug = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+/, "");
    setFormData((prev) => ({ ...prev, slug: rawSlug }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizer?.id) return;

    const hasBank =
      formData.bankName.trim() ||
      formData.accountNumber.trim() ||
      formData.accountHolder.trim();

    updateOrganizerMutation.mutate(
      {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        logoUrl: formData.logoUrl.trim() || null,
        bannerUrl: formData.bannerUrl.trim() || null,
        description: formData.description.trim() || null,
        bankAccountInfo: hasBank
          ? {
              bankName: formData.bankName.trim(),
              accountNumber: formData.accountNumber.trim(),
              accountHolder: formData.accountHolder.trim(),
            }
          : null,
        isActive: formData.isActive,
      },
      {
        onSuccess: (updated) => {
          toast.success("PROFIL EO BERHASIL DIPERBARUI!");
          if (updated?.slug && updated.slug !== organizerSlug) {
            router.replace(`/o/${updated.slug}/manage`);
          }
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message ||
            err?.response?.data?.data?.message ||
            "Gagal memperbarui profil EO.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono">
          <Loader2 className="w-8 h-8 animate-spin text-brand-volt" />
          <p className="text-xs font-bold uppercase tracking-widest text-brand-volt">
            MEMUAT DATA EO...
          </p>
        </div>
      </>
    );
  }

  if (isError || !organizer) {
    return (
      <>
        <Header />
        <AccessStatusNotice
          statusCode={404}
          errorCode="ORGANIZER_NOT_FOUND"
          message="Profil Event Organizer tidak ditemukan."
          onBack={() => router.replace("/eo")}
        />
      </>
    );
  }

  if (!isOwner) {
    return (
      <>
        <Header />
        <AccessStatusNotice
          statusCode={403}
          errorCode="FORBIDDEN_NOT_EVENT_OWNER"
          message="Hanya pemilik resmi Event Organizer ini yang dapat membuka halaman manajemen."
          onBack={() => router.replace(`/o/${organizer.slug}`)}
        />
      </>
    );
  }

  const isSubmitting = updateOrganizerMutation.isPending;

  return (
    <>
      <Header />
      <div className="bg-background min-h-screen text-foreground font-sans select-none pb-24 transition-colors">
        {/* HEADER WITH BANNER & OVERLAY EDIT ICON */}
        <div className="relative bg-card border-b border-border-main overflow-hidden select-none">
          {/* 1. COVER BANNER HEADER — STANDAR ASPECT 3:1 */}
          <div className="relative w-full aspect-3/1 min-h-32.5 max-h-85 bg-linear-to-r from-card via-subcard to-card overflow-hidden group">
            {formData.bannerUrl ? (
              <img
                src={formData.bannerUrl}
                alt="Banner EO"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_BANNER_URL;
                }}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="relative w-full h-full">
                <img
                  src={DEFAULT_BANNER_URL}
                  alt="Banner Default KastaBola"
                  className="w-full h-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-background/40 flex items-center justify-center">
                  <div className="inline-flex items-center gap-2 bg-background/85 backdrop-blur-md border border-border-main px-3 py-1.5 rounded-full text-brand-muted font-mono text-[10px] sm:text-xs font-bold shadow-sm">
                    <ImageIcon className="w-3.5 h-3.5 text-brand-volt" />
                    <span>BANNER DEFAULT (UPLOAD RASIO 3:1 UNTUK GANTI)</span>
                  </div>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/85 via-card/25 to-transparent" />
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-volt via-brand-gold to-brand-volt" />
          </div>

          {/* 2. PROFILE HEADER INFO & OVERLAPPING LOGO */}
          <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-4 sm:pt-5 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
                {/* LOGO AVATAR (HANYA AVATAR YANG OVERLAP KE BANNER) */}
                <div className="relative group shrink-0 w-fit -mt-12 sm:-mt-14">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-background border-4 border-background ring-2 ring-brand-volt/50 flex items-center justify-center font-mono font-black text-2xl text-brand-volt overflow-hidden shadow-2xl">
                    {formData.logoUrl ? (
                      <img
                        src={formData.logoUrl}
                        alt={formData.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (formData.name || "EO").slice(0, 2).toUpperCase()
                    )}
                  </div>
                </div>

                {/* EO NAME & META BADGES (DUDUK BERSIH DI ATAS BG-CARD) */}
                <div className="space-y-1.5 mb-0.5 min-w-0">
                  {/* BARIS META: SLUG URL + BADGE VERIFIED */}
                  <div className="flex flex-wrap items-center gap-2 font-mono">
                    <p className="text-[11px] text-brand-muted flex items-center gap-1 truncate">
                      <Link2 className="w-3 h-3 text-brand-volt shrink-0" />
                      <span>kastabola.id/o/</span>
                      <span className="text-foreground font-bold">
                        {formData.slug}
                      </span>
                    </p>
                  </div>

                  {/* BARIS JUDUL + CENTANG VERIFIED INLINE */}
                  <div className="flex items-center gap-2 min-w-0">
                    <h1 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-foreground leading-tight truncate">
                      {formData.name}
                    </h1>

                    {isVerified && (
                      <BadgeCheck
                        className="w-5 h-5 sm:w-7 sm:h-7 text-brand-volt shrink-0"
                        title="Verified Organizer KastaBola"
                      />
                    )}
                  </div>
                </div>
              </div>

              <Link
                href={`/o/${formData.slug}`}
                target="_blank"
                className="text-xs font-mono font-bold text-brand-muted hover:text-brand-volt flex items-center justify-center gap-1.5 transition-colors bg-subcard hover:bg-card px-4 py-2.5 rounded-xl border border-border-main hover:border-brand-volt/40 shrink-0 self-start sm:self-end"
              >
                <span>LIHAT HALAMAN PUBLIK</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT BODY */}
        <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-8 space-y-6">
          <div className="flex border-b border-border-main font-mono text-xs gap-4 sm:gap-6 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveTab("PROFILE")}
              className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === "PROFILE"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>PROFIL KOMUNITAS</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("BANK")}
              className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === "BANK"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>REKENING TRANSFER</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("EVENTS")}
              className={`pb-3 font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === "EVENTS"
                  ? "text-brand-volt border-b-2 border-brand-volt"
                  : "text-brand-muted hover:text-foreground"
              }`}
            >
              <span>EVENT KELOLAAN ({eoEvents.length})</span>
            </button>
          </div>

          {(activeTab === "PROFILE" || activeTab === "BANK") && (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 font-mono text-xs"
            >
              {activeTab === "PROFILE" && (
                <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="border-b border-border-main pb-3 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
                      IDENTITAS & BRANDING EO
                    </h3>
                    {/* <span className="text-[10px] text-brand-muted uppercase">
                      PUBLIC INFORMATION
                    </span> */}
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-foreground font-bold uppercase">
                        NAMA ORGANIZER / KOMUNITAS *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={formData.name}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3.5 rounded-xl outline-none font-sans transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-foreground font-bold uppercase">
                        SLUG URL UNIK *
                      </label>
                      <div className="flex items-center bg-subcard border border-border-main rounded-xl overflow-hidden focus-within:border-brand-volt transition-colors">
                        <span className="px-3 text-brand-muted text-[11px] select-none bg-card py-3.5 border-r border-border-main">
                          kastabola.id/o/
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={140}
                          value={formData.slug}
                          onChange={handleSlugChange}
                          className="w-full bg-transparent text-foreground p-3.5 outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {/* CARD 1: FOTO PROFIL / LOGO EO */}
                      <div className="bg-subcard border border-border-main p-4 rounded-2xl flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-brand-muted text-[10px] font-bold uppercase block">
                            FOTO PROFIL / LOGO
                          </span>
                          <span className="text-foreground text-[11px] truncate block">
                            {formData.logoUrl
                              ? "Logo sudah terpasang"
                              : "Belum ada logo"}
                          </span>
                        </div>

                        {token && (
                          <div className="shrink-0">
                            <ImageUploader
                              variant="compact-button"
                              category="ORGANIZER_LOGO"
                              aspectRatio={1}
                              shape="circle"
                              label={
                                formData.logoUrl ? "UBAH LOGO" : "UPLOAD LOGO"
                              }
                              value={formData.logoUrl || null}
                              token={token}
                              onChange={(url) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  logoUrl: url ?? "",
                                }))
                              }
                            />
                          </div>
                        )}
                      </div>

                      {/* CARD 2: BANNER HEADER EO */}
                      <div className="bg-subcard border border-border-main p-4 rounded-2xl flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-brand-muted text-[10px] font-bold uppercase block">
                            BANNER HEADER
                          </span>
                          <span className="text-foreground text-[11px] truncate block">
                            {formData.bannerUrl
                              ? "Banner sudah terpasang"
                              : "Belum ada banner"}
                          </span>
                        </div>

                        {token && (
                          <div className="shrink-0">
                            <ImageUploader
                              variant="compact-button"
                              category="ORGANIZER_BANNER"
                              aspectRatio={3}
                              shape="banner"
                              label={
                                formData.bannerUrl
                                  ? "UBAH BANNER"
                                  : "UPLOAD BANNER"
                              }
                              value={formData.bannerUrl || null}
                              token={token}
                              onChange={(url) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  bannerUrl: url ?? "",
                                }))
                              }
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-foreground font-bold uppercase">
                        DESKRIPSI LENGKAP EO
                      </label>
                      <textarea
                        rows={4}
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3.5 rounded-xl outline-none resize-none font-sans text-xs transition-colors"
                      />
                    </div>

                    {/* <div className="pt-2 border-t border-border-main flex items-center justify-between">
                      <div>
                        <span className="font-bold text-foreground uppercase block">
                          STATUS OPERASIONAL EO
                        </span>
                        <span className="text-[10px] text-brand-muted">
                          {formData.isActive
                            ? "EO aktif dan dapat mempublikasikan event tanding baru."
                            : "EO dinonaktifkan sementara dari sistem."}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            isActive: !formData.isActive,
                          })
                        }
                        className={`p-1.5 rounded-xl border transition-colors flex items-center gap-2 font-bold cursor-pointer ${
                          formData.isActive
                            ? "bg-brand-volt/10 text-brand-volt border-brand-volt/30"
                            : "bg-subcard text-brand-muted border-border-main"
                        }`}
                      >
                        {formData.isActive ? (
                          <ToggleRight className="w-6 h-6 text-brand-volt" />
                        ) : (
                          <ToggleLeft className="w-6 h-6 text-brand-muted" />
                        )}
                        <span>{formData.isActive ? "AKTIF" : "NON-AKTIF"}</span>
                      </button>
                    </div> */}
                  </div>
                </div>
              )}

              {activeTab === "BANK" && (
                <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="border-b border-border-main pb-3 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-brand-volt uppercase tracking-wider flex items-center gap-2">
                      REKENING PEMBAYARAN RESMI
                    </h3>
                    {/* <span className="text-[10px] text-brand-muted uppercase">
                      PAYMENT RECEIVER
                    </span> */}
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-foreground font-bold uppercase">
                        NAMA BANK / E-WALLET
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: BCA / Mandiri / GoPay"
                        value={formData.bankName}
                        onChange={(e) =>
                          setFormData({ ...formData, bankName: e.target.value })
                        }
                        className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3.5 rounded-xl outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-foreground font-bold uppercase">
                        NOMOR REKENING / ID E-WALLET
                      </label>
                      <SmartInput
                        type="text"
                        inputMode="numeric"
                        maxLength={25}
                        placeholder="Contoh: 8830912831"
                        value={formData.accountNumber}
                        onValueChange={(val) =>
                          setFormData({
                            ...formData,
                            accountNumber: String(val).replace(/\D/g, ""),
                          })
                        }
                        className="w-full bg-subcard border border-border-main focus:border-brand-volt text-brand-volt placeholder-brand-muted/70 p-3.5 rounded-xl outline-none font-bold tracking-wider transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-foreground font-bold uppercase">
                        ATAS NAMA (ACCOUNT HOLDER)
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Syuhada Dwi Agung"
                        value={formData.accountHolder}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            accountHolder: e.target.value,
                          })
                        }
                        className="w-full bg-subcard border border-border-main focus:border-brand-volt text-foreground placeholder-brand-muted/70 p-3.5 rounded-xl outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-4 rounded-2xl uppercase text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-xl shadow-brand-volt/10 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? "MENYIMPAN PERUBAHAN..."
                      : "SIMPAN PERUBAHAN PROFIL EO"}
                  </span>
                </button>
              </div>
            </form>
          )}

          {activeTab === "EVENTS" && (
            <div className="space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between bg-card border border-border-main p-5 rounded-3xl">
                <div>
                  <h3 className="font-bold text-sm text-foreground uppercase">
                    BUAT EVENT BARU
                  </h3>
                  <p className="text-[10px] text-brand-muted">
                    Jadwal tanding / turnamen baru.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard/eo")}
                  className="bg-btn-volt-bg text-btn-volt-text font-black px-4 py-2.5 rounded-xl uppercase text-xs hover:opacity-90 transition-all flex items-center gap-1.5 shadow-lg shadow-brand-volt/10 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>BUAT EVENT</span>
                </button>
              </div>

              {eoEvents.length === 0 ? (
                <div className="bg-card border border-border-main rounded-3xl p-10 text-center text-brand-muted">
                  Belum ada event terdaftar pada EO ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {eoEvents.map((evt) => {
                    const eventIdentifier = evt.slug || evt.id;
                    return (
                      <div
                        key={evt.id}
                        className="bg-card border border-border-main hover:border-border-hover rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                      >
                        <div className="space-y-1">
                          <span className="text-[9px] bg-brand-volt/10 text-brand-volt border border-brand-volt/20 px-2.5 py-0.5 rounded font-bold uppercase">
                            {evt.status}
                          </span>
                          <h4 className="font-black text-base text-foreground uppercase tracking-tight">
                            {evt.title}
                          </h4>
                          <p className="text-[10px] text-brand-muted">
                            Kuota:{" "}
                            <b className="text-foreground">
                              {evt.filledSlots}/{evt.maxSlots} Tim
                            </b>{" "}
                            - Tanggal:{" "}
                            {new Date(evt.eventDate).toLocaleDateString(
                              "id-ID",
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-border-main">
                          <Link
                            href={`/e/${eventIdentifier}`}
                            target="_blank"
                            className="bg-subcard border border-border-main hover:border-border-hover text-brand-muted hover:text-foreground p-2.5 rounded-xl transition-colors"
                            title="Lihat Publik"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/e/${eventIdentifier}/manage`}
                            className="bg-subcard border border-border-main hover:border-brand-volt/40 text-brand-volt px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <span>KELOLA EVENT</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
