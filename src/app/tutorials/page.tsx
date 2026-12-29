"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import FadeIn from "@/components/styles/FadeIn";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowRight, Clock, Play, PlayCircle, Sparkles } from "lucide-react";

type TutorialCategory = "ALL" | "EO" | "MATCH_ENGINE" | "OPEN_MATCH" | "TEAM";

export interface TutorialVideoItem {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  category: Exclude<TutorialCategory, "ALL">;
  duration: string;
  isFeatured?: boolean;
}

// Kedepannya tinggal ganti data statik ini dengan fetch dari tabel database
const TUTORIAL_VIDEOS: TutorialVideoItem[] = [
  {
    id: "tut-1",
    title: "Cara Membuat Event & Publikasi Jadwal (EO Hub)",
    description:
      "Panduan lengkap membuat event baru, mengatur durasi sewa lapangan, format liga/gugur, dan mempublikasikan jadwal ke publik.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    category: "EO",
    duration: "04:20",
    isFeatured: true,
  },
  {
    id: "tut-2",
    title: "Menggunakan Match Engine di Pinggir Lapangan",
    description:
      "Cara mencatat gol, assist, save kiper, block, kartu kuning/merah secara live agar statistik dan MVP otomatis terhitung.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    category: "MATCH_ENGINE",
    duration: "05:10",
  },
  {
    id: "tut-3",
    title: "Panduan Open Match: Acak Tim Rompi & Quick Match",
    description:
      "Cara membagi pemain terkonfirmasi ke tim rompi secara merata (termasuk kiper), rename tim, dan generate jadwal Mini-FEO.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    category: "OPEN_MATCH",
    duration: "03:45",
  },
  {
    id: "tut-4",
    title: "Mendaftarkan Tim, Logo & Line Up Pemain",
    description:
      "Langkah mudah membuat profil tim resmi, mengundang roster, dan membagikan link publik tim maupun FUT Style Player Card.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    category: "TEAM",
    duration: "03:15",
  },
];

const CATEGORY_LABELS: { key: TutorialCategory; label: string }[] = [
  { key: "ALL", label: "SEMUA" },
  { key: "EO", label: "EVENT ORGANIZER" },
  { key: "OPEN_MATCH", label: "OPEN MATCH" },
  { key: "MATCH_ENGINE", label: "MATCH ENGINE" },
  { key: "TEAM", label: "TIM & PEMAIN" },
];

function extractYoutubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").trim() || null;
    }
    if (parsed.searchParams.get("v")) {
      return parsed.searchParams.get("v");
    }
    const embedMatch = parsed.pathname.match(/\/embed\/([^/?]+)/);
    return embedMatch?.[1] ?? null;
  } catch {
    return null;
  }
}

