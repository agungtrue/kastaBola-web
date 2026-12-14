"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Swords,
  Users,
  Zap,
  Search,
  MapPin,
  Calendar,
  Clock,
  Shield,
  Loader2,
  UserPlus,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import ImageUploader from "@/components/common/ImageUploader";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useTeams } from "@/features/teams/hooks/useTeams";
import { useSearchTeamsForEo } from "@/features/events/hooks/useManageEvent";
import { useCreateSparingMutation } from "@/features/sparing/hooks/useSparing";
import { SparingCreationMode } from "@/features/sparing/api/sparingApi";
import { SmartInput } from "@/components/common/SmartInput";

export default function CreateSparingPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const { data: myTeams = [], isLoading: isLoadingTeams } = useTeams();
  const createSparingMutation = useCreateSparingMutation();

  const [mode, setMode] = useState<SparingCreationMode>("OPEN_SPARING");
  const [homeTeamId, setHomeTeamId] = useState("");
  const [isCustomOpponent, setIsCustomOpponent] = useState(false);
  const [opponentQuery, setOpponentQuery] = useState("");
  const [debouncedOpponentQuery, setDebouncedOpponentQuery] = useState("");
  const [selectedAwayTeam, setSelectedAwayTeam] = useState<{
    id: string;
    name: string;
    logoUrl?: string | null;
  } | null>(null);
  const [customAwayTeamName, setCustomAwayTeamName] = useState("");
  const [awayCaptainName, setAwayCaptainName] = useState("");
  const [awayContactPhone, setAwayContactPhone] = useState("");

  const [title, setTitle] = useState("");
  const [sportType, setSportType] = useState<
    "FUTSAL" | "MINI_SOCCER" | "FOOTBALL"
  >("MINI_SOCCER");
  const [gameFormat, setGameFormat] = useState("7v7");
  const [venueName, setVenueName] = useState("");
  const [pitchName, setPitchName] = useState("");
  const [address, setAddress] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [pricePerTeam, setPricePerTeam] = useState(0);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  useEffect(() => {
    if (myTeams.length > 0 && !homeTeamId) {
      setHomeTeamId(myTeams[0].id);
    }
  }, [myTeams, homeTeamId]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedOpponentQuery(opponentQuery), 300);
    return () => clearTimeout(t);
  }, [opponentQuery]);

  const { data: searchedTeams = [], isFetching: isSearchingOpponent } =
    useSearchTeamsForEo(
      debouncedOpponentQuery,
      undefined,
      mode === "INSTANT_KICKOFF" &&
        !isCustomOpponent &&
        !selectedAwayTeam &&
        debouncedOpponentQuery.trim().length >= 2,
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!homeTeamId) {
      toast.error("Kamu harus memiliki minimal 1 tim untuk membuat sparing.");
      return;
    }
    if (!venueName.trim() || !eventDate) {
      toast.error("Nama venue dan jadwal kick-off wajib diisi.");
      return;
    }
    if (mode === "INSTANT_KICKOFF") {
      if (!isCustomOpponent && !selectedAwayTeam) {
        toast.error("Pilih tim lawan atau gunakan mode Tim Lawan Custom.");
        return;
      }
      if (isCustomOpponent && !customAwayTeamName.trim()) {
        toast.error("Nama tim lawan custom wajib diisi.");
        return;
      }
    }

    createSparingMutation.mutate(
      {
        mode,
        homeTeamId,
        awayTeamId:
          mode === "INSTANT_KICKOFF" && !isCustomOpponent
            ? selectedAwayTeam?.id
            : undefined,
        customAwayTeamName:
          mode === "INSTANT_KICKOFF" && isCustomOpponent
            ? customAwayTeamName.trim()
            : undefined,
        awayCaptainName: awayCaptainName.trim() || undefined,
        awayContactPhone: awayContactPhone.trim() || undefined,
        title: title.trim() || undefined,
        sportType,
        gameFormat,
        venueName: venueName.trim(),
        pitchName: pitchName.trim() || undefined,
        address: address.trim() || undefined,
        eventDate: new Date(eventDate).toISOString(),
        durationMinutes: Number(durationMinutes) || 120,
        pricePerTeam: Number(pricePerTeam) || 0,
        bannerUrl: bannerUrl || undefined,
      },
      {
        onSuccess: (res) => {
          const slug = res?.event?.slug;
          if (slug) {
            router.push(`/e/${slug}/manage`);
          } else {
            router.push("/dashboard");
          }
        },
      },
    );
  };

  return (
    <>
      <Header />
      <div className="bg-background min-h-screen text-foreground font-sans p-4 md:p-8 pb-24 transition-colors">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between font-mono">
            <Link
              href="/dashboard"
              className="text-xs text-brand-muted hover:text-brand-volt flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> KEMBALI KE DASHBOARD
            </Link>
          </div>

          <div className="bg-card border border-border-main rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
            <div className="border-b border-border-main pb-4 space-y-1 font-mono">
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight flex items-center gap-2.5">
                BUAT LAGA SPARING
              </h1>
              <p className="text-xs text-brand-muted">
                Gratis selamanya untuk pencatatan skor akhir (Basic Score).
                Upgrade ke Premium Fitur kapan saja jika butuh statistik
                individu.
              </p>
            </div>

            {/* PILIH MODE SPARING */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              <button
                type="button"
                onClick={() => setMode("OPEN_SPARING")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  mode === "OPEN_SPARING"
                    ? "bg-brand-volt/10 border-brand-volt shadow-md"
                    : "bg-subcard border-border-main hover:border-brand-volt/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-foreground flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-brand-volt" /> OPEN SPARING
                  </span>
                  {mode === "OPEN_SPARING" && (
                    <CheckCircle2 className="w-4 h-4 text-brand-volt" />
                  )}
                </div>
                <p className="text-[11px] text-brand-muted leading-relaxed">
                  Buka 1 slot lawan dan bagikan tautan event agar tim lain bisa
                  mengajukan tantangan.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("INSTANT_KICKOFF")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  mode === "INSTANT_KICKOFF"
                    ? "bg-brand-volt/10 border-brand-volt shadow-md"
                    : "bg-subcard border-border-main hover:border-brand-volt/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-foreground flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-brand-gold" /> INSTANT KICK-OFF
                  </span>
                  {mode === "INSTANT_KICKOFF" && (
                    <CheckCircle2 className="w-4 h-4 text-brand-volt" />
                  )}
                </div>
                <p className="text-[11px] text-brand-muted leading-relaxed">
                  Lawan sudah ada (tim KB maupun tim luar). Langsung jadi 1
                  pertandingan siap input skor.
                </p>
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 font-mono text-xs"
            >
              {/* TIM TUAN RUMAH */}
              <div className="space-y-1.5">
                <label className="font-bold uppercase text-foreground flex items-center gap-1.5">
                  TIM KAMU (TUAN RUMAH) *
                </label>
                {isLoadingTeams ? (
                  <div className="p-3 rounded-xl bg-subcard text-brand-muted">
                    Memuat daftar tim...
                  </div>
                ) : myTeams.length === 0 ? (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 space-y-2">
                    <p>Kamu belum memiliki tim terdaftar.</p>
                    <Link
                      href="/dashboard"
                      className="inline-block underline font-bold text-brand-volt"
                    >
                      Buat tim terlebih dahulu di Dashboard
                    </Link>
                  </div>
                ) : (
                  <select
                    value={homeTeamId}
                    onChange={(e) => setHomeTeamId(e.target.value)}
                    className="w-full bg-subcard border border-border-main focus:border-brand-volt p-3 rounded-xl text-foreground outline-none"
                  >
                    {myTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* TIM LAWAN (KHUSUS INSTANT KICK-OFF) */}
              {mode === "INSTANT_KICKOFF" && (
                <div className="bg-subcard/60 border border-border-main rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase text-brand-gold flex items-center gap-1.5">
                      PILIH TIM LAWAN *
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomOpponent(!isCustomOpponent);
                        setSelectedAwayTeam(null);
                        setOpponentQuery("");
                      }}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-card border border-border-main hover:border-brand-gold text-brand-gold cursor-pointer"
                    >
                      {isCustomOpponent
                        ? "CARI TIM RESMI KB"
                        : "LAWAN BELUM PUNYA AKUN KB"}
                    </button>
                  </div>

                  {!isCustomOpponent ? (
                    <div className="relative space-y-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-brand-muted absolute left-3 top-3" />
                        <input
                          type="text"
                          placeholder="Cari nama tim lawan di KastaBola..."
                          value={opponentQuery}
                          onChange={(e) => {
                            setOpponentQuery(e.target.value);
                            setSelectedAwayTeam(null);
                          }}
                          className="w-full bg-card border border-border-main focus:border-brand-volt pl-9 pr-20 py-2.5 rounded-xl outline-none"
                        />
                        {isSearchingOpponent && (
                          <Loader2 className="w-4 h-4 animate-spin text-brand-volt absolute right-3 top-3" />
                        )}
                      </div>

                      {!selectedAwayTeam &&
                        debouncedOpponentQuery.trim().length >= 2 && (
                          <div className="bg-card border border-border-main rounded-xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-border-main">
                            {searchedTeams
                              .filter((t) => t.id !== homeTeamId)
                              .map((team) => (
                                <button
                                  key={team.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedAwayTeam(team);
                                    setOpponentQuery(team.name);
                                  }}
                                  className="w-full text-left p-2.5 hover:bg-subcard flex items-center justify-between cursor-pointer"
                                >
                                  <span className="font-bold uppercase">
                                    {team.name}
                                  </span>
                                  <span className="text-[9px] text-brand-muted">
                                    PJ: {team.captainName}
                                  </span>
                                </button>
                              ))}
                            {!isSearchingOpponent &&
                              searchedTeams.filter((t) => t.id !== homeTeamId)
                                .length === 0 && (
                                <div className="p-3 text-center space-y-2">
                                  <p className="text-[11px] text-brand-muted">
                                    Tim tidak ditemukan.
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCustomOpponent(true);
                                      setCustomAwayTeamName(
                                        debouncedOpponentQuery.toUpperCase(),
                                      );
                                    }}
                                    className="text-[10px] font-bold text-brand-gold underline cursor-pointer"
                                  >
                                    + Gunakan &quot;{debouncedOpponentQuery}
                                    &quot; sebagai Tim Custom
                                  </button>
                                </div>
                              )}
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          placeholder="Nama Tim Lawan (Contoh: GARUDA FC)"
                          value={customAwayTeamName}
                          onChange={(e) =>
                            setCustomAwayTeamName(e.target.value)
                          }
                          className="w-full bg-card border border-brand-gold/40 focus:border-brand-gold p-2.5 rounded-xl outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Nama Kapten / PJ (Opsional)"
                        value={awayCaptainName}
                        onChange={(e) => setAwayCaptainName(e.target.value)}
                        className="w-full bg-card border border-border-main p-2.5 rounded-xl outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="No. WA Lawan (Opsional)"
                        value={awayContactPhone}
                        onChange={(e) => setAwayContactPhone(e.target.value)}
                        className="w-full bg-card border border-border-main p-2.5 rounded-xl outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* DETAIL VENUE & WAKTU */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold uppercase">
                    KATEGORI OLAHRAGA
                  </label>
                  <select
                    value={sportType}
                    onChange={(e) => setSportType(e.target.value as any)}
                    className="w-full bg-subcard border border-border-main p-3 rounded-xl outline-none"
                  >
                    <option value="MINI_SOCCER">MINI SOCCER</option>
                    <option value="FUTSAL">FUTSAL</option>
                    <option value="FOOTBALL">FOOTBALL 11V11</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold uppercase">FORMAT PEMAIN *</label>
                  <select
                    value={gameFormat}
                    onChange={(e) => setGameFormat(e.target.value)}
                    className="w-full bg-subcard border border-border-main p-3 rounded-xl outline-none"
                  >
                    <option value="5v5">5v5</option>
                    <option value="7v7">7v7</option>
                    <option value="8v8">8v8</option>
                    <option value="9v9">9v9</option>
                    <option value="11v11">11v11</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold uppercase flex items-center gap-1">
                    VENUE / LAPANGAN *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: ASIOP Stadium / Pancoran Soccer Field"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    className="w-full bg-subcard border border-border-main focus:border-brand-volt p-3 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold uppercase">
                    NAMA PITCH / LAPANGAN (OPSIONAL)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Pitch A"
                    value={pitchName}
                    onChange={(e) => setPitchName(e.target.value)}
                    className="w-full bg-subcard border border-border-main focus:border-brand-volt p-3 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold uppercase flex items-center gap-1">
                    TANGGAL & JAM KICK-OFF *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full bg-subcard border border-border-main focus:border-brand-volt p-3 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold uppercase flex items-center gap-1">
                    DURASI SEWA (MENIT)
                  </label>
                  <input
                    type="number"
                    min={30}
                    step={15}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full bg-subcard border border-border-main focus:border-brand-volt p-3 rounded-xl outline-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="font-bold uppercase">
                    PATUNGAN LAPANGAN / TIM (ISI 0 JIKA GRATIS)
                  </label>
                  <SmartInput
                    type="number"
                    min={0}
                    step={10000}
                    placeholder="Contoh: 300000"
                    value={pricePerTeam}
                    onValueChange={setPricePerTeam}
                    className="w-full bg-subcard border border-border-main focus:border-brand-volt p-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              {/* BANNER OPSIONAL (FALLBACK OTOMATIS KE BANNER SPARING KASTABOLA JIKA KOSONG) */}
              {token && (
                <div className="space-y-1.5">
                  <label className="font-bold uppercase text-brand-muted">
                    BANNER LAGA (OPSIONAL — OTOMATIS PAKAI BANNER SPARING
                    KASTABOLA JIKA KOSONG)
                  </label>
                  <ImageUploader
                    variant="box"
                    category="EVENT_BANNER"
                    aspectRatio={3}
                    shape="banner"
                    label="UPLOAD BANNER SPARING"
                    value={bannerUrl}
                    token={token}
                    onChange={setBannerUrl}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={
                  createSparingMutation.isPending || myTeams.length === 0
                }
                className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-4 rounded-2xl uppercase text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-50"
              >
                {createSparingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Swords className="w-4 h-4" />
                )}
                <span>
                  {mode === "OPEN_SPARING"
                    ? "TERBITKAN OPEN SPARING"
                    : "MULAI LAGA SPARING SEKARANG"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
