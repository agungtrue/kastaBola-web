"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  BellOff,
  Check,
  X,
  Users,
  Trophy,
  UserPlus,
  ExternalLink,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  PendingNotificationItem,
  usePendingNotifications,
  useRespondNotificationAction,
} from "../hooks/useNotifications";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";

function formatRelativeTime(isoDate: string) {
  const diffSec = Math.max(
    1,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000),
  );
  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}j lalu`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}h lalu`;
}

function getBadgeStyle(type: PendingNotificationItem["type"]) {
  if (type === "TEAM_INVITE_PLAYER") {
    return {
      cls: "bg-brand-volt/15 text-brand-volt border-brand-volt/30",
      icon: Users,
    };
  }
  if (type === "TEAM_JOIN_REQUEST") {
    return {
      cls: "bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-500/30",
      icon: UserPlus,
    };
  }
  return {
    cls: "bg-brand-gold/15 text-brand-gold border-brand-gold/30",
    icon: Trophy,
  };
}

export function NotificationBellPopover() {
  const [open, setOpen] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [pushError, setPushError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = usePendingNotifications();
  const respondMutation = useRespondNotificationAction();

  // Sesuaikan nama property token di useAuthStore kamu (mis. s.accessToken atau s.token)
  const accessToken = useAuthStore((s: any) => s.accessToken ?? s.token);
  const {
    isSupported: isPushSupported,
    isSubscribed: isPushSubscribed,
    permission: pushPermission,
    isLoading: isPushLoading,
    subscribe: subscribePush,
    unsubscribe: unsubscribePush,
  } = usePushNotifications();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleAction = (
    item: PendingNotificationItem,
    decision: "ACCEPT" | "REJECT",
  ) => {
    if (processingId) return;
    setProcessingId(item.id);
    respondMutation.mutate(
      { item, decision },
      {
        onSettled: () => setProcessingId(null),
      },
    );
  };

  const handleTogglePush = async () => {
    if (!accessToken || isPushLoading) return;
    setPushError(null);

    if (isPushSubscribed) {
      await unsubscribePush(accessToken);
      return;
    }

    const res = await subscribePush(accessToken);
    if (!res.success && res.message) {
      setPushError(res.message);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* TOMBOL LONCENG */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifikasi & Persetujuan"
        aria-expanded={open}
        className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-subcard hover:bg-card border border-border-main hover:border-brand-volt/50 flex items-center justify-center text-foreground transition-all cursor-pointer"
      >
        <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-foreground" />

        {totalCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white font-mono font-black text-[10px] leading-none flex items-center justify-center border-2 border-background shadow">
            {totalCount > 9 ? "9+" : totalCount}
          </span>
        )}
      </button>

      {/* POPOVER PANEL */}
      {open && (
        <div
          role="dialog"
          aria-label="Pusat Persetujuan KastaBola"
          className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-[390px] z-50 bg-card border border-border-main rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-150"
        >
          {/* HEADER POPOVER */}
          <div className="px-4 py-3 border-b border-border-main bg-subcard/70 flex items-center justify-between font-mono">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-foreground">
                NOTIFIKASI
              </span>
              {totalCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-brand-volt/15 text-brand-volt border border-brand-volt/30 text-[10px] font-black">
                  {totalCount}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-brand-muted hover:text-foreground cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* TOGGLE WEB PUSH NOTIFICATION */}
          {isPushSupported && (
            <div className="px-4 py-2.5 border-b border-border-main bg-subcard/40 flex flex-col gap-1.5 font-mono">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-foreground">
                    Notifikasi Perangkat
                  </p>
                  <p className="text-[10px] text-brand-muted leading-tight">
                    {pushPermission === "denied"
                      ? "Diblokir di pengaturan browser"
                      : isPushSubscribed
                        ? "Aktif di perangkat ini"
                        : "Info real-time gabung & ACC tim"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleTogglePush}
                  disabled={isPushLoading || pushPermission === "denied"}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isPushSubscribed
                      ? "bg-card border border-border-main text-brand-muted hover:text-red-500 hover:border-red-500/40"
                      : "bg-btn-volt-bg text-btn-volt-text hover:opacity-90"
                  }`}
                >
                  {isPushLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : isPushSubscribed ? (
                    <>
                      <BellOff className="w-3 h-3" />
                      <span>MATIKAN</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-3 h-3" />
                      <span>AKTIFKAN</span>
                    </>
                  )}
                </button>
              </div>

              {pushError && (
                <p className="text-[10px] text-red-500 leading-tight">
                  {pushError}
                </p>
              )}
            </div>
          )}

          {/* LIST ITEM */}
          <div className="max-h-[70vh] sm:max-h-[420px] overflow-y-auto divide-y divide-border-main/60">
            {isLoading ? (
              <div className="p-6 text-center font-mono text-xs text-brand-muted">
                Memuat notifikasi...
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center space-y-2 font-mono">
                <div className="w-10 h-10 rounded-full bg-subcard border border-border-main flex items-center justify-center mx-auto text-brand-volt">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-foreground uppercase">
                  SEMUA SUDAH BERES
                </p>
                <p className="text-[11px] text-brand-muted">
                  Tidak ada undangan tim, request skuad, atau konfirmasi event
                  yang menunggu tindakanmu.
                </p>
              </div>
            ) : (
              items.map((item) => {
                const badge = getBadgeStyle(item.type);
                const BadgeIcon = badge.icon;
                const isBusy = processingId === item.id;
                const isPendingEvent =
                  item.type === "EVENT_REGISTRATION_PENDING";
                const manageHref =
                  item.targetHref ||
                  (item.meta?.eventSlug
                    ? `/e/${item.meta.eventSlug}/manage`
                    : null);

                return (
                  <div
                    key={item.id}
                    className="p-3.5 hover:bg-subcard/40 transition-colors space-y-2.5"
                  >
                    <div className="flex items-start gap-3">
                      {/* AVATAR PENGIRIM */}
                      <div className="w-10 h-10 rounded-full bg-subcard border border-border-main flex items-center justify-center font-mono font-black text-xs text-brand-volt overflow-hidden shrink-0">
                        {item.avatarUrl ? (
                          <img
                            src={item.avatarUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <BadgeIcon className="w-4 h-4" />
                        )}
                      </div>

                      {/* KONTEN JELAS & TIDAK AMBIGU */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 font-mono">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black border ${badge.cls}`}
                          >
                            {item.badgeLabel}
                          </span>
                          <span className="text-[10px] text-brand-muted shrink-0">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-black uppercase text-foreground truncate">
                            {item.title}
                          </p>
                          {item.targetHref && (
                            <Link
                              href={item.targetHref}
                              onClick={() => setOpen(false)}
                              title="Lihat detail"
                              className="text-brand-muted hover:text-brand-volt shrink-0"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          )}
                        </div>

                        <p className="text-[11px] text-brand-muted leading-snug">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* TOMBOL AKSI: REDIRECT UNTUK ANTREAN EVENT / TERIMA & TOLAK UNTUK UNDANGAN */}
                    <div className="flex items-center justify-end gap-2 pt-0.5 font-mono text-[11px]">
                      {isPendingEvent && manageHref ? (
                        <Link
                          href={manageHref}
                          onClick={() => setOpen(false)}
                          className="px-3.5 py-1.5 rounded-xl bg-btn-volt-bg text-btn-volt-text font-black inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <span>KELOLA ANTREAN</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAction(item, "REJECT")}
                            className="px-3 py-1.5 rounded-xl bg-subcard hover:bg-red-500/10 text-brand-muted hover:text-red-500 border border-border-main hover:border-red-500/30 font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <span>TOLAK</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAction(item, "ACCEPT")}
                            className="px-3.5 py-1.5 rounded-xl bg-btn-volt-bg text-btn-volt-text font-black inline-flex items-center gap-1 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                          >
                            <span>{isBusy ? "MEMPROSES..." : "TERIMA"}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
