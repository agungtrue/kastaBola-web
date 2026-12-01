"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  User, Mail, Phone, Calendar, MapPin, Swords, Shield, Trophy, 
  Camera, Save, Settings, ArrowLeft, Loader2, Sparkles, Zap,
  Activity, Award, CheckCircle2, ChevronRight, History, Share2, Globe, Flame, Star
} from "lucide-react";

// TIPE DATA PROFILE (Siap dihubungkan ke API)
interface MatchHistoryItem {
  id: string;
  eventName: string;
  date: string;
  myTeam: string;
  opponentTeam: string;
  score: string;
  result: "WIN" | "DRAW" | "LOSS";
  playerStats: { goals: number; assists: number; isMvp?: boolean };
}

interface PlayerProfile {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  birthDate: string;
  city: string;
  jerseyNumber: string;
  preferredPosition: string;
  preferredFoot: string;
  bio: string;
  avatarUrl: string;
  socialMedia: {
    instagram: string;
    tiktok: string;
  };
  stats: {
    matches: number;
    goals: number;
    assists: number;
    mvpCount: number;
  };
  currentTeams: { 
    id: string; 
    name: string; 
    logoUrl: string; 
    role: string; 
    isPrimary?: boolean; 
  }[];
  matchHistory: MatchHistoryItem[];
}

