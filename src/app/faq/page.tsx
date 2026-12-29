"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import FadeIn from "@/components/styles/FadeIn";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  MessageSquare,
  Scale,
  Search,
} from "lucide-react";

type FaqCategory = "ALL" | "PAKET" | "EVENT" | "STATISTIK" | "AKUN";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "ALL">;
  question: string;
  answer: string;
}

const CATEGORIES: { key: FaqCategory; label: string }[] = [
  { key: "ALL", label: "SEMUA" },
  { key: "PAKET", label: "PAKET & HARGA" },
  { key: "EVENT", label: "EVENT & MODE" },
  { key: "STATISTIK", label: "STATISTIK & MVP" },
  { key: "AKUN", label: "AKUN & PROFIL" },
];

const FAQ_ITEMS: FaqItem[] = [
  // ==================== PAKET & HARGA ====================
  {
    id: "paket-1",
    category: "PAKET",
    question: "Apa bedanya paket Free, PPE Matchday, dan Kasta Plus?",
    answer:
      "Paket Free (IDR 0 selamanya) memberi akses penuh untuk membuat tim, atur line up, halaman profil publik, dan menerbitkan event dasar. PPE Matchday (Pay Per Event) cocok untuk event sesekali dengan akses sistem Match Engine, klasemen otomatis, dan statistik live selama 24 jam. Kasta Plus (Monthly Pass 30 hari) ditujukan bagi EO atau komunitas rutin karena lebih hemat dengan kuota Premium Event bulanan.",
  },
  {
    id: "paket-2",
    category: "PAKET",
    question: "Apakah Kasta Pro sudah termasuk wasit atau hanya official pencatat statistik?",
    answer:
      "Kasta Pro berfokus pada layanan Official & Asisten Lapangan resmi KastaBola untuk mengelola operasional jadwal, line up, skor live, serta pencatatan statistik individu (gol, assist, save, block, kartu) dari pinggir lapangan. Wasit pertandingan tidak termasuk dalam paket Kasta Pro dan tetap disediakan oleh EO atau venue lapangan.",
  },
  {
    id: "paket-3",
    category: "PAKET",
    question: "Berapa lama batas waktu booking untuk layanan Kasta Pro?",
    answer:
      "Booking jadwal Kasta Pro sebaiknya dilakukan minimal H-3 sebelum kick-off agar tim official resmi KastaBola dapat menyiapkan jadwal, pengecekan perangkat, serta koordinasi teknis bersama EO di lokasi.",
  },

  // ==================== EVENT & MODE ====================
  {
    id: "event-1",
    category: "EVENT",
    question: "Apa bedanya Team Mode dengan Open Match?",
    answer:
      "Team Mode digunakan untuk sparing, trofeo, atau turnamen/FEO antar klub yang sudah memiliki skuad dan nama tim tetap. Sedangkan Open Match dirancang untuk sesi Open Play / patungan individu di mana pemain yang terkonfirmasi dibagi ke dalam tim rompi sementara (squad), lengkap dengan fitur acak kiper merata, rename tim rompi, Quick Match, dan jadwal Mini-FEO.",
  },
  {
    id: "event-2",
    category: "EVENT",
    question: "Kenapa jadwal yang baru saya generate belum muncul di halaman publik?",
    answer:
      "Untuk menjaga kerapian jadwal sebelum tayang, jadwal yang baru dibuat di EO Hub (baik Team Mode maupun Open Match) berstatus DRAFT. Cek kembali jam main dan susunan tim terlebih dahulu, lalu tekan tombol PUBLISH JADWAL agar seluruh pertandingan langsung tampil di halaman publik.",
  },
  {
    id: "event-3",
    category: "EVENT",
    question: "Apakah saya bisa mengubah nama tim rompi setelah pembagian squad di Open Match?",
    answer:
      "Bisa. Di tab Manajemen Open Match, klik ikon pensil di samping nama squad untuk melakukan rename secara langsung. Nama baru akan otomatis sinkron ke jadwal pertandingan, klasemen, dan halaman publik event.",
  },

  // ==================== STATISTIK & MVP ====================
  {
    id: "stat-1",
    category: "STATISTIK",
    question: "Apakah skor yang diinput lewat fitur Skor Cepat ikut masuk ke MVP Index?",
    answer:
      "Tidak. Skor Cepat hanya memperbarui skor akhir, poin klasemen, dan selisih gol (GD). Perhitungan MVP Index dan leaderboard individu hanya tercatat melalui Match Engine—yang aktif untuk Team Mode dengan skuad terdaftar serta Open Match yang memenuhi syarat minimum pemain.",
  },
  {
    id: "stat-2",
    category: "STATISTIK",
    question: "Bagaimana cara KastaBola menghitung klasemen dan MVP Index?",
    answer:
      "Klasemen menggunakan sistem standar 3 poin menang, 1 poin seri, dan 0 poin kalah dengan tie-breaker berurutan: Poin > Selisih Gol (GD) > Gol Masuk (GF). MVP Index dihitung otomatis dari bobot Gol (+5), Assist (+3), Clean Sheet GK/DF (+3), Save (+2), Block (+2), Menang (+2), dikurangi Kartu Kuning (-1), Bunuh Diri (-2), dan Kartu Merah (-4). Penjelasan lengkap tersedia di halaman Cara Hitung.",
  },
  {
    id: "stat-3",
    category: "STATISTIK",
    question: "Apakah statistik di Open Match juga tercatat ke profil pemain?",
    answer:
      "Ya. Selama pertandingan Open Match dicatat menggunakan Match Engine, setiap penampilan, gol, assist, save, block, clean sheet, dan kartu pemain akan langsung terakumulasi ke leaderboard event maupun profil publik pemain.",
  },

  // ==================== AKUN & PROFIL ====================
  {
    id: "akun-1",
    category: "AKUN",
    question: "Bagaimana cara klaim akun pemain dan menampilkan statistik di profil pribadi?",
    answer:
      "Daftar atau masuk ke KastaBola.id, lalu lengkapi profil pemain dan username/nickname kamu. Saat bergabung dengan tim atau mendaftar sesi Open Play menggunakan akun tersebut, seluruh riwayat pertandingan, gol, assist, hingga gelar MVP akan otomatis terhubung ke URL publik profilmu.",
  },
  {
    id: "akun-2",
    category: "AKUN",
    question: "Apakah saya harus menjadi EO untuk bisa membuat tim atau ikut event?",
    answer:
      "Tidak. Satu akun KastaBola.id bisa digunakan sekaligus sebagai pemain individu, manajer/kapten tim, maupun Event Organizer (EO) sesuai kebutuhan komunitasmu.",
  },
];

