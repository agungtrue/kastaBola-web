'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/Logo';
import { ThemeToggle } from "@/components/ThemeToggle";
import { MusicToggle } from "@/components/MusicToggle";
import { PlusCircle, Menu, X, User, Shield, Sparkles } from 'lucide-react';

export default function HeaderSimply() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Helper untuk menentukan status menu aktif
  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border-main/80 font-mono select-none transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* 1. BRAND LOGO */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <Logo size={36} />
            <div className="flex flex-col">
              <span className="font-sans font-black text-lg sm:text-xl tracking-tight text-foreground group-hover:text-brand-gold transition-colors leading-none">
                KASTA<span className="text-brand-volt">BOLA</span>
                <span className="text-brand-muted font-normal text-xs">.ID</span>
              </span>
              <span className="text-[7px] sm:text-[8px] md:text-[9px] text-brand-muted tracking-widest font-bold uppercase">
                AUTHENTIC FOOTBALL ECOSYSTEM
              </span>
            </div>
          </Link>

          {/* 2. DESKTOP NAVIGATION (DUAL INTENT) */}
          {/* <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-xs font-bold">
            <Link
              href="#live-events"
              className={`px-3 py-2 rounded-xl transition-colors ${
                isActive('#live-events')
                  ? 'text-brand-volt bg-brand-volt/10'
                  : 'text-brand-muted hover:text-foreground hover:bg-subcard'
              }`}
            >
              EVENTS
            </Link>

            <Link
              href="#event-section"
              className={`px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 ${
                isActive('/organizers/events/public')
                  ? 'text-brand-volt bg-brand-volt/10'
                  : 'text-brand-muted hover:text-foreground hover:bg-subcard'
              }`}
            >
              EO ENGINE
            </Link>

            <Link
              href="/pricing"
              className={`px-3 py-2 rounded-xl transition-colors text-brand-muted hover:text-brand-volt flex items-center gap-1 ${
                isActive('/dashboard/organizers') ? 'text-brand-volt' : ''
              }`}
            >
              <span>HARGA</span>
            </Link>
          </nav> */}

          {/* 3. DESKTOP ACTION BUTTONS */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <MusicToggle src="/audio/The_Final_Tunnel_Walk.mp3" />
            {/* <MusicToggle src="/audio/Throne_of_the_Arena.mp3" /> */}
          </div>

          {/* 4. MOBILE HAMBURGER TOGGLE */}
          <div className="flex md:hidden items-center gap-2">

            <MusicToggle src="/audio/The_Final_Tunnel_Walk.mp3" />
            <ThemeToggle />

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-brand-muted hover:text-foreground p-2 rounded-xl border border-border-main bg-card transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* 5. MOBILE MENU DRAWER */}
     {isMobileMenuOpen && (
        <div className="md:hidden bg-background border-b border-border-main px-4 pt-3 pb-6 space-y-3 animate-fade-in">
          <nav className="flex flex-col space-y-1 text-xs font-bold">
           <Link
              href="/eo"
              className={`px-3 py-2 rounded-xl transition-colors ${
                isActive('#live-events')
                  ? 'text-brand-volt bg-brand-volt/10'
                  : 'text-brand-muted hover:text-foreground hover:bg-subcard'
              }`}
            >
              EO
            </Link>
            <Link
              href="/events"
              className={`px-3 py-2 rounded-xl transition-colors ${
                isActive('#live-events')
                  ? 'text-brand-volt bg-brand-volt/10'
                  : 'text-brand-muted hover:text-foreground hover:bg-subcard'
              }`}
            >
              EVENTS
            </Link>
            <Link
              href="/teams"
              className={`px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 ${
                isActive('/organizers/events/public')
                  ? 'text-brand-volt bg-brand-volt/10'
                  : 'text-brand-muted hover:text-foreground hover:bg-subcard'
              }`}
            >
              TIM
            </Link>
            <Link
              href="/pricing"
              className={`px-3 py-2 rounded-xl transition-colors text-brand-muted hover:text-brand-volt flex items-center gap-1 ${
                isActive('/dashboard/organizers') ? 'text-brand-volt' : ''
              }`}
            >
              <span>HARGA</span>
            </Link>
          </nav>

          <div className="pt-2 border-t border-border-main/80">
            <Link
              href="/auth/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full bg-btn-volt-bg text-btn-volt-text text-xs font-black py-3 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
            >
              <User className="w-4 h-4 stroke-[3]" />
              <span>MASUK / DAFTAR AKUN</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}