export default function MyProfilePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"identity" | "history" | "account">("identity");

  // State Profile Dummy
  const [profile, setProfile] = useState<PlayerProfile>({
    fullName: "ALDI SETIAWAN",
    username: "aldi_setiawan",
    email: "aldi.setiawan@gmail.com",
    phone: "081234567890",
    birthDate: "1998-08-14",
    city: "Bekasi",
    jerseyNumber: "10",
    preferredPosition: "ST (STRIKER)",
    preferredFoot: "KANAN",
    bio: "Hanya striker lokal yang gemar main malam hari. Siap dipinjam sparing/tournament kapan saja.",
    avatarUrl: "",
    socialMedia: {
      instagram: "aldi_setiawan26",
      tiktok: "aldisetiawan_baller",
    },
    stats: {
      matches: 48,
      goals: 32,
      assists: 14,
      mvpCount: 6,
    },
    currentTeams: [
      { id: "1", name: "Kastabola FC All-Stars", logoUrl: "", role: "Kapten & Pendiri", isPrimary: true },
      { id: "2", name: "Bekasi Rovers", logoUrl: "", role: "Pemain Pinjaman / Guest", isPrimary: false },
    ],
    matchHistory: [
      {
        id: "m-101",
        eventName: "BEKASI COMMUNITY LEAGUE S1",
        date: "04 Okt 2026",
        myTeam: "Kastabola FC All-Stars",
        opponentTeam: "Garuda Bekasi FC",
        score: "3 - 1",
        result: "WIN",
        playerStats: { goals: 2, assists: 1, isMvp: true },
      },
      {
        id: "m-102",
        eventName: "FUN SPARING WEEKEND",
        date: "28 Sep 2026",
        myTeam: "Bekasi Rovers",
        opponentTeam: "Tambun United",
        score: "2 - 2",
        result: "DRAW",
        playerStats: { goals: 1, assists: 0, isMvp: false },
      },
      {
        id: "m-103",
        eventName: "OPEN LIST NIGHT MATCH",
        date: "15 Sep 2026",
        myTeam: "Kastabola FC All-Stars",
        opponentTeam: "Cikarang Football Club",
        score: "1 - 2",
        result: "LOSS",
        playerStats: { goals: 0, assists: 1, isMvp: false },
      },
    ],
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      alert("Profil pemain berhasil diperbarui!");
    }, 1000);
  };

  return (
    <div className="bg-[#0B0E11] min-h-screen text-white font-sans p-4 md:p-8 select-none relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-10 left-1/4 w-[600px] h-[300px] bg-[#CCFF00]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[300px] bg-[#FFA800]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        
        {/* ==================== TOP NAVIGATION ==================== */}
        <div className="flex items-center justify-between font-mono text-xs">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-gray-400 hover:text-[#CCFF00] flex items-center gap-1.5 transition-colors font-bold group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> KEMBALI KE DASHBOARD
          </button>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CCFF00] animate-pulse" /> Profile Pemain // KB_082
          </span>
        </div>

        {/* ==================== MAIN ROW ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ==================== LEFT COLUMN: PLAYER CARD & AFFILIATION ==================== */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* FUT-STYLE PLAYER CARD */}
            <div className="bg-[#14181F] border-2 border-gray-800 hover:border-[#CCFF00]/40 rounded-3xl p-6 relative overflow-hidden shadow-2xl group transition-all duration-300">
              <div className="absolute inset-0 bg-[radial-gradient(#CCFF00_0.5px,transparent_0.5px)] [background-size:12px_12px] opacity-10" />
              <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#CCFF00]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center text-center space-y-4 py-2">
                
                {/* Avatar Container */}
                <div className="relative group/avatar cursor-pointer">
                  <div className="w-24 h-24 rounded-2xl bg-[#0B0E11] border-2 border-[#CCFF00] flex items-center justify-center font-black text-3xl text-[#CCFF00] shrink-0 overflow-hidden shadow-lg shadow-[#CCFF00]/10">
                    {profile.avatarUrl ? (
                      <img src={profile.avatarUrl} alt={profile.fullName} className="w-full h-full object-cover" />
                    ) : (
                      profile.fullName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                    <Camera className="w-6 h-6 text-[#CCFF00]" />
                  </div>
                </div>

                {/* Player Identity */}
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1.5">
                    <h3 className="font-black text-xl tracking-tight uppercase text-white italic">{profile.fullName}</h3>
                    <CheckCircle2 className="w-4 h-4 text-[#CCFF00]" />
                  </div>
                  <p className="text-xs font-mono text-gray-400">@{profile.username}</p>
                </div>

                {/* Social Media Pills */}
                {(profile.socialMedia.instagram || profile.socialMedia.tiktok) && (
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    {profile.socialMedia.instagram && (
                      <a 
                        href={`https://instagram.com/${profile.socialMedia.instagram}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-[#0B0E11] hover:bg-gray-800 text-gray-300 border border-gray-800 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <Globe className="w-3 h-3 text-[#FFA800]" />
                        <span>@{profile.socialMedia.instagram}</span>
                      </a>
                    )}
                  </div>
                )}

                {/* Tactical Stats BADGES */}
                <div className="grid grid-cols-2 gap-2 w-full pt-4 border-t border-gray-800 font-mono text-center">
                  <div className="bg-[#0B0E11]/80 p-2.5 rounded-xl border border-gray-800">
                    <span className="text-[9px] text-gray-500 block uppercase">POSISI</span>
                    <span className="text-xs font-black text-[#CCFF00]">{profile.preferredPosition.split(" ")[0]}</span>
                  </div>
                  <div className="bg-[#0B0E11]/80 p-2.5 rounded-xl border border-gray-800">
                    <span className="text-[9px] text-gray-500 block uppercase">NO PUNGGUNG</span>
                    <span className="text-xs font-black text-[#FFA800]">#{profile.jerseyNumber}</span>
                  </div>
                </div>

              </div>
            </div>

            {/* CAREER STATS */}
            <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <span className="text-[#CCFF00] font-mono text-[10px] font-bold uppercase tracking-widest bg-[#CCFF00]/10 px-2.5 py-0.5 rounded border border-[#CCFF00]/20 inline-block">
                CAREER STATS (PPE)
              </span>

              <div className="grid grid-cols-4 gap-2 text-center font-mono">
                <div className="bg-[#0B0E11] p-2.5 rounded-xl border border-gray-800">
                  <span className="text-[9px] text-gray-500 block">LAGA</span>
                  <span className="text-sm font-black text-white">{profile.stats.matches}</span>
                </div>
                <div className="bg-[#0B0E11] p-2.5 rounded-xl border border-gray-800">
                  <span className="text-[9px] text-gray-500 block">GOL</span>
                  <span className="text-sm font-black text-[#CCFF00]">{profile.stats.goals}</span>
                </div>
                <div className="bg-[#0B0E11] p-2.5 rounded-xl border border-gray-800">
                  <span className="text-[9px] text-gray-500 block">AST</span>
                  <span className="text-sm font-black text-[#FFA800]">{profile.stats.assists}</span>
                </div>
                <div className="bg-[#0B0E11] p-2.5 rounded-xl border border-gray-800">
                  <span className="text-[9px] text-gray-500 block">MVP</span>
                  <span className="text-sm font-black text-teal-400">{profile.stats.mvpCount}</span>
                </div>
              </div>
            </div>

            {/* TIM SAYA & STATUS TRANSFER */}
            <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-gray-500" /> AFILIASI TIM
                </span>
                <span className="text-[9px] font-mono text-[#CCFF00] bg-[#CCFF00]/10 px-2 py-0.5 rounded border border-[#CCFF00]/20">
                  TRANSFER OPEN
                </span>
              </div>

              <div className="space-y-2 font-mono text-xs">
                {profile.currentTeams.map((team) => (
                  <div key={team.id} className="bg-[#0B0E11] p-3 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-[10px] font-bold text-[#CCFF00] shrink-0">
                        {team.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-white text-xs uppercase truncate">{team.name}</h4>
                          {team.isPrimary && (
                            <span className="bg-[#CCFF00] text-[#0B0E11] text-[8px] font-black px-1.5 py-0.2 rounded uppercase shrink-0">
                              UTAMA
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-gray-500 uppercase">{team.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[10px] font-mono text-gray-500 pt-1 leading-normal">
                💡 Tim lain dapat mengundang kamu sebagai <span className="text-gray-300">Pemain Pinjaman / Guest</span> selama tim mengundang terdaftar dalam event KB.
              </p>
            </div>

          </div>

          {/* ==================== RIGHT COLUMN: TABS & CONTENT ==================== */}
          <div className="lg:col-span-8 bg-[#14181F] border border-gray-800 rounded-3xl p-6 md:p-8 shadow-2xl relative space-y-6">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#CCFF00] via-[#FFA800] to-[#CCFF00]" />

            {/* SETTINGS TABS SELECTOR */}
            <div className="flex bg-[#0B0E11] p-1 rounded-2xl border border-gray-800 font-mono text-xs w-fit flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setActiveSubTab("identity")}
                className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeSubTab === "identity"
                    ? "bg-[#CCFF00] text-[#0B0E11]"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Award className="w-4 h-4" /> IDENTITAS & SOSMED
              </button>
              
              <button
                type="button"
                onClick={() => setActiveSubTab("history")}
                className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeSubTab === "history"
                    ? "bg-[#CCFF00] text-[#0B0E11]"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <History className="w-4 h-4" /> HISTORY PERTANDINGAN
              </button>

              <button
                type="button"
                onClick={() => setActiveSubTab("account")}
                className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeSubTab === "account"
                    ? "bg-[#CCFF00] text-[#0B0E11]"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Settings className="w-4 h-4" /> AKUN & KONTAK
              </button>
            </div>

            {/* FORM / TAB CONTENT */}
            <form onSubmit={handleSave} className="space-y-6 font-mono text-xs">
              
              {/* TAB 1: IDENTITAS & SOSMED */}
              {activeSubTab === "identity" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* FULL NAME */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block">
                        NAMA LENGKAP PEMAIN
                      </label>
                      <input
                        type="text"
                        required
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      />
                    </div>

                    {/* USERNAME */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block">
                        USERNAME / ID
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600">@</span>
                        <input
                          type="text"
                          required
                          value={profile.username}
                          onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                          className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                        />
                      </div>
                    </div>

                    {/* PREFERRED POSITION */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block">
                        PREFERENSI POSISI
                      </label>
                      <select
                        value={profile.preferredPosition}
                        onChange={(e) => setProfile({ ...profile, preferredPosition: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      >
                        <option value="ST (STRIKER)">ST (STRIKER)</option>
                        <option value="WG (WINGER)">WG (WINGER)</option>
                        <option value="CM (MIDFIELDER)">CM (MIDFIELDER)</option>
                        <option value="CB (DEFENDER)">CB (DEFENDER)</option>
                        <option value="GK (GOALKEEPER)">GK (GOALKEEPER)</option>
                        <option value="FLEXIBLE">BISA DI MANA SAJA</option>
                      </select>
                    </div>

                    {/* PREFERRED FOOT */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block">
                        KUAT KAKI
                      </label>
                      <select
                        value={profile.preferredFoot}
                        onChange={(e) => setProfile({ ...profile, preferredFoot: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      >
                        <option value="KANAN">KANAN (RIGHT-FOOTED)</option>
                        <option value="KIRI">KIRI (LEFT-FOOTED)</option>
                        <option value="AMBIDEXTROUS">KEDUA KAKI (BOTH)</option>
                      </select>
                    </div>

                    {/* JERSEY NUMBER */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block">
                        NOMOR PUNGGUNG PREFERENSI
                      </label>
                      <input
                        type="number"
                        value={profile.jerseyNumber}
                        onChange={(e) => setProfile({ ...profile, jerseyNumber: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      />
                    </div>

                    {/* CITY / DOMISILI */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block">
                        DOMISILI / KOTA
                      </label>
                      <input
                        type="text"
                        value={profile.city}
                        onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      />
                    </div>

                  </div>

                  {/* SOSIAL MEDIA SECTION */}
                  <div className="pt-4 border-t border-gray-800 space-y-3">
                    <span className="text-[#CCFF00] font-bold uppercase tracking-wider block text-xs flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5" /> SOSIAL MEDIA PEMAIN
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* INSTAGRAM */}
                      <div className="space-y-1.5">
                        <label className="text-gray-400 font-bold uppercase tracking-wider block flex items-center gap-1">
                          <Globe className="w-3 h-3 text-[#FFA800]" /> INSTAGRAM USERNAME
                        </label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600">@</span>
                          <input
                            type="text"
                            placeholder="username"
                            value={profile.socialMedia.instagram}
                            onChange={(e) => setProfile({
                              ...profile, 
                              socialMedia: { ...profile.socialMedia, instagram: e.target.value }
                            })}
                            className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                          />
                        </div>
                      </div>

                      {/* TIKTOK */}
                      <div className="space-y-1.5">
                        <label className="text-gray-400 font-bold uppercase tracking-wider block flex items-center gap-1">
                          <Globe className="w-3 h-3 text-cyan-400" /> TIKTOK USERNAME
                        </label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600">@</span>
                          <input
                            type="text"
                            placeholder="username"
                            value={profile.socialMedia.tiktok}
                            onChange={(e) => setProfile({
                              ...profile, 
                              socialMedia: { ...profile.socialMedia, tiktok: e.target.value }
                            })}
                            className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BIO */}
                  <div className="space-y-1.5">
                    <label className="text-gray-400 font-bold uppercase tracking-wider block">
                      BIO PRIBADI / DESKRIPSI PEMAIN
                    </label>
                    <textarea
                      rows={3}
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors resize-none"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: HISTORY PERTANDINGAN */}
              {activeSubTab === "history" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <div>
                      <h4 className="font-black text-white text-sm uppercase">LOG PERTANDINGAN SAYA</h4>
                      <p className="text-[10px] text-gray-500">Pencatatan statistik otomatis dari event Kastabola (PPE)</p>
                    </div>
                    <span className="text-[#CCFF00] text-xs font-bold">{profile.matchHistory.length} LAGA</span>
                  </div>

                  <div className="space-y-3">
                    {profile.matchHistory.map((match) => (
                      <div key={match.id} className="bg-[#0B0E11] border border-gray-800 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-gray-800/80 pb-2 text-[10px]">
                          <span className="text-[#FFA800] font-bold uppercase">{match.eventName}</span>
                          <span className="text-gray-500">{match.date}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="text-xs font-bold text-white uppercase block">{match.myTeam}</span>
                            <span className="text-[10px] text-gray-500">VS {match.opponentTeam}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-base font-black text-white">{match.score}</span>
                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase ${
                              match.result === "WIN" 
                                ? "bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/30" 
                                : match.result === "DRAW" 
                                ? "bg-[#FFA800]/10 text-[#FFA800] border border-[#FFA800]/30" 
                                : "bg-red-500/10 text-red-400 border border-red-500/30"
                            }`}>
                              {match.result}
                            </span>
                          </div>
                        </div>

                        {/* Player Individual Match Stats */}
                        <div className="pt-2 border-t border-gray-800/60 flex items-center gap-3 text-[10px]">
                          <span className="text-gray-400">KONTRIBUSI:</span>
                          <span className="text-[#CCFF00] font-bold">⚽ {match.playerStats.goals} Gol</span>
                          <span className="text-[#FFA800] font-bold">🅰️ {match.playerStats.assists} Assist</span>
                          {match.playerStats.isMvp && (
                            <span className="bg-teal-400/10 text-teal-300 font-bold px-2 py-0.5 rounded border border-teal-400/30 flex items-center gap-1">
                              <Star className="w-3 h-3 text-teal-300 fill-teal-300" /> MVP MATCH
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: AKUN & KONTAK */}
              {activeSubTab === "account" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* EMAIL */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-gray-500" /> ALAMAT EMAIL
                      </label>
                      <input
                        type="email"
                        disabled
                        value={profile.email}
                        className="w-full bg-[#0B0E11]/60 border border-gray-800/80 rounded-xl px-4 py-3 text-gray-400 cursor-not-allowed focus:outline-none"
                      />
                    </div>

                    {/* PHONE */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-500" /> NOMOR WHATSAPP / HP
                      </label>
                      <input
                        type="tel"
                        required
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      />
                    </div>

                    {/* BIRTH DATE */}
                    <div className="space-y-1.5">
                      <label className="text-gray-400 font-bold uppercase tracking-wider block flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-500" /> TANGGAL LAHIR
                      </label>
                      <input
                        type="date"
                        value={profile.birthDate}
                        onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
                        className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] transition-colors"
                      />
                    </div>

                  </div>

                  {/* CONNECTED GOOGLE */}
                  <div className="bg-[#0B0E11] p-4 rounded-2xl border border-gray-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"/>
                        <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"/>
                        <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.5s.7 2.8 1.9 5.2l3.7-2.9z"/>
                        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 17C3.7 20.7 7.5 24 12 24z"/>
                      </svg>
                      <div>
                        <h4 className="font-bold text-white text-[11px] uppercase">GOOGLE ACCOUNT CONNECTED</h4>
                        <p className="text-[10px] text-gray-500">Otorisasi login OAuth aktif.</p>
                      </div>
                    </div>
                    <span className="text-[#CCFF00] font-bold text-[10px] bg-[#CCFF00]/10 px-2 py-0.5 rounded border border-[#CCFF00]/20">TERHUBUNG</span>
                  </div>
                </div>
              )}

              {/* SAVE BUTTON (Sembunyikan jika di tab history) */}
              {activeSubTab !== "history" && (
                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#CCFF00] hover:bg-white text-[#0B0E11] font-black py-3.5 px-6 rounded-xl uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#CCFF00]/10 disabled:opacity-50 active:scale-[0.99] cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#0B0E11]" />
                        <span>MENYIMPAN...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>SIMPAN PROFIL</span>
                      </>
                    )}
                  </button>
                </div>
              )}

            </form>

          </div>

        </div>

      </div>
    </div>
  );
}