export default function FaqPage() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchCategory =
        activeCategory === "ALL" || item.category === activeCategory;
      const matchQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [activeCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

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

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-10 sm:space-y-12">
          {/* HERO */}
          <div className="text-center max-w-2xl mx-auto space-y-4">
            {/* <span className="inline-flex items-center gap-2 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt font-mono text-[10px] sm:text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
              <HelpCircle className="w-3.5 h-3.5" />
              PUSAT BANTUAN &amp; TANYA JAWAB
            </span> */}
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[1.05]">
              PERTANYAAN{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-volt via-foreground to-brand-gold">
                YANG SERING DITANYAKAN
              </span>
            </h1>
            <p className="text-xs sm:text-sm font-mono text-brand-muted leading-relaxed">
              Jawaban cepat seputar paket harga, perbedaan Team Mode &amp; Open
              Match, perhitungan MVP Index, hingga pengelolaan akun di
              KastaBola.id.
            </p>
          </div>

          {/* SEARCH & FILTER */}
          <FadeIn delay={100}>
            <div className="space-y-4 font-mono">
              <div className="relative">
                <Search className="w-4 h-4 text-brand-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari pertanyaan (misal: MVP, Kasta Pro, Open Match)..."
                  className="w-full bg-card border border-border-main focus:border-brand-volt rounded-2xl pl-11 pr-4 py-3.5 text-xs sm:text-sm text-foreground placeholder:text-brand-muted/70 outline-none transition-colors shadow-lg"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setActiveCategory(cat.key)}
                      className={`px-3.5 py-2 rounded-xl border text-[10px] sm:text-xs font-black uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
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
            </div>
          </FadeIn>

          {/* ACCORDION LIST */}
          <FadeIn delay={200}>
            <div className="space-y-3 font-mono">
              {filteredFaqs.length === 0 ? (
                <div className="bg-card border border-dashed border-border-main rounded-3xl p-8 text-center space-y-2">
                  <HelpCircle className="w-7 h-7 mx-auto text-brand-muted" />
                  <p className="font-black text-foreground text-xs uppercase">
                    PERTANYAAN TIDAK DITEMUKAN
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    Coba kata kunci lain atau pilih kategori{" "}
                    <strong className="text-foreground">SEMUA</strong>.
                  </p>
                </div>
              ) : (
                filteredFaqs.map((item) => {
                  const isOpen = openId === item.id;
                  const categoryLabel =
                    CATEGORIES.find((c) => c.key === item.category)?.label ??
                    item.category;

                  return (
                    <div
                      key={item.id}
                      className={`bg-card border rounded-2xl transition-all overflow-hidden shadow-lg ${
                        isOpen
                          ? "border-brand-volt/50"
                          : "border-border-main hover:border-brand-volt/30"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className="w-full px-5 py-4 flex items-start justify-between gap-4 text-left cursor-pointer"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <span className="inline-block text-[9px] font-black uppercase tracking-widest text-brand-volt">
                            {categoryLabel}
                          </span>
                          <h3 className="font-bold text-xs sm:text-sm text-foreground leading-snug">
                            {item.question}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-brand-muted shrink-0 mt-1 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-brand-volt" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-0 border-t border-border-main/60">
                          <p className="pt-3.5 text-xs sm:text-[13px] text-brand-muted leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </FadeIn>

          {/* FOOTER CTA */}
          <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 font-mono shadow-xl">
            <div className="text-center sm:text-left space-y-1">
              <p className="text-[10px] font-black text-brand-volt uppercase tracking-widest flex items-center justify-center sm:justify-start gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                MASIH ADA PERTANYAAN?
              </p>
              <h2 className="font-black text-base sm:text-lg text-foreground uppercase">
                CEK CARA HITUNG ATAU LANGSUNG LIHAT PAKET
              </h2>
              <p className="text-[11px] text-brand-muted leading-relaxed">
                Pelajari transparansi rumus klasemen &amp; MVP Index atau
                bandingkan fitur setiap paket KastaBola.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto shrink-0">
              <Link
                href="/methodology"
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-subcard border border-border-main hover:border-brand-volt/50 text-foreground text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                {/* <Scale className="w-3.5 h-3.5 text-brand-volt" /> */}
                <span>CARA HITUNG</span>
              </Link>
              <Link
                href="/pricing"
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-btn-volt-bg text-btn-volt-text text-[11px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                <span>LIHAT HARGA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}