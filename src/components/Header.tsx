"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthGate } from "@/components/AuthGate";
import { useShallow } from "zustand/react/shallow";
import {
  selectAuthCapabilities,
  useAuthStore,
} from "@/features/auth/stores/useAuthStore";
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  PlayCircle,
  Scale,
  Info,
  HelpCircle,
} from "lucide-react";
import { UserAvatar } from "./common/UserAvatar";
import { NotificationBellPopover } from "@/features/notifications/components/NotificationBellPopover";

const GUIDE_LINKS = [
  {
    href: "/about",
    label: "Tentang Kami",
    desc: "Mengenal ekosistem KastaBola",
    icon: Info,
  },
  {
    href: "/methodology",
    label: "Cara Hitung",
    desc: "Klasemen, tie-breaker & MVP Index",
    icon: Scale,
  },
  {
    href: "/faq",
    label: "FAQ",
    desc: "Pertanyaan umum seputar KastaBola",
    icon: HelpCircle,
  },
  // {
  //   href: "/tutorials",
  //   label: "Tutorial Video",
  //   desc: "Panduan penggunaan di lapangan",
  //   icon: PlayCircle,
  // },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  const headerRef = useRef<HTMLElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);

  const caps = useAuthStore(useShallow(selectAuthCapabilities));
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const avatarUrl = caps?.user?.avatarUrl;

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  // Tutup dropdown saat pindah route
  useEffect(() => {
    setIsGuideOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Smart sticky header: hide saat scroll ke bawah, show saat scroll ke atas
  useEffect(() => {
    let ticking = false;
    const SCROLL_THRESHOLD = 80;
    const DELTA = 8;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const currentScrollY = Math.max(0, window.scrollY);
        const diff = currentScrollY - lastScrollY.current;

        if (currentScrollY <= SCROLL_THRESHOLD) {
          setIsHeaderVisible(true);
        } else if (diff > DELTA) {
          setIsHeaderVisible(false);
          setIsGuideOpen(false);
        } else if (diff < -DELTA) {
          setIsHeaderVisible(true);
        }

        lastScrollY.current = currentScrollY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Tutup mobile menu & dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        isMobileMenuOpen &&
        headerRef.current &&
        !headerRef.current.contains(target)
      ) {
        setIsMobileMenuOpen(false);
      }
      if (
        isGuideOpen &&
        guideRef.current &&
        !guideRef.current.contains(target)
      ) {
        setIsGuideOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isMobileMenuOpen, isGuideOpen]);

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(`${path}/`);

  const isGuideActive = GUIDE_LINKS.some((item) => isActive(item.href));

  const handleLogout = () => {
    clearAuth();
    setIsMobileMenuOpen(false);
    router.push("/");
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border-main/80 font-mono select-none transition-[transform,colors] duration-300 ease-in-out will-change-transform ${
        isHeaderVisible || isMobileMenuOpen
          ? "translate-y-0"
          : "-translate-y-full"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16 sm:h-20">
          {/* 1. BRAND LOGO */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <Logo size={36} />
            <div className="flex flex-col leading-none">
              <span className="font-sans font-black text-lg sm:text-xl tracking-tight text-foreground group-hover:text-brand-gold transition-colors whitespace-nowrap">
                KASTA<span className="text-brand-volt">BOLA</span>
                <span className="text-brand-muted font-normal text-xs">
                  .ID
                </span>
              </span>
              <span className="hidden sm:block text-[8px] text-brand-muted tracking-widest font-bold uppercase whitespace-nowrap mt-0.5">
                AUTHENTIC FOOTBALL ECOSYSTEM
              </span>
            </div>
          </Link>

          {/* 2. DESKTOP NAVIGATION (Mulai lg agar tablet tidak numpuk) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs font-bold shrink-0">
            <Link
              href="/eo"
              className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap ${
                isActive("/eo")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              EO
            </Link>

            <Link
              href="/events"
              className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap ${
                isActive("/events")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              EVENTS
            </Link>

            <Link
              href="/teams"
              className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap ${
                isActive("/teams")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              TIM
            </Link>

            <Link
              href="/pricing"
              className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap ${
                isActive("/pricing")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              HARGA
            </Link>

            {/* Dropdown Panduan: Tentang Kami, Cara Hitung, Tutorial */}
            <div ref={guideRef} className="relative">
              <button
                type="button"
                onClick={() => setIsGuideOpen((prev) => !prev)}
                className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap inline-flex items-center gap-1 cursor-pointer ${
                  isGuideActive || isGuideOpen
                    ? "text-brand-volt bg-brand-volt/10"
                    : "text-brand-muted hover:text-foreground hover:bg-subcard"
                }`}
              >
                <span>PANDUAN</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isGuideOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isGuideOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-border-main rounded-2xl p-2 shadow-2xl z-50 space-y-1">
                  {GUIDE_LINKS.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                          active
                            ? "bg-brand-volt/10 text-brand-volt"
                            : "hover:bg-subcard text-foreground"
                        }`}
                      >
                        {/* <Icon className="w-4 h-4 shrink-0 mt-0.5 text-brand-volt" /> */}
                        <div className="min-w-0">
                          <p className="text-xs font-black uppercase leading-tight">
                            {item.label}
                          </p>
                          <p className="text-[10px] font-normal text-brand-muted mt-0.5 leading-snug">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <AuthGate>
              <Link
                href="/dashboard"
                className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  isActive("/dashboard")
                    ? "text-brand-volt bg-brand-volt/10"
                    : "text-brand-muted hover:text-foreground hover:bg-subcard"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>DASHBOARD</span>
              </Link>
            </AuthGate>
          </nav>

          {/* 3. DESKTOP ACTION BUTTONS */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <ThemeToggle />

            <AuthGate requireAuth={false}>
              <Link
                href="/auth/login"
                className="bg-btn-volt-bg text-btn-volt-text text-xs font-black px-4 xl:px-5 py-2.5 rounded-xl uppercase tracking-wider hover:opacity-90 transition-all shadow-md shadow-brand-volt/10 flex items-center gap-1.5 whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                <span>MASUK / DAFTAR</span>
              </Link>
            </AuthGate>

            <AuthGate>
              <NotificationBellPopover />

              <Link
                href={`/p/${caps.user?.nickname}`}
                className="bg-subcard border border-border-main hover:border-brand-volt text-foreground text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {avatarUrl && !avatarError && (
                  <UserAvatar
                    src={avatarUrl}
                    alt={caps?.user?.nickname || "Avatar"}
                    sizeClassName="w-5 h-5"
                    iconClassName="w-3.5 h-3.5"
                  />
                )}
                <span className="max-w-[96px] xl:max-w-[120px] truncate">
                  {caps.user?.player?.nickname ||
                    caps.user?.nickname ||
                    "AKUN SAYA"}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Keluar Akun"
                className="p-2.5 rounded-xl border border-border-main bg-card text-brand-muted hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </AuthGate>
          </div>

          {/* 4. MOBILE & TABLET VIEW */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <AuthGate>
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`p-2.5 rounded-xl border transition-colors flex items-center justify-center ${
                  isActive("/dashboard")
                    ? "bg-brand-volt/10 text-brand-volt border-brand-volt/30"
                    : "bg-card text-brand-muted border-border-main hover:text-foreground"
                }`}
                aria-label="Dashboard"
              >
                <LayoutDashboard className="w-4 h-4" />
              </Link>
              <NotificationBellPopover />
            </AuthGate>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="text-brand-muted hover:text-foreground p-2 rounded-xl border border-border-main bg-card transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 5. MOBILE & TABLET MENU DRAWER */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-background border-b border-border-main px-4 pt-3 pb-6 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="flex flex-col space-y-1 text-xs font-bold">
            <AuthGate>
              <Link
                href={`/p/${caps?.user?.nickname}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="bg-subcard border border-border-main hover:border-brand-volt text-foreground text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-2 transition-colors mb-2"
              >
                {avatarUrl && !avatarError && (
                  <UserAvatar
                    src={avatarUrl}
                    alt={caps?.user?.nickname || "Avatar"}
                    sizeClassName="w-5 h-5"
                    iconClassName="w-3.5 h-3.5"
                  />
                )}
                <span className="truncate">
                  {caps?.user?.player?.nickname ||
                    caps?.user?.nickname ||
                    "AKUN SAYA"}
                </span>
              </Link>
            </AuthGate>

            <Link
              href="/eo"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-xl transition-colors ${
                isActive("/eo")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              EO
            </Link>
            <Link
              href="/events"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-xl transition-colors ${
                isActive("/events")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              EVENTS
            </Link>
            <Link
              href="/teams"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-xl transition-colors ${
                isActive("/teams")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              TIM
            </Link>
            <Link
              href="/pricing"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-xl transition-colors ${
                isActive("/pricing")
                  ? "text-brand-volt bg-brand-volt/10"
                  : "text-brand-muted hover:text-foreground hover:bg-subcard"
              }`}
            >
              HARGA
            </Link>

            {/* Section Panduan di Mobile */}
            <div className="pt-2 mt-2 border-t border-border-main/60 space-y-1">
              <span className="px-3 text-[10px] font-black text-brand-muted/80 uppercase tracking-widest block pb-1">
                PANDUAN
              </span>
              {GUIDE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`px-3 py-2.5 rounded-xl transition-colors flex items-center gap-2.5 ${
                      isActive(item.href)
                        ? "text-brand-volt bg-brand-volt/10"
                        : "text-brand-muted hover:text-foreground hover:bg-subcard"
                    }`}
                  >
                    {/* <Icon className="w-4 h-4 shrink-0" /> */}
                    <span className="uppercase">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 mt-2 border-t border-border-main/60 flex items-center justify-between px-3">
              <span className="text-[10px] font-black text-brand-muted uppercase tracking-widest">
                TEMA
              </span>
              <ThemeToggle />
            </div>
          </nav>

          <div className="pt-2 border-t border-border-main/80 space-y-2">
            <AuthGate requireAuth={false}>
              <Link
                href="/auth/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full bg-btn-volt-bg text-btn-volt-text text-xs font-black py-3 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
              >
                <User className="w-4 h-4 stroke-[3]" />
                <span>MASUK / DAFTAR AKUN</span>
              </Link>
            </AuthGate>

            <AuthGate>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-bold py-2.5 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>KELUAR ({caps.user?.nickname || caps.user?.email})</span>
              </button>
            </AuthGate>
          </div>
        </div>
      )}
    </header>
  );
}
