import Link from "next/link";
import Logo from "@/components/Logo";
import { MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative bg-background border-t border-border-main text-foreground font-sans select-none transition-colors">
      {/* Subtle Top Stadium Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-volt/50 to-transparent" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* 1. BRAND, TAGLINE & SOCIALS (6 COLS) */}
          <div className="md:col-span-6 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Logo size={34} />
              <div className="flex flex-col">
                <span className="font-sans font-black text-xl tracking-tight text-foreground group-hover:text-brand-volt transition-colors leading-none">
                  KASTA<span className="text-brand-volt">BOLA</span>
                  <span className="text-brand-muted font-normal text-xs">.ID</span>
                </span>
                <span className="text-[9px] text-brand-muted tracking-widest font-bold uppercase font-mono mt-0.5">
                  AUTHENTIC FOOTBALL ECOSYSTEM
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm font-mono text-brand-muted leading-relaxed max-w-md">
              Platform all-in-one sepak bola amatir: cari jadwal main bareng,
              turnamen FEO, statistik karier pemain &amp; tim, hingga tools
              operasional Event Organizer.
            </p>

            {/* SOCIAL & DIRECT CONTACT */}
            <div className="flex items-center gap-2 pt-1">
              <Link
                href="https://instagram.com/kastabola_"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Kastabola"
                className="w-9 h-9 bg-card border border-border-main rounded-xl flex items-center justify-center text-brand-muted hover:text-brand-volt hover:border-brand-volt/40 transition-all"
              >
                <svg
                  className="w-4 h-4 stroke-current fill-none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </Link>

              <Link
                href="https://x.com/kastabolaid"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X Twitter Kastabola"
                className="w-9 h-9 bg-card border border-border-main rounded-xl flex items-center justify-center text-brand-muted hover:text-brand-volt hover:border-brand-volt/40 transition-all"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Link>

              <Link
                href="https://youtube.com/@kasta_bola"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Kastabola"
                className="w-9 h-9 bg-card border border-border-main rounded-xl flex items-center justify-center text-brand-muted hover:text-brand-volt hover:border-brand-volt/40 transition-all"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.871.508 9.388.508 9.388.508s7.517 0 9.388-.508a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </Link>

              <Link
                href="https://wa.me/6287769675686"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Admin Kastabola"
                className="h-9 px-3 bg-card border border-border-main rounded-xl inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-muted hover:text-brand-volt hover:border-brand-volt/40 transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5 text-brand-volt" />
                <span>ADMIN WA</span>
              </Link>
            </div>
          </div>

          {/* 2. EKSPLORASI & KOMUNITAS (3 COLS) */}
          <div className="md:col-span-3 font-mono space-y-3.5 text-xs sm:text-sm">
            <h4 className="font-sans font-black text-xs tracking-widest text-brand-gold uppercase">
              Eksplorasi
            </h4>
            <ul className="space-y-2.5 text-brand-muted">
              <li>
                <Link
                  href="/events"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Jadwal Event &amp; Matchday
                </Link>
              </li>
              <li>
                <Link
                  href="/events?type=OPEN_MATCH"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Open Play (Slot Individu)
                </Link>
              </li>
              <li>
                <Link
                  href="/teams"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Jadwal Tim &amp; Sparing
                </Link>
              </li>
              <li>
                <Link
                  href="/eo"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Jadwal Event Organizer
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. PLATFORM, LEGAL & EO HUB (3 COLS) */}
          <div className="md:col-span-3 font-mono space-y-3.5 text-xs sm:text-sm">
            <h4 className="font-sans font-black text-xs tracking-widest text-foreground uppercase">
              Platform &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-brand-muted">
              <li>
                <Link
                  href="/pricing"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Harga &amp; Paket PPE
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Daftarkan Tim / EO Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Syarat &amp; Ketentuan
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-brand-volt transition-colors inline-flex items-center gap-1.5"
                >
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* COPYRIGHT & LEGAL BAR */}
      <div className="bg-card/50 border-t border-border-main/80 py-4 font-mono text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-brand-muted text-center sm:text-left">
          <div>
            &copy; {new Date().getFullYear()}{" "}
            <span className="font-bold text-foreground">Kastabola.id</span>. All
            Rights Reserved.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <Link
              href="/terms"
              className="hover:text-brand-volt transition-colors"
            >
              Syarat &amp; Ketentuan
            </Link>
            <span className="text-border-main">•</span>
            <Link
              href="/privacy"
              className="hover:text-brand-volt transition-colors"
            >
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}