export default function TutorialsPage() {
  const [activeCategory, setActiveCategory] = useState<TutorialCategory>("ALL");
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    TUTORIAL_VIDEOS[0]?.id ?? "",
  );

  const filteredVideos = useMemo(() => {
    if (activeCategory === "ALL") return TUTORIAL_VIDEOS;
    return TUTORIAL_VIDEOS.filter((v) => v.category === activeCategory);
  }, [activeCategory]);

  const activeVideo =
    TUTORIAL_VIDEOS.find((v) => v.id === selectedVideoId) ??
    filteredVideos[0] ??
    TUTORIAL_VIDEOS[0];

  const activeYoutubeId = activeVideo
    ? extractYoutubeId(activeVideo.youtubeUrl)
    : null;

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

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-10 sm:space-y-12">
          {/* HEADER */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[10px] sm:text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
              <PlayCircle className="w-3.5 h-3.5" />
              PUSAT PANDUAN VIDEO
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.05]">
              TUTORIAL{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-volt via-foreground to-brand-gold">
                KASTABOLA.ID
              </span>
            </h1>
            <p className="text-xs sm:text-sm font-mono text-brand-muted leading-relaxed max-w-2xl mx-auto">
              Pelajari cara menggunakan EO Hub, Open Match, Match Engine, hingga
              manajemen tim langsung dari video panduan di bawah ini.
            </p>
          </div>

          {/* PLAYER UTAMA */}
          {activeVideo && (
            <FadeIn delay={100}>
              <div className="bg-card border border-border-main rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-border-main">
                  {activeYoutubeId ? (
                    <iframe
                      key={activeYoutubeId}
                      src={`https://www.youtube.com/embed/${activeYoutubeId}?rel=0`}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs text-brand-muted">
                      URL YouTube tidak valid.
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-1">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap font-mono">
                      <span className="px-2.5 py-0.5 rounded-md bg-brand-volt/15 border border-brand-volt/30 text-brand-volt text-[10px] font-black uppercase">
                        {CATEGORY_LABELS.find(
                          (c) => c.key === activeVideo.category,
                        )?.label ?? activeVideo.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-muted">
                        <Clock className="w-3 h-3" />
                        {activeVideo.duration}
                      </span>
                      {activeVideo.isFeatured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-gold/15 border border-brand-gold/30 text-brand-gold text-[10px] font-black uppercase">
                          <Sparkles className="w-3 h-3" />
                          REKOMENDASI
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg sm:text-2xl font-black uppercase text-foreground">
                      {activeVideo.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-mono text-brand-muted leading-relaxed max-w-3xl">
                      {activeVideo.description}
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}

          {/* FILTER KATEGORI */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 font-mono">
            {CATEGORY_LABELS.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-4 py-2 rounded-xl border text-[10px] sm:text-xs font-black uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-btn-volt-bg text-btn-volt-text border-brand-volt"
                      : "bg-card border-border-main text-brand-muted hover:text-foreground hover:border-brand-volt/40"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* GRID DAFTAR VIDEO */}
          <FadeIn delay={200}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 font-mono">
              {filteredVideos.map((video) => {
                const ytId = extractYoutubeId(video.youtubeUrl);
                const isPlaying = activeVideo?.id === video.id;
                const thumbUrl = ytId
                  ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
                  : null;

                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => {
                      setSelectedVideoId(video.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`text-left bg-card rounded-3xl overflow-hidden border transition-all group flex flex-col cursor-pointer shadow-xl ${
                      isPlaying
                        ? "border-brand-volt ring-1 ring-brand-volt/30"
                        : "border-border-main hover:border-brand-volt/50"
                    }`}
                  >
                    <div className="relative aspect-video w-full bg-subcard overflow-hidden">
                      {thumbUrl && (
                        <img
                          src={thumbUrl}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span
                          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
                            isPlaying
                              ? "bg-brand-volt text-btn-volt-text"
                              : "bg-black/70 text-white border border-white/25"
                          }`}
                        >
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </div>
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold tabular-nums">
                        {video.duration}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-black text-brand-volt uppercase tracking-wider">
                          {CATEGORY_LABELS.find(
                            (c) => c.key === video.category,
                          )?.label ?? video.category}
                        </span>
                        <h3 className="font-black text-sm text-foreground uppercase leading-snug group-hover:text-brand-volt transition-colors line-clamp-2">
                          {video.title}
                        </h3>
                        <p className="text-[11px] text-brand-muted leading-relaxed line-clamp-2">
                          {video.description}
                        </p>
                      </div>

                      {isPlaying && (
                        <span className="pt-2 text-[10px] font-black text-brand-volt uppercase tracking-wider inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-brand-volt animate-pulse" />
                          SEDANG DIPUTAR
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </FadeIn>

          {/* FOOTER CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 font-mono pt-4">
            <Link
              href="/methodology"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-card border border-border-main hover:border-brand-volt/50 text-foreground font-bold text-xs px-8 py-4 rounded-2xl uppercase tracking-wider transition-all"
            >
              <span>CARA HITUNG KLASEMEN &amp; MVP</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}