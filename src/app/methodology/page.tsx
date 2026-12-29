import type { Metadata } from "next";
import Link from "next/link";
import FadeIn from "@/components/styles/FadeIn";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  ArrowRight,
  Award,
  BarChart3,
  Crown,
  GitBranch,
  Play,
  Scale,
  Shield,
  ShieldAlert,
  Target,
  Trophy,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Cara Hitung Klasemen & Statistik | KastaBola.id",
  description:
    "Transparansi penuh alur perhitungan klasemen, tie-breaker, MVP Index, dan leaderboard statistik pemain di KastaBola.id.",
};

const MATCH_FLOW = [
  {
    step: "01",
    title: "DRAFT & KONFIRMASI",
    desc: "EO mengatur jadwal (Round Robin / League + Knockout / Open Match) dan mengunci line up pemain sebelum kick-off.",
  },
  {
    step: "02",
    title: "PENCATATAN LIVE",
    desc: "Selama laga berlangsung, setiap gol, assist, save, block, dan kartu dicatat real-time melalui Match Engine atau Skor Cepat.",
  },
  {
    step: "03",
    title: "VALIDASI PELUIT AKHIR",
    desc: "Saat status laga menjadi FINISHED, sistem mengunci skor, menghitung poin menang/seri/kalah, dan memproses clean sheet.",
  },
  {
    step: "04",
    title: "REKAP OTOMATIS",
    desc: "Klasemen, MVP Index, dan Top Leaderboard langsung diperbarui secara otomatis dan tersimpan permanen di profil publik.",
  },
];

const STANDINGS_POINTS = [
  { label: "MENANG (W)", value: "+3 PTS", color: "text-emerald-500 dark:text-emerald-400" },
  { label: "SERI (D)", value: "+1 PTS", color: "text-brand-muted" },
  { label: "KALAH (L)", value: "0 PTS", color: "text-red-500 dark:text-red-400" },
];

const TIE_BREAKERS = [
  {
    order: "1",
    title: "TOTAL POIN (PTS)",
    desc: "Akumulasi poin dari seluruh pertandingan yang telah dimainkan.",
  },
  {
    order: "2",
    title: "SELISIH GOL (GD)",
    desc: "Gol Masuk (GF) dikurangi Gol Kebobolan (GA).",
  },
  {
    order: "3",
    title: "GOL MASUK (GF)",
    desc: "Tim dengan produktivitas gol lebih tinggi menempati peringkat atas.",
  },
  {
    order: "4",
    title: "HEAD-TO-HEAD",
    desc: "Khusus Team Mode, jika ketiga kriteria sebelumnya masih imbang.",
  },
];

const MVP_WEIGHTS = [
  {
    icon: Target,
    label: "GOL (GOAL)",
    points: "+5 PTS",
    badge: "bg-brand-volt/15 text-brand-volt border-brand-volt/30",
    note: "Kontribusi gol non-bunuh diri.",
  },
  {
    icon: Zap,
    label: "ASSIST",
    points: "+3 PTS",
    badge: "bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border-emerald-500/30",
    note: "Umpan berujung gol.",
  },
  {
    icon: Shield,
    label: "CLEAN SHEET (GK/DF)",
    points: "+3 PTS",
    badge: "bg-cyan-500/15 text-cyan-500 dark:text-cyan-400 border-cyan-500/30",
    note: "Khusus posisi GK & DF saat tim tidak kebobolan di laga FINISHED.",
  },
  {
    icon: Shield,
    label: "PENYELAMATAN (SAVE)",
    points: "+2 PTS",
    badge: "bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-500/30",
    note: "Tangkapan/tepis krusial kiper.",
  },
  {
    icon: ShieldAlert,
    label: "BLOCK / INTERCEPT",
    points: "+2 PTS",
    badge: "bg-purple-500/15 text-purple-500 dark:text-purple-400 border-purple-500/30",
    note: "Aksi bertahan pemain.",
  },
  {
    icon: Trophy,
    label: "KEMENANGAN TIM (W)",
    points: "+2 PTS",
    badge: "bg-brand-gold/15 text-brand-gold border-brand-gold/30",
    note: "Diberikan ke semua pemain di line up tim pemenang.",
  },
  {
    icon: Award,
    label: "KARTU KUNING (KK)",
    points: "-1 PTS",
    badge: "bg-amber-500/15 text-amber-500 border-amber-500/30",
    note: "Pengurangan poin sportivitas.",
  },
  {
    icon: Award,
    label: "GOL BUNUH DIRI (OG)",
    points: "-2 PTS",
    badge: "bg-orange-500/15 text-orange-500 border-orange-500/30",
    note: "Gol yang masuk ke gawang sendiri.",
  },
  {
    icon: Award,
    label: "KARTU MERAH (KM)",
    points: "-4 PTS",
    badge: "bg-red-500/15 text-red-500 border-red-500/30",
    note: "Pengurangan poin disiplin berat.",
  },
];

