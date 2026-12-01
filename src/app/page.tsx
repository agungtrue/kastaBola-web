// src/app/page.tsx
import Link from "next/link";
import FadeIn from "@/components/styles/FadeIn";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  Share2,
  Clock,
  Sparkles,
  ShieldAlert,
  Camera,
  Droplets,
  Search,
  PlusCircle,
  Coins,
  Trophy,
  ArrowRight,
  Shield,
  MessageCircle,
  Zap,
  CheckCircle2,
  CalendarPlus,
  Swords,
} from "lucide-react";
import { HomeLiveEventsSection } from "@/features/events/components/HomeLiveEventsSection";
import { HomeEventsSearchBar } from "@/features/events/components/HomeEventsSearchBar";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans transition-colors">
      <Header />

      <main className="flex-grow">
        {/* 1. HERO SECTION */}
        <section className="relative bg-background pt-20 pb-15 md:pt-28 md:pb-20 overflow-hidden border-b border-border-main">
          {/* Efek Grid Lapangan */}
          {/* <div
            className="absolute inset-0 opacity-20 dark:opacity-10 pointer-events-none transition-opacity"
            style={{
              backgroundImage: `linear-gradient(var(--brand-volt) 1px, transparent 1px), linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)`,
              backgroundSize: "50px 50px",
            }}
          /> */}

          <div
            className="absolute inset-0 opacity-20 dark:opacity-20 pointer-events-none transition-opacity bg-cover bg-center"
            style={{
              backgroundImage: `
    url('/banner_lap_4.jpg'), 
    linear-gradient(var(--brand-volt) 1px, transparent 1px), 
    linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)
  `,
              backgroundSize: "cover, 50px 50px, 50px 50px",
              backgroundPosition: "center, 0 0, 0 0",
              filter: "saturate(1.6) brightness(1.15)",
            }}
          />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-8">
            {/* <FadeIn delay={100}>
              <div className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/20 px-4 py-1.5 rounded-full font-mono text-xs text-brand-volt uppercase font-bold tracking-wider">
                OFFICIAL COMMUNITY &
                AUTHENTIC FOOTBALL PORTAL
              </div>
            </FadeIn> */}

            <FadeIn delay={200}>
              <h1 className="font-black text-5xl sm:text-7xl md:text-8xl uppercase leading-none tracking-tight text-foreground max-w-5xl mx-auto">
                PORTAL UTAMA{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                  KOMUNITAS & EVENT SEPAK BOLA
                </span>
                .
              </h1>
            </FadeIn>

            <FadeIn delay={300}>
              <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-foreground font-mono leading-relaxed">
                Ekosistem digital all-in-one! Dari main bareng, entertainment,
                tools Event Organizer, hingga pencatatan statistik karier tim &
                pemain.
              </p>
            </FadeIn>

            <FadeIn>
              <div className="space-y-12 py-12">
                {/* 3 PILLAR CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                  <div className="bg-card border border-border-main hover:border-brand-gold/50 rounded-3xl p-6 space-y-4 relative overflow-hidden group transition-all">
                    <div className="text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest">
                      EVENT & MATCH ENGINE
                    </div>
                    <h3 className="text-xl font-black uppercase text-foreground group-hover:text-brand-gold transition-colors">
                      TOOLS PARTNER EVENT
                    </h3>
                    <p className="font-mono text-brand-muted leading-relaxed">
                      Dashboard untuk Organizer. kelola pendaftaran Open List,
                      turnamen FEO, draft tim, Match Engine, hasil pertandingan
                      serta transparansi finansial untuk EO.
                    </p>
                  </div>

                  <div className="bg-card border border-border-main hover:border-brand-gold/50 rounded-3xl p-6 space-y-4 relative overflow-hidden group transition-all">
                    <div className="text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest">
                      COMMUNITY
                    </div>
                    <h3 className="text-xl font-black uppercase text-foreground group-hover:text-brand-gold transition-colors">
                      KOMUNITAS & OPEN LIST
                    </h3>
                    <p className="font-mono text-brand-muted leading-relaxed">
                      Jelajah slot Open Play perorangan, cari lawan tanding tim,
                      dan bangun jaringan komunitas sepak bola lokal di kota
                      kamu.
                    </p>
                  </div>

                  <div className="bg-card border border-border-main hover:border-brand-gold/50 rounded-3xl p-6 space-y-4 relative overflow-hidden group transition-all">
                    <div className="text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest">
                      CAREER STATS
                    </div>
                    <h3 className="text-xl font-black uppercase text-foreground group-hover:text-brand-gold transition-colors">
                      STATISTIK TIM & PEMAIN
                    </h3>
                    <p className="font-mono text-brand-muted leading-relaxed">
                      Bangun Player Card digital kamu. Catat goal, assist,
                      status MVP, line up team dan riwayat pertandingan secara
                      real-time ala pemain profesional.
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* DUAL CTA BUTTONS */}
            <FadeIn delay={400}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 font-mono">
                <Link
                  href="/events"
                  className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black text-xs sm:text-sm px-8 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all duration-300 shadow-xl shadow-brand-volt/10 flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4 stroke-[3]" />
                  <span>Jelajahi Semua Event</span>
                </Link>

                <Link
                  href="/dashboard/eo"
                  className="w-full sm:w-auto bg-card border border-border-main hover:border-brand-volt/50 text-foreground font-bold text-xs sm:text-sm px-8 py-4 rounded-2xl uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-4 h-4 text-brand-volt" />
                  <span>Buat Event / EO Hub</span>
                </Link>
              </div>
            </FadeIn>

            {/* QUICK SEARCH WIDGET */}
            <FadeIn delay={500}>
              {/* <HeroSearchWidget /> */}
              <HomeEventsSearchBar />
            </FadeIn>
          </div>
        </section>

        {/* 2. LIVE EVENT FEED */}
        <HomeLiveEventsSection />

        {/* 3. VALUE PROP SECTION */}
        <FadeIn>
          <section
            id="event-section"
            className="bg-background py-20 border-t border-b border-border-main"
          >
            <div
              className="absolute inset-0 opacity-10 dark:opacity-10 pointer-events-none transition-opacity bg-cover bg-center"
              style={{
                backgroundColor: "rgba(11, 14, 17, 0.6)",
                backgroundImage: `
    url('/banner_lap_1.jpg'), 
    linear-gradient(var(--brand-volt) 1px, transparent 1px), 
    linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)
  `,
                backgroundSize: "cover, 50px 50px, 50px 50px",
                backgroundPosition: "center, 0 0, 0 0",
                filter: "saturate(1.6) brightness(1.15)",
              }}
            />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
              <div className="text-center space-y-5 sm:space-y-6 max-w-2xl mx-auto">
                {/* <div>
                  <span className="inline-flex items-center gap-2 text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest bg-brand-volt/10 border border-brand-volt/20 px-4 py-1.5 rounded-full">
                    FITUR ORGANIZER & KOMUNITAS
                  </span>
                </div> */}

                <h2 className="text-3xl sm:text-5xl font-black uppercase text-foreground tracking-tight leading-tight sm:leading-tight">
                  KELOLA EVENT TANPA RUGI OPERASIONAL
                </h2>

                <p className="font-mono text-[14px] sm:text-[16px] text-foreground leading-relaxed sm:leading-relaxed">
                  Kastabola mengoptimalkan performa EO dengan transparansi modal
                  operasional (Financial Matrix) dan alat bantu digital bagi
                  official di pinggir lapangan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                <div className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-6 space-y-4 relative overflow-hidden transition-all group">
                  <div className="w-12 h-12 rounded-2xl text-brand-volt border border-brand-volt/20 flex items-center justify-center">
                    <CalendarPlus className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-foreground uppercase transition-colors">
                    EVENT CREATION ENGINE
                  </h3>
                  <p className="text-brand-muted leading-relaxed text-[14px] sm:text-[16px]">
                    Kemudahan penuh bagi EO untuk menentukan mode event/FEO,
                    pengundian tim (
                    <span className="text-foreground font-bold">
                      auto-drawing
                    </span>
                    ), hingga penyusunan jadwal pertandingan otomatis yang
                    terintegrasi langsung ke sistem.
                  </p>
                </div>

                <div className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-6 space-y-4 relative overflow-hidden transition-all group">
                  <div className="w-12 h-12 rounded-2xl text-brand-volt border border-brand-volt/20 flex items-center justify-center">
                    <Coins className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-foreground uppercase transition-colors">
                    FINANCIAL MATRIX ENGINE
                  </h3>
                  <p className="text-brand-muted leading-relaxed text-[14px] sm:text-[16px]">
                    Kalkulasi otomatis Gross Omset vs Biaya Operasional (Sewa
                    Lapangan, Honor Wasit, Media, Air Minum) untuk proyeksi{" "}
                    <span className="text-foreground font-bold">
                      Keuntungan Bersih EO (Net Profit)
                    </span>{" "}
                    secara presisi.
                  </p>
                </div>

                <div className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-6 space-y-4 relative overflow-hidden transition-all group">
                  <div className="absolute top-3 right-3 bg-btn-volt-bg text-btn-volt-text text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase">
                    Fitur Unggulan
                  </div>
                  <div className="w-12 h-12 rounded-2xl text-brand-volt border border-brand-volt/20 flex items-center justify-center">
                    <Swords className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-foreground uppercase transition-colors">
                    LIVE MATCH ENGINE
                  </h3>
                  <p className="text-brand-muted leading-relaxed text-[14px] sm:text-[16px]">
                    Fitur khusus wasit & official matchday untuk mencatat{" "}
                    <span className="text-foreground font-bold">
                      skor real-time, statistik gol, assist, kartu, hingga penentuan MVP
                    </span>
                    {' '}secara langsung yang tersinkronisasi
                    ke Tim & Pemain.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* 4. CTA SECTION */}
        <section className="bg-card py-20 md:py-24 border-t border-border-main text-center relative overflow-hidden select-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-volt/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 relative z-10">
            {/* <div className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[10px] sm:text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-brand-volt animate-pulse" />
              KLAIM FREE TRIAL PPE MATCHDAY
            </div> */}

            <h2 className="font-black text-3xl sm:text-5xl md:text-6xl text-foreground uppercase tracking-tight leading-tight">
              SIAP MENJADI PARTNER <br className="hidden sm:inline" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                EO KASTABOLA?
              </span>
            </h2>

            <p className="font-mono text-[14px] sm:text-[16px] text-brand-muted max-w-xl mx-auto leading-relaxed">
              Daftarkan profil EO atau komunitas kamu sekarang dan klaim{" "}
              <span className="text-brand-volt font-bold">
                Free Trial 24 Jam (PPE Engine)
              </span>{" "}
              untuk mencoba sistem live score, pencatatan statistik otomatis,
              dan kalkulator finansial di event pertama kamu!
            </p>

            <div className="pt-2">
              <Link
                href="/dashboard/organizers"
                className="inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-mono font-black text-xs sm:text-sm px-8 sm:px-10 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all duration-300 shadow-xl shadow-brand-volt/10 active:scale-[0.99] cursor-pointer"
              >
                <span>KLAIM FREE TRIAL 24 JAM ➔</span>
              </Link>
            </div>

            {/* <p className="font-mono text-[10px] text-brand-muted uppercase tracking-widest pt-2">
              AUTHENTIC FOOTBALL ECOSYSTEM
            </p> */}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
