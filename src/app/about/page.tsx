// src/app/about/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import FadeIn from "@/components/styles/FadeIn";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  History,
  PlusCircle,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang Kami | KastaBola.id",
  description:
    "Mengenal KastaBola.id — ekosistem digital untuk Event Organizer, tim, dan komunitas sepak bola amatir dengan pencatatan jadwal, klasemen, dan statistik karier permanen.",
};

const PAIN_POINTS = [
  {
    icon: ClipboardList,
    tag: "01. REKAP MANUAL",
    title: "DATA PESERTA & PEMBAYARAN TERCECER",
    description:
      "Mendata tim atau pemain Open Play lewat copy-paste list WhatsApp, mengecek bukti transfer satu per satu, hingga slot mendadak batal menjelang kickoff.",
  },
  {
    icon: CalendarClock,
    tag: "02. JADWAL & KLASEMEN",
    title: "SUSUN BAGAN & HITUNG POIN MANUAL",
    description:
      "Mengatur jadwal round-robin, auto-drawing, selisih gol, dan update klasemen real-time di tengah riuhnya pinggir lapangan sangat rawan human error.",
  },
  {
    icon: AlertTriangle,
    tag: "03. DATA HILANG",
    title: "JEJAK PERTANDINGAN IKUT MENGUAP",
    description:
      "Setelah peluit panjang berbunyi, foto skor hanya tenggelam di grup chat. Tim dan pemain tidak punya arsip resmi atas performa, gol, maupun gelar yang diraih.",
  },
];

const ECOSYSTEM_PILLARS = [
  {
    tag: "UNTUK EVENT ORGANIZER (EO)",
    title: "OPERASIONAL EVENT OTOMATIS",
    points: [
      "Publikasi jadwal Fun Football, Sparing, hingga Turnamen/FEO secara terbuka.",
      "Manajemen pendaftaran tim & slot individu (Open List) yang terstruktur.",
      "Generator jadwal, Financial Matrix modal operasional, dan input skor live.",
    ],
  },
  {
    tag: "UNTUK TIM & KOMUNITAS",
    title: "IDENTITAS TIM & AKSES SPARING",
    points: [
      "Profil tim terverifikasi lengkap dengan daftar skuad dan kapten.",
      "Temukan jadwal sparring atau turnamen terdekat sesuai level permainan.",
      "Bangun reputasi dan rekam jejak kemenangan tim dari waktu ke waktu.",
    ],
  },
  {
    tag: "UNTUK PEMAIN INDIVIDU",
    title: "KARIER AMATIR LAYAKNYA PRO",
    points: [
      "Gabung sesi Open Play tanpa harus menunggu satu tim penuh terkumpul.",
      "Setiap menit bermain, gol, assist, dan status MVP tercatat ke akun pribadi.",
      "Player Card digital yang bisa dibagikan ke komunitas sepak bola lokal.",
    ],
  },
];