export default function MethodologyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans transition-colors">
      <Header />

      <main className="flex-grow relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
        {/* Tactical Pitch Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(var(--brand-volt) 1px, transparent 1px),
              linear-gradient(90deg, var(--brand-volt) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[760px] h-[320px] bg-brand-volt/10 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-24 right-10 w-[380px] h-[380px] bg-brand-gold/10 rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 space-y-16 sm:space-y-20">
          {/* HERO */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            {/* <span className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[10px] sm:text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
              <Scale className="w-3.5 h-3.5" />
              TRANSPARANSI ALGORITMA
            </span> */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.05]">
              CARA KASTABOLA MENGHITUNG{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-volt via-foreground to-brand-gold">
                KLASEMEN &amp; STATISTIK
              </span>
            </h1>
            <p className="text-xs sm:text-sm font-mono text-brand-muted leading-relaxed max-w-2xl mx-auto">
              Berlaku konsisten untuk <strong className="text-foreground">Team Mode</strong> maupun{" "}
              <strong className="text-foreground">Open Match (Tim Rompi)</strong>. Setiap angka dihitung otomatis dari data laga yang tercatat.
            </p>
          </div>

          {/* 1. ALUR DATA */}
          <FadeIn delay={100}>
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <GitBranch className="w-5 h-5 text-brand-volt shrink-0" />
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                  ALUR PROSES DATA PERTANDINGAN
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
                {MATCH_FLOW.map((item) => (
                  <div
                    key={item.step}
                    className="bg-card border border-border-main hover:border-brand-volt/40 rounded-3xl p-5 space-y-3 shadow-xl transition-colors"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-black text-xs">
                      {item.step}
                    </span>
                    <h3 className="font-black text-sm uppercase text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-xs text-brand-muted leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </FadeIn>

          {/* 2. KLASEMEN & TIE-BREAKER */}
          <FadeIn delay={200}>
            <section className="bg-card border border-border-main rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6">
              <div className="border-b border-border-main pb-4 space-y-1">
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                  <span>PERHITUNGAN KLASEMEN &amp; TIE-BREAKER</span>
                </h2>
                <p className="font-mono text-xs text-brand-muted">
                  Digunakan pada Fase Liga/Grup Team Mode dan Klasemen Tim Rompi Open Match.
                </p>
              </div>

              {/* <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
                {STANDINGS_POINTS.map((p) => (
                  <div
                    key={p.label}
                    className="bg-subcard border border-border-main rounded-2xl p-4 flex items-center justify-between"
                  >
                    <span className="font-bold text-xs text-foreground">
                      {p.label}
                    </span>
                    <span className={`font-black text-lg ${p.color}`}>
                      {p.value}
                    </span>
                  </div>
                ))}
              </div> */}

              <div className="space-y-3 font-mono">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-muted block">
                  URUTAN TIE-BREAKER (JIKA POIN SAMA):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {TIE_BREAKERS.map((tb) => (
                    <div
                      key={tb.order}
                      className="bg-subcard border border-border-main rounded-2xl p-4 space-y-1.5"
                    >
                      <span className="text-[10px] font-black text-brand-volt uppercase">
                        PRIORITAS #{tb.order}
                      </span>
                      <h3 className="font-black text-xs text-foreground uppercase">
                        {tb.title}
                      </h3>
                      <p className="text-[11px] text-brand-muted leading-relaxed">
                        {tb.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </FadeIn>

          {/* 3. MVP INDEX */}
          <FadeIn delay={300}>
            <section className="bg-card border border-border-main rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-main pb-4">
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                    <span>RUMUS MVP INDEX</span>
                  </h2>
                  <p className="font-mono text-xs text-brand-muted">
                    Skor minimum adalah <strong className="text-foreground">0 PTS</strong> (tidak pernah bernilai negatif).
                  </p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[10px] font-black uppercase">
                  BERBASIS EVENT TERVERIFIKASI
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono">
                {MVP_WEIGHTS.map((w) => {
                  const Icon = w.icon;
                  return (
                    <div
                      key={w.label}
                      className="bg-subcard border border-border-main rounded-2xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon className="w-4 h-4 text-brand-volt shrink-0" />
                          <span className="font-black text-[11px] text-foreground uppercase truncate">
                            {w.label}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-lg border text-[10px] font-black shrink-0 ${w.badge}`}
                        >
                          {w.points}
                        </span>
                      </div>
                      <p className="text-[11px] text-brand-muted leading-relaxed">
                        {w.note}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-brand-volt/5 border border-brand-volt/25 rounded-2xl p-4 font-mono text-[11px] text-foreground/90 leading-relaxed space-y-1">
                <p className="font-black text-brand-volt uppercase text-[10px] tracking-wider">
                  <BarChart3 className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
                  TIE-BREAKER MVP INDEX
                </p>
                <p className="text-brand-muted">
                  Jika dua pemain memiliki skor MVP sama: <strong className="text-foreground">Jumlah Menang (W)</strong> &gt;{" "}
                  <strong className="text-foreground">Kontribusi (Gol + Assist)</strong> &gt;{" "}
                  <strong className="text-foreground">Efisiensi Penampilan (lebih sedikit laga)</strong> &gt; Alfabet Nama.
                </p>
              </div>
            </section>
          </FadeIn>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 font-mono pt-2">
            {/* <Link
              href="/tutorials"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-btn-volt-bg text-btn-volt-text font-black text-xs px-8 py-4 rounded-2xl uppercase tracking-wider hover:opacity-90 transition-all shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>LIHAT VIDEO TUTORIAL</span>
            </Link> */}
            <Link
              href="/events"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-card border border-border-main hover:border-brand-volt/50 text-foreground font-bold text-xs px-8 py-4 rounded-2xl uppercase tracking-wider transition-all"
            >
              <span>JELAJAHI EVENT</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}