const END_RESULTS = [
  {
    icon: History,
    tag: "RIWAYAT EVENT",
    badge: "ARSIP DIGITAL",
    title: "RIWAYAT TURNAMEN & MATCHDAY",
    description:
      "Setiap event yang diselenggarakan EO maupun diikuti peserta tersimpan rapi—mulai dari bagan, hasil tiap laga, hingga daftar juara.",
  },
  {
    icon: ShieldCheck,
    tag: "REKAM JEJAK TIM",
    badge: null,
    title: "PORTOFOLIO PERFORMA TIM",
    description:
      "Catatan menang-seri-kalah, produktivitas gol, line up skuad, dan riwayat partisipasi tim tersaji transparan sebagai bukti jam terbang.",
  },
  {
    icon: BarChart3,
    tag: "STATISTIK PEMAIN",
    badge: "PLAYER CARD",
    title: "STATISTIK KARIER INDIVIDU",
    description:
      "Jumlah penampilan (caps), koleksi gol, assist, kartu, hingga gelar MVP terakumulasi otomatis di profil pemain setelah peluit akhir.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans transition-colors">
      <Header />

      <main className="flex-grow">
        {/* 1. HERO SECTION */}
        <section className="relative bg-background pt-20 pb-15 md:pt-28 md:pb-20 overflow-hidden border-b border-border-main">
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
            <FadeIn delay={200}>
              <h1 className="font-black text-4xl sm:text-6xl md:text-7xl uppercase leading-none tracking-tight text-foreground max-w-5xl mx-auto">
                DARI PINGGIR LAPANGAN MENUJU{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                  EKOSISTEM SEPAK BOLA TERUKUR
                </span>
                .
              </h1>
            </FadeIn>

            <FadeIn delay={300}>
              <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-foreground font-mono leading-relaxed">
                KastaBola.id lahir dari keresahan nyata di lapangan mini soccer
                dan sepak bola amatir yang dimana Penyelenggara (EO) kewalahan mengurus teknis secara
                manual, serta komunitas yang kehilangan jejak sejarah
                pertandingannya setelah laga usai.
              </p>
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
          </div>
        </section>

        {/* 2. MASALAH UTAMA EO & KOMUNITAS */}
        <FadeIn>
          <section className="bg-background py-20 border-b border-border-main">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
              <div className="text-center space-y-5 sm:space-y-6 max-w-2xl mx-auto">
                <h2 className="text-3xl sm:text-5xl font-black uppercase text-foreground tracking-tight leading-tight">
                  MASALAH KLASIK EO &amp; KOMUNITAS
                </h2>
                <p className="font-mono text-[14px] sm:text-[16px] text-foreground leading-relaxed">
                  Antusiasme sepak bola amatir terus tumbuh, tetapi proses
                  pengelolaannya masih terjebak cara konvensional yang menyita
                  waktu dan energi.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                {PAIN_POINTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.tag}
                      className="bg-card border border-border-main hover:border-brand-gold/50 rounded-3xl p-6 space-y-4 relative overflow-hidden transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl text-brand-gold border border-brand-gold/20 flex items-center justify-center">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-brand-gold text-[10px] font-bold uppercase tracking-widest">
                          {item.tag}
                        </span>
                      </div>

                      <h3 className="text-lg font-black text-foreground uppercase group-hover:text-brand-gold transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-brand-muted leading-relaxed text-[14px] sm:text-[16px]">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </FadeIn>

        {/* 3. SOLUSI EKOSISTEM (EO, TIM, PEMAIN) */}
        <FadeIn>
          <section className="relative bg-background py-20 border-b border-border-main overflow-hidden">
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

            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12 relative z-10">
              <div className="text-center space-y-5 sm:space-y-6 max-w-2xl mx-auto">
                <h2 className="text-3xl sm:text-5xl font-black uppercase text-foreground tracking-tight leading-tight">
                  SATU EKOSISTEM TERINTEGRASI
                </h2>
                <p className="font-mono text-[14px] sm:text-[16px] text-foreground leading-relaxed">
                  KastaBola dirancang bukan sekadar alat bantu panitia, melainkan
                  ruang tumbuh bersama bagi EO, tim, dan pemain individu dalam
                  satu alur.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {ECOSYSTEM_PILLARS.map((pillar) => (
                  <div
                    key={pillar.tag}
                    className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-6 space-y-4 relative overflow-hidden group transition-all"
                  >
                    <div className="inline-flex items-center gap-1.5 text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest">
                      <Users className="w-3.5 h-3.5" />
                      <span>{pillar.tag}</span>
                    </div>

                    <h3 className="text-xl font-black uppercase text-foreground group-hover:text-brand-volt transition-colors">
                      {pillar.title}
                    </h3>

                    <ul className="space-y-3 pt-1 font-mono">
                      {pillar.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-brand-muted leading-relaxed text-[14px] sm:text-[15px]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-brand-volt shrink-0 mt-1" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </FadeIn>

        {/* 4. END RESULT: RIWAYAT EVENT, TIM & STATISTIK */}
        <FadeIn>
          <section className="bg-background py-20 border-b border-border-main">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
              <div className="text-center space-y-5 sm:space-y-6 max-w-2xl mx-auto">
                <h2 className="text-3xl sm:text-5xl font-black uppercase text-foreground tracking-tight leading-tight">
                  HASIL NYATA SETELAH PELUIT AKHIR
                </h2>
                <p className="font-mono text-[14px] sm:text-[16px] text-foreground leading-relaxed">
                  Ketika event berakhir, baik EO maupun peserta sama-sama
                  membawa pulang rekam jejak digital yang kredibel dan permanen.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                {END_RESULTS.map((result) => {
                  const Icon = result.icon;
                  return (
                    <div
                      key={result.tag}
                      className="bg-card border border-border-main hover:border-brand-volt/50 rounded-3xl p-6 space-y-4 relative overflow-hidden transition-all group"
                    >
                      {result.badge && (
                        <div className="absolute top-3 right-3 bg-btn-volt-bg text-btn-volt-text text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase">
                          {result.badge}
                        </div>
                      )}

                      <div className="w-12 h-12 rounded-2xl text-brand-volt border border-brand-volt/20 flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>

                      <div className="text-brand-volt text-[10px] font-bold uppercase tracking-widest">
                        {result.tag}
                      </div>

                      <h3 className="text-lg font-black text-foreground uppercase transition-colors">
                        {result.title}
                      </h3>

                      <p className="text-brand-muted leading-relaxed text-[14px] sm:text-[16px]">
                        {result.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </FadeIn>

        {/* 5. CTA SECTION */}
        <section className="bg-card py-20 md:py-24 border-t border-border-main text-center relative overflow-hidden select-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-volt/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 relative z-10">
            <h2 className="font-black text-3xl sm:text-5xl md:text-6xl text-foreground uppercase tracking-tight leading-tight">
              SIAP NAIK KASTA <br className="hidden sm:inline" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-hero-grad-from via-hero-grad-via to-hero-grad-to">
                BERSAMA KOMUNITASMU?
              </span>
            </h2>

            <p className="font-mono text-[14px] sm:text-[16px] text-brand-muted max-w-xl mx-auto leading-relaxed">
              Daftarkan profil EO atau komunitas kamu sekarang dan klaim{" "}
              <span className="text-brand-volt font-bold">
                Free Trial (PPE Matchday)
              </span>{" "}
              untuk mengelola event, klasemen, dan statistik tim secara
              otomatis!
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 font-mono">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-black text-xs sm:text-sm px-8 sm:px-10 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all duration-300 shadow-xl shadow-brand-volt/10 active:scale-[0.99] cursor-pointer"
              >
                <span>KLAIM FREE TRIAL SEKARANG ➔</span>
              </Link>

              <Link
                href="/eo"
                className="w-full sm:w-auto bg-background border border-border-main hover:border-brand-volt/50 text-foreground font-bold text-xs sm:text-sm px-8 py-4 rounded-2xl uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
              >
                <span>LIHAT DIREKTORI EO</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}