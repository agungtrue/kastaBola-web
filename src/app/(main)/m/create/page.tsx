"use client";

import { Award, Flame, Swords, Trophy } from "lucide-react";
import { useState, useMemo, useEffect } from "react";

// Types Definition
type GameMode = "sparing" | "fungame" | "tournament" | "knockout";

interface TeamSlot {
  id: string;
  name: string;
  logoLetter: string;
}

interface StandingRow {
  teamId: string;
  teamName: string;
  logoLetter: string;
  mp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
}

interface FixtureMatch {
  id: string;
  matchday: number;
  title: string;
  stageName?: string;
  homeTeam: TeamSlot;
  awayTeam: TeamSlot;
  homeScore: number | null;
  awayScore: number | null;
  status: "SCHEDULED" | "LIVE" | "FINISHED";
  estimatedStartTime: string;
  estimatedEndTime: string;
}

export default function CreateMatchPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedMode, setSelectedMode] = useState<GameMode>("tournament");

  // Multi-Team Config State
  const [teamCount, setTeamCount] = useState<number>(4);
  const [formatType, setFormatType] = useState<"single" | "home_away">(
    "single",
  );

  // Operational Variables
  const [matchDuration, setMatchDuration] = useState<number>(15);
  const [bufferDuration, setBufferDuration] = useState<number>(5);
  const [startTime, setStartTime] = useState<string>("19:00");
  const [venueName, setVenueName] = useState<string>(
    "Pitch A - Futsal/Mini Soccer Arena",
  );
  const [refereeName, setRefereeName] = useState<string>(
    "Wasit Official KASTABOLA",
  );

  // Draft Animation States
  const [isDrafting, setIsDrafting] = useState<boolean>(false);
  const [draftShuffledTeams, setDraftShuffledTeams] = useState<TeamSlot[]>([]);

  const [teams, setTeams] = useState<TeamSlot[]>([
    { id: "t1", name: "BINGUNG FC", logoLetter: "BFC" },
    { id: "t2", name: "RAMIN FC", logoLetter: "RFC" },
    { id: "t3", name: "BAGUS JAYA FC", logoLetter: "BJFC" },
    { id: "t4", name: "PUTRA DAERAH", logoLetter: "PDR" },
    { id: "t5", name: "NGGA BINGUNG FC", logoLetter: "NBF" },
    { id: "t6", name: "LUTHFI & FRIENDS", logoLetter: "LAF" },
    { id: "t7", name: "BINTANG MUDA", logoLetter: "BMD" },
    { id: "t8", name: "JURU TAKTIK FC", logoLetter: "JTF" },
  ]);

  // Adjust config when mode changes
  useEffect(() => {
    if (selectedMode === "sparing") {
      setTeamCount(2);
      setMatchDuration(20);
    } else if (selectedMode === "knockout") {
      setTeamCount(8);
      setMatchDuration(15);
    } else {
      if (teamCount < 3) setTeamCount(4);
      setMatchDuration(15);
    }
  }, [selectedMode]);

  // Sync draft shuffled teams with active teams
  useEffect(() => {
    setDraftShuffledTeams(teams.slice(0, teamCount));
  }, [teams, teamCount]);

  const addMinutesToTime = (timeStr: string, minsToAdd: number): string => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    date.setMinutes(date.getMinutes() + minsToAdd);
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const activeTeams = useMemo(() => {
    return draftShuffledTeams.length > 0
      ? draftShuffledTeams
      : teams.slice(0, teamCount);
  }, [draftShuffledTeams, teams, teamCount]);

  // Trigger Draft Shuffling Animation
  const handleStartDraft = () => {
    setIsDrafting(true);
    let counter = 0;
    const interval = setInterval(() => {
      setDraftShuffledTeams((prev) => {
        const shuffled = [...prev].sort(() => Math.random() - 0.5);
        return shuffled;
      });
      counter++;
      if (counter >= 12) {
        clearInterval(interval);
        setIsDrafting(false);
        setStep(3);
      }
    }, 120);
  };

  // Generate Standings Table (Excludes Sparing & Knockout)
  const standings = useMemo<StandingRow[]>(() => {
    if (selectedMode === "sparing" || selectedMode === "knockout") return [];
    return activeTeams.map((team) => ({
      teamId: team.id,
      teamName: team.name,
      logoLetter: team.logoLetter,
      mp: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      pts: 0,
    }));
  }, [activeTeams, selectedMode]);

  // Generate Fixtures Schedule Dynamically
  const generatedFixtures = useMemo<FixtureMatch[]>(() => {
    let currentTimeCursor = startTime;

    // SCENARIO A: SPARING 1v1
    if (selectedMode === "sparing") {
      const home = activeTeams[0] || teams[0];
      const away = activeTeams[1] || teams[1];

      const b1Start = currentTimeCursor;
      const b1End = addMinutesToTime(b1Start, matchDuration);
      currentTimeCursor = addMinutesToTime(b1End, bufferDuration);

      const b2Start = currentTimeCursor;
      const b2End = addMinutesToTime(b2Start, matchDuration);

      return [
        {
          id: "sp_b1",
          matchday: 1,
          title: "BABAK I",
          stageName: "DUEL SPARING",
          homeTeam: home,
          awayTeam: away,
          homeScore: null,
          awayScore: null,
          status: "SCHEDULED",
          estimatedStartTime: b1Start,
          estimatedEndTime: b1End,
        },
        {
          id: "sp_b2",
          matchday: 2,
          title: "BABAK II",
          stageName: "DUEL SPARING",
          homeTeam: home,
          awayTeam: away,
          homeScore: null,
          awayScore: null,
          status: "SCHEDULED",
          estimatedStartTime: b2Start,
          estimatedEndTime: b2End,
        },
      ];
    }

    // SCENARIO B: SISTEM GUGUR (KNOCKOUT BRACKET)
    if (selectedMode === "knockout") {
      const fixtures: FixtureMatch[] = [];
      let matchCounter = 1;

      const isQuarter = activeTeams.length > 4;
      const round1Title = isQuarter ? "PEREMPAT FINAL" : "SEMIFINAL";

      for (let i = 0; i < activeTeams.length; i += 2) {
        const home = activeTeams[i];
        const away = activeTeams[i + 1] || {
          id: `tbd_${i}`,
          name: "BYE / TBD",
          logoLetter: "TBD",
        };

        const mStart = currentTimeCursor;
        const mEnd = addMinutesToTime(mStart, matchDuration);
        currentTimeCursor = addMinutesToTime(mEnd, bufferDuration);

        fixtures.push({
          id: `ko_${matchCounter}`,
          matchday: 1,
          title: `MATCH ${matchCounter}`,
          stageName: round1Title,
          homeTeam: home,
          awayTeam: away,
          homeScore: null,
          awayScore: null,
          status: "SCHEDULED",
          estimatedStartTime: mStart,
          estimatedEndTime: mEnd,
        });
        matchCounter++;
      }

      if (isQuarter) {
        for (let i = 1; i <= 2; i++) {
          const mStart = currentTimeCursor;
          const mEnd = addMinutesToTime(mStart, matchDuration);
          currentTimeCursor = addMinutesToTime(mEnd, bufferDuration);

          fixtures.push({
            id: `ko_${matchCounter}`,
            matchday: 2,
            title: `SEMIFINAL ${i}`,
            stageName: "SEMIFINAL",
            homeTeam: {
              id: `w_m${i * 2 - 1}`,
              name: `Pemenang Match ${i * 2 - 1}`,
              logoLetter: "TBD",
            },
            awayTeam: {
              id: `w_m${i * 2}`,
              name: `Pemenang Match ${i * 2}`,
              logoLetter: "TBD",
            },
            homeScore: null,
            awayScore: null,
            status: "SCHEDULED",
            estimatedStartTime: mStart,
            estimatedEndTime: mEnd,
          });
          matchCounter++;
        }
      }

      const fStart = currentTimeCursor;
      const fEnd = addMinutesToTime(fStart, matchDuration);

      fixtures.push({
        id: `ko_final`,
        matchday: isQuarter ? 3 : 2,
        title: "GRAND FINAL",
        stageName: "CHAMPIONSHIP MATCH",
        homeTeam: { id: "w_sf1", name: "Finalis A", logoLetter: "FIN" },
        awayTeam: { id: "w_sf2", name: "Finalis B", logoLetter: "FIN" },
        homeScore: null,
        awayScore: null,
        status: "SCHEDULED",
        estimatedStartTime: fStart,
        estimatedEndTime: fEnd,
      });

      return fixtures;
    }

    // SCENARIO C: ROUND ROBIN (TOURNAMENT & FUN GAME)
    const list = [...activeTeams];
    const n = list.length;
    const rawFixtures: Omit<
      FixtureMatch,
      "estimatedStartTime" | "estimatedEndTime"
    >[] = [];
    let matchIdCounter = 1;

    const tempTeams = [...list];
    if (n % 2 !== 0)
      tempTeams.push({ id: "bye", name: "BYE", logoLetter: "-" });

    const numRounds = tempTeams.length - 1;
    const half = tempTeams.length / 2;

    for (let round = 0; round < numRounds; round++) {
      for (let i = 0; i < half; i++) {
        const home = tempTeams[i];
        const away = tempTeams[tempTeams.length - 1 - i];

        if (home.id !== "bye" && away.id !== "bye") {
          rawFixtures.push({
            id: `m_${matchIdCounter++}`,
            matchday: round + 1,
            title: `MATCHDAY ${round + 1}`,
            stageName: "LIGA GRUP",
            homeTeam: home,
            awayTeam: away,
            homeScore: null,
            awayScore: null,
            status: "SCHEDULED",
          });
        }
      }
      tempTeams.splice(1, 0, tempTeams.pop()!);
    }

    if (formatType === "home_away") {
      const secondLeg = rawFixtures.map((f) => ({
        ...f,
        id: `m_${matchIdCounter++}`,
        matchday: f.matchday + numRounds,
        title: `MATCHDAY ${f.matchday + numRounds}`,
        homeTeam: f.awayTeam,
        awayTeam: f.homeTeam,
      }));
      rawFixtures.push(...secondLeg);
    }

    return rawFixtures.map((fixture) => {
      const matchStart = currentTimeCursor;
      const matchEnd = addMinutesToTime(matchStart, matchDuration);
      currentTimeCursor = addMinutesToTime(matchEnd, bufferDuration);

      return {
        ...fixture,
        estimatedStartTime: matchStart,
        estimatedEndTime: matchEnd,
      };
    });
  }, [
    selectedMode,
    activeTeams,
    formatType,
    matchDuration,
    bufferDuration,
    startTime,
    teams,
  ]);

  const totalOperationalSummary = useMemo(() => {
    const totalMatches = generatedFixtures.length;
    const totalPlayTime = totalMatches * matchDuration;
    const totalBufferTime = Math.max(0, totalMatches - 1) * bufferDuration;
    const totalMinutes = totalPlayTime + totalBufferTime;

    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const finishTime =
      generatedFixtures.length > 0
        ? generatedFixtures[generatedFixtures.length - 1].estimatedEndTime
        : startTime;

    return {
      totalMatches,
      formattedDuration:
        hours > 0 ? `${hours} Jam ${mins} Menit` : `${mins} Menit`,
      finishTime,
    };
  }, [generatedFixtures, matchDuration, bufferDuration, startTime]);

  const handleTeamNameChange = (id: string, newName: string) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              name: newName,
              logoLetter: newName.substring(0, 3).toUpperCase() || "KST",
            }
          : t,
      ),
    );
  };

  return (
    <div className="bg-[#0B0E11] min-h-screen text-white font-sans p-4 md:p-8 select-none relative">
      {/* ANIMASI DRAFT OVERLAY */}
      {isDrafting && (
        <div className="fixed inset-0 bg-[#0B0E11]/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 border-4 border-[#CCFF00] border-t-transparent rounded-full animate-spin mb-6 shadow-2xl shadow-[#CCFF00]/40"></div>
          <span className="text-[#CCFF00] font-mono text-xs font-bold uppercase tracking-widest bg-[#CCFF00]/10 px-4 py-1.5 rounded-full border border-[#CCFF00]/30 animate-pulse mb-3">
            KASTABOLA DRAFT SHUFFLE ENGINE
          </span>
          <h2 className="text-2xl md:text-3xl font-black uppercase text-white tracking-tight mb-2">
            MENGACAK UNDIAN POT & BRACKET...
          </h2>
          <p className="text-xs font-mono text-gray-400 max-w-sm">
            Menyusun bagan pertandingan yang adil dan alokasi waktu sewa
            lapangan.
          </p>
        </div>
      )}

      {/* HEADER PAGE */}
      <div className="max-w-6xl mx-auto mb-8 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gray-800 pb-6">
        <div>
          <span className="text-[#CCFF00] font-mono text-xs font-bold uppercase tracking-widest bg-[#CCFF00]/10 px-3 py-1 rounded-full border border-[#CCFF00]/20">
            MATCH CREATOR ENGINE
          </span>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mt-2 text-white">
            {selectedMode === "sparing"
              ? "SPARING 1v1"
              : selectedMode === "fungame"
                ? "FUN GAME / INTERNAL"
                : selectedMode === "knockout"
                  ? "TURNAMEN SISTEM GUGUR"
                  : "MINI LEAGUE"}
          </h1>
        </div>

        {/* STEP PROGRESS INDICATOR */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <div
            className={`px-3 py-1.5 rounded-lg border font-bold ${step === 1 ? "bg-[#CCFF00] text-[#0B0E11] border-[#CCFF00]" : "bg-[#14181F] text-gray-400 border-gray-800"}`}
          >
            1. MODE
          </div>
          <span className="text-gray-600">➔</span>
          <div
            className={`px-3 py-1.5 rounded-lg border font-bold ${step === 2 ? "bg-[#CCFF00] text-[#0B0E11] border-[#CCFF00]" : "bg-[#14181F] text-gray-400 border-gray-800"}`}
          >
            2. CONFIG & VENUE
          </div>
          <span className="text-gray-600">➔</span>
          <div
            className={`px-3 py-1.5 rounded-lg border font-bold ${step === 3 ? "bg-[#CCFF00] text-[#0B0E11] border-[#CCFF00]" : "bg-[#14181F] text-gray-400 border-gray-800"}`}
          >
            3. PREVIEW & DRAW
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* ================= STEP 1: CHOOSE GAME MODE ================= */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-gray-300 uppercase tracking-wider text-center mb-6">
              PILIH FORMAT PERTANDINGAN
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
              {/* 1. SPARING CARD */}
              <div
                onClick={() => setSelectedMode("sparing")}
                className={`bg-[#14181F] rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl ${
                  selectedMode === "sparing"
                    ? "border-2 border-[#CCFF00] shadow-[#CCFF00]/10 scale-[1.02] opacity-100"
                    : "border border-gray-800 hover:border-[#CCFF00]/60 opacity-80 hover:opacity-100 hover:scale-[1.01]"
                }`}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#CCFF00]/5 rounded-full blur-2xl group-hover:bg-[#CCFF00]/15 transition-all pointer-events-none" />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-[#CCFF00] font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider">
                      MODE DUAL
                    </span>
                    <Swords
                      className={`w-6 h-6 transition-transform group-hover:scale-110 ${selectedMode === "sparing" ? "text-[#CCFF00]" : "text-gray-400 group-hover:text-[#CCFF00]"}`}
                    />
                  </div>

                  <div>
                    <h3 className="text-xl font-black uppercase text-white group-hover:text-[#CCFF00] transition-colors">
                      SPARING 1v1
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      Duel 2 tim Babak I & II dengan pencatatan statistik penuh
                      & koefisien rating.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs relative z-10">
                  <span className="text-[#FFA800] font-bold">2 TIM ACTIVE</span>
                  <span
                    className={`font-bold flex items-center gap-1 transition-transform ${selectedMode === "sparing" ? "text-[#CCFF00]" : "text-gray-500 group-hover:text-white group-hover:translate-x-1"}`}
                  >
                    {selectedMode === "sparing" ? "TERPILIH ✓" : "PILIH MODE ➔"}
                  </span>
                </div>
              </div>

              {/* 2. FUN GAME CARD */}
              <div
                onClick={() => setSelectedMode("fungame")}
                className={`bg-[#14181F] rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl ${
                  selectedMode === "fungame"
                    ? "border-2 border-[#CCFF00] shadow-[#CCFF00]/10 scale-[1.02] opacity-100"
                    : "border border-gray-800 hover:border-[#CCFF00]/60 opacity-80 hover:opacity-100 hover:scale-[1.01]"
                }`}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#CCFF00]/5 rounded-full blur-2xl group-hover:bg-[#CCFF00]/15 transition-all pointer-events-none" />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-[#CCFF00] font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider">
                      MODE CASUAL
                    </span>
                    <Flame
                      className={`w-6 h-6 transition-transform group-hover:scale-110 ${selectedMode === "fungame" ? "text-[#CCFF00]" : "text-gray-400 group-hover:text-[#CCFF00]"}`}
                    />
                  </div>

                  <div>
                    <h3 className="text-xl font-black uppercase text-white group-hover:text-[#CCFF00] transition-colors">
                      FUN GAME
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      Pecah 3-8 tim komunitas. Gunakan engine rotasi jadwal &
                      estimasi jam sewa.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs relative z-10">
                  <span className="text-[#CCFF00] font-bold">
                    3 - 8 TIM CASUAL
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 transition-transform ${selectedMode === "fungame" ? "text-[#CCFF00]" : "text-gray-500 group-hover:text-white group-hover:translate-x-1"}`}
                  >
                    {selectedMode === "fungame" ? "TERPILIH ✓" : "PILIH MODE ➔"}
                  </span>
                </div>
              </div>

              {/* 3. MINI LEAGUE CARD */}
              <div
                onClick={() => setSelectedMode("tournament")}
                className={`bg-[#14181F] rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl ${
                  selectedMode === "tournament"
                    ? "border-2 border-[#CCFF00] shadow-[#CCFF00]/10 scale-[1.02] opacity-100"
                    : "border border-gray-800 hover:border-[#CCFF00]/60 opacity-80 hover:opacity-100 hover:scale-[1.01]"
                }`}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#CCFF00]/5 rounded-full blur-2xl group-hover:bg-[#CCFF00]/15 transition-all pointer-events-none" />

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-[#CCFF00] font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider">
                      MODE KLASEMEN
                    </span>
                    <Trophy
                      className={`w-6 h-6 transition-transform group-hover:scale-110 ${selectedMode === "tournament" ? "text-[#CCFF00]" : "text-gray-400 group-hover:text-[#CCFF00]"}`}
                    />
                  </div>

                  <div>
                    <h3 className="text-xl font-black uppercase text-white group-hover:text-[#CCFF00] transition-colors">
                      MINI LEAGUE
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      Format kompetisi grup resmi (3-8 tim). Klasemen 3 poin,
                      selisih gol, & undian jadwal.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs relative z-10">
                  <span className="text-[#CCFF00] font-bold">
                    3 - 8 TIM KLASEMEN
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 transition-transform ${selectedMode === "tournament" ? "text-[#CCFF00]" : "text-gray-500 group-hover:text-white group-hover:translate-x-1"}`}
                  >
                    {selectedMode === "tournament"
                      ? "TERPILIH ✓"
                      : "PILIH MODE ➔"}
                  </span>
                </div>
              </div>

              {/* 4. KNOCKOUT CARD */}
              <div
                onClick={() => setSelectedMode("knockout")}
                className={`bg-[#14181F] rounded-3xl p-6 cursor-pointer transition-all duration-300 group relative overflow-hidden flex flex-col justify-between space-y-6 shadow-xl ${
                  selectedMode === "knockout"
                    ? "border-2 border-[#CCFF00] shadow-[#CCFF00]/10 scale-[1.02] opacity-100"
                    : "border border-gray-800 hover:border-[#CCFF00]/60 opacity-80 hover:opacity-100 hover:scale-[1.01]"
                }`}
              >
                {/* Floating Badge Promo */}
                <div className="absolute -top-3.5 right-6 z-20 bg-gradient-to-r from-[#CCFF00] to-[#FFA800] text-[#0B0E11] font-bold text-[9px] px-3 py-0.5 rounded-full uppercase tracking-widest shadow-md">
                  NEW MODE
                </div>

                <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFA800]/5 rounded-full blur-2xl group-hover:bg-[#FFA800]/15 transition-all pointer-events-none" />

                <div className="space-y-4 relative z-10 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="bg-[#FFA800]/10 border border-[#FFA800]/30 text-[#FFA800] font-bold text-[10px] px-3 py-1 rounded-lg uppercase tracking-wider">
                      MODE ELIMINASI
                    </span>
                    <Award
                      className={`w-6 h-6 transition-transform group-hover:scale-110 ${selectedMode === "knockout" ? "text-[#FFA800]" : "text-gray-400 group-hover:text-[#FFA800]"}`}
                    />
                  </div>

                  <div>
                    <h3 className="text-xl font-black uppercase text-white group-hover:text-[#FFA800] transition-colors">
                      SISTEM GUGUR
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      Bagan perempat final ➔ semifinal ➔ final. Sekali kalah
                      langsung gugur!
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs relative z-10">
                  <span className="text-[#FFA800] font-bold">
                    4 / 8 TIM KNOCKOUT
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 transition-transform ${selectedMode === "knockout" ? "text-[#CCFF00]" : "text-gray-500 group-hover:text-white group-hover:translate-x-1"}`}
                  >
                    {selectedMode === "knockout"
                      ? "TERPILIH ✓"
                      : "PILIH MODE ➔"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <button
                onClick={() => setStep(2)}
                className="bg-[#CCFF00] text-[#0B0E11] font-black px-8 py-4 rounded-xl uppercase tracking-wider text-sm hover:bg-white transition-colors"
              >
                Lanjut ke Konfigurasi Operasional ➔
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 2: CONFIGURATION ================= */}
        {step === 2 && (
          <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 md:p-8 space-y-8">
            <div>
              <h2 className="text-xl font-bold uppercase tracking-wide text-white mb-1">
                KONFIGURASI {selectedMode.toUpperCase()} & PARAMETER OPERASIONAL
              </h2>
              <p className="text-xs text-gray-400">
                Atur tim, durasi pertandingan, dan estimasi waktu sewa lapangan.
              </p>
            </div>

            {/* 1. JUMLAH TIM SELECTOR */}
            {selectedMode === "knockout" ? (
              <div className="space-y-3">
                <label className="text-xs font-mono font-bold text-[#FFA800] uppercase tracking-wider block">
                  1. Pilih Bracket Sistem Gugur
                </label>
                <div className="flex gap-3">
                  {[4, 8].map((num) => (
                    <button
                      key={num}
                      onClick={() => setTeamCount(num)}
                      className={`px-8 py-3 rounded-xl font-mono font-black text-sm transition-all ${
                        teamCount === num
                          ? "bg-[#CCFF00] text-[#0B0E11] scale-105 shadow-lg shadow-[#CCFF00]/20"
                          : "bg-[#1A1F26] text-gray-300 border border-gray-800 hover:border-gray-700"
                      }`}
                    >
                      {num} TIM (
                      {num === 4
                        ? "SEMIFINAL & FINAL"
                        : "PEREMPAT FINAL ➔ FINAL"}
                      )
                    </button>
                  ))}
                </div>
              </div>
            ) : selectedMode !== "sparing" ? (
              <div className="space-y-3">
                <label className="text-xs font-mono font-bold text-[#FFA800] uppercase tracking-wider block">
                  1. Jumlah Tim Peserta (3 - 8 TIM)
                </label>
                <div className="flex flex-wrap gap-3">
                  {[3, 4, 5, 6, 7, 8].map((num) => (
                    <button
                      key={num}
                      onClick={() => setTeamCount(num)}
                      className={`px-6 py-3 rounded-xl font-mono font-black text-sm transition-all ${
                        teamCount === num
                          ? "bg-[#CCFF00] text-[#0B0E11] scale-105 shadow-lg shadow-[#CCFF00]/20"
                          : "bg-[#1A1F26] text-gray-300 border border-gray-800 hover:border-gray-700"
                      }`}
                    >
                      {num} TIM
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-[#1A1F26] p-4 rounded-2xl border border-[#FFA800]/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-[#FFA800] font-bold uppercase tracking-wider block">
                    FORMAT SPARING: LOCKED 2 TIM
                  </span>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Satu laga duel langsung yang terbagi menjadi Babak I & Babak
                    II.
                  </p>
                </div>
                <span className="text-xl">⚔️</span>
              </div>
            )}

            {/* 2. FORMAT PERTEMUAN (HANYA DITAMPILKAN UNTUK FUN GAME & MINI LEAGUE) */}
            {(selectedMode === "tournament" || selectedMode === "fungame") && (
              <div className="space-y-3 border-t border-gray-800 pt-6">
                <label className="text-xs font-mono font-bold text-[#FFA800] uppercase tracking-wider block">
                  2. Format Pertemuan
                </label>
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <button
                    onClick={() => setFormatType("single")}
                    className={`p-4 rounded-xl border text-left font-mono text-xs font-bold transition-colors ${
                      formatType === "single"
                        ? "bg-[#1A1F26] border-[#CCFF00] text-[#CCFF00]"
                        : "bg-[#1A1F26]/40 border-gray-800 text-gray-400"
                    }`}
                  >
                    <div className="text-sm font-sans font-bold text-white mb-1">
                      1 Putaran (Single Robin)
                    </div>
                    Setiap tim ketemu 1x
                  </button>
                  <button
                    onClick={() => setFormatType("home_away")}
                    className={`p-4 rounded-xl border text-left font-mono text-xs font-bold transition-colors ${
                      formatType === "home_away"
                        ? "bg-[#1A1F26] border-[#CCFF00] text-[#CCFF00]"
                        : "bg-[#1A1F26]/40 border-gray-800 text-gray-400"
                    }`}
                  >
                    <div className="text-sm font-sans font-bold text-white mb-1">
                      2 Putaran (Home & Away)
                    </div>
                    Setiap tim ketemu 2x
                  </button>
                </div>
              </div>
            )}

            {/* 3. PARAMETER OPERASIONAL */}
            <div className="border-t border-gray-800 pt-6 space-y-6">
              <label className="text-xs font-mono font-bold text-[#CCFF00] uppercase tracking-wider block">
                {selectedMode === "sparing" || selectedMode === "knockout"
                  ? "2."
                  : "3."}{" "}
                Parameter Operasional Matchday & Lapangan
              </label>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#1A1F26] p-4 rounded-2xl border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-gray-300 block">
                    ⏱{" "}
                    {selectedMode === "sparing"
                      ? "Durasi Per Babak"
                      : "Durasi Laga Per Match"}{" "}
                    (Menit)
                  </label>
                  <div className="flex gap-2">
                    {[15, 20, 30, 40, 50, 60].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => setMatchDuration(mins)}
                        className={`flex-1 py-2 rounded-lg font-mono text-xs font-bold ${
                          matchDuration === mins
                            ? "bg-[#CCFF00] text-[#0B0E11]"
                            : "bg-[#0B0E11] text-gray-400 border border-gray-800"
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#1A1F26] p-4 rounded-2xl border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-gray-300 block">
                    Jeda/Buffer Pertukaran Tim (Menit)
                  </label>
                  <div className="flex gap-2">
                    {[2, 3, 5, 10].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => setBufferDuration(mins)}
                        className={`flex-1 py-2 rounded-lg font-mono text-xs font-bold ${
                          bufferDuration === mins
                            ? "bg-[#FFA800] text-[#0B0E11]"
                            : "bg-[#0B0E11] text-gray-400 border border-gray-800"
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#1A1F26] p-4 rounded-2xl border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-gray-300 block">
                    Jam Kick-Off Perdana & Venue
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="bg-[#0B0E11] border border-gray-800 rounded-xl px-3 py-2 font-mono text-xs text-[#CCFF00] font-bold focus:outline-none"
                    />
                    <input
                      type="text"
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      placeholder="Nama Lapangan / Venue"
                      className="bg-[#0B0E11] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none w-full"
                    />
                  </div>
                </div>

                <div className="bg-[#1A1F26] p-4 rounded-2xl border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-gray-300 block">
                    Official / Wasit Pertandingan
                  </label>
                  <input
                    type="text"
                    value={refereeName}
                    onChange={(e) => setRefereeName(e.target.value)}
                    placeholder="Nama Wasit / Penanggung Jawab Lapangan"
                    className="bg-[#0B0E11] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none w-full"
                  />
                </div>
              </div>
            </div>

            {/* 4. LIST INPUT TIM */}
            <div className="space-y-4 border-t border-gray-800 pt-6">
              <label className="text-xs font-mono font-bold text-[#FFA800] uppercase tracking-wider block">
                {selectedMode === "sparing" || selectedMode === "knockout"
                  ? "3."
                  : "4."}{" "}
                Nama Tim Peserta ({teamCount} Tim Terdaftar)
              </label>
              <div className="grid md:grid-cols-2 gap-4">
                {activeTeams.map((team, idx) => (
                  <div
                    key={team.id}
                    className="flex items-center gap-3 bg-[#1A1F26] p-3 rounded-xl border border-gray-800"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#0B0E11] text-[#CCFF00] font-mono font-bold text-xs flex items-center justify-center border border-gray-800">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) =>
                        handleTeamNameChange(team.id, e.target.value)
                      }
                      className="bg-transparent text-white font-semibold text-sm focus:outline-none w-full border-b border-transparent focus:border-[#CCFF00] py-1"
                      placeholder="Masukkan Nama Tim..."
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-6 border-t border-gray-800">
              <button
                onClick={() => setStep(1)}
                className="px-6 py-3 rounded-xl border border-gray-800 text-gray-400 font-bold text-xs uppercase hover:text-white"
              >
                ⬅ Kembali
              </button>
              <button
                onClick={handleStartDraft}
                className="bg-[#CCFF00] text-[#0B0E11] font-black px-8 py-3.5 rounded-xl uppercase tracking-wider text-sm hover:bg-white transition-colors flex items-center gap-2"
              >
                <span>Shuffle Draft & Preview</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 3: GENERATED ENGINE PREVIEW ================= */}
        {step === 3 && (
          <div className="space-y-8 animate-fade-in">
            {/* OPERATIONAL SUMMARY BOARD */}
            <div className="bg-gradient-to-r from-[#14181F] to-[#1A1F26] p-6 rounded-3xl border border-[#CCFF00]/30 shadow-2xl grid md:grid-cols-4 gap-6">
              <div>
                <span className="text-gray-400 text-[10px] font-mono uppercase tracking-widest block mb-1">
                  DURASI OPERASIONAL
                </span>
                <div className="text-2xl font-black text-[#CCFF00] font-mono">
                  {totalOperationalSummary.formattedDuration}
                </div>
                <span className="text-[11px] text-gray-400 font-mono">
                  {startTime} ➔ {totalOperationalSummary.finishTime} WIB
                </span>
              </div>

              <div>
                <span className="text-gray-400 text-[10px] font-mono uppercase tracking-widest block mb-1">
                  SKEMA DRAFT
                </span>
                <div className="text-xl font-black text-white font-mono">
                  {selectedMode === "sparing"
                    ? `2 Babak x ${matchDuration}m`
                    : `${generatedFixtures.length} Matches (${matchDuration}m/game)`}
                </div>
                <span className="text-[11px] text-[#FFA800] font-mono">
                  +{bufferDuration}m Buffer Jeda
                </span>
              </div>

              <div>
                <span className="text-gray-400 text-[10px] font-mono uppercase tracking-widest block mb-1">
                  VENUE / LAPANGAN
                </span>
                <div className="text-sm font-bold text-white truncate mt-1">
                  {venueName}
                </div>
                <span className="text-[11px] text-gray-400 font-mono">
                  Official: {refereeName}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={handleStartDraft}
                  className="px-4 py-3 bg-[#1A1F26] border border-gray-700 text-gray-300 rounded-xl font-mono text-xs font-bold hover:border-[#CCFF00]"
                  title="Kocok ulang undian tim"
                >
                  Re-Draft
                </button>
                <button
                  onClick={() =>
                    alert(
                      "Jadwal & parameter operasional siap disimpan ke database!",
                    )
                  }
                  className="bg-[#CCFF00] text-[#0B0E11] font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider hover:bg-white transition-colors shadow-lg shadow-[#CCFF00]/20"
                >
                  Publis & Lock
                </button>
              </div>
            </div>

            {/* TABEL KLASEMEN UTAMA (HANYA DITAMPILKAN JIKA BUKAN SPARING & BUKAN KNOCKOUT) */}
            {selectedMode !== "sparing" && selectedMode !== "knockout" && (
              <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-[#CCFF00] rounded-full animate-pulse"></div>
                    <h3 className="font-bold text-lg text-white uppercase tracking-wider">
                      KLASEMEN GRUP UTAMA
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-gray-400">
                    SISTEM: 3 POIN (WIN) | 1 POIN (DRAW){" "}
                    {formatType === "home_away" ? "• 2 PUTARAN" : "• 1 PUTARAN"}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="text-gray-500 border-b border-gray-800 uppercase tracking-widest bg-[#0B0E11]">
                        <th className="p-4">POS</th>
                        <th className="p-4">TIM</th>
                        <th className="p-4 text-center">MP</th>
                        <th className="p-4 text-center">W</th>
                        <th className="p-4 text-center">D</th>
                        <th className="p-4 text-center">L</th>
                        <th className="p-4 text-center">GF</th>
                        <th className="p-4 text-center">GA</th>
                        <th className="p-4 text-center">GD</th>
                        <th className="p-4 text-center text-[#CCFF00]">PTS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/60 text-gray-300">
                      {standings.map((row, idx) => (
                        <tr
                          key={row.teamId}
                          className="hover:bg-[#1A1F26] transition-colors"
                        >
                          <td className="p-4 font-bold">
                            <span
                              className={`w-6 h-6 inline-flex items-center justify-center rounded-lg ${
                                idx === 0
                                  ? "bg-[#FFA800] text-[#0B0E11] font-black"
                                  : idx < 3
                                    ? "bg-[#1A1F26] text-[#FFA800] border border-[#FFA800]/30"
                                    : "text-gray-500"
                              }`}
                            >
                              #{idx + 1}
                            </span>
                          </td>
                          <td className="p-4 font-sans font-bold text-sm text-white">
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-md bg-[#0B0E11] border border-gray-700 flex items-center justify-center text-[10px] text-[#CCFF00] font-mono">
                                {row.logoLetter}
                              </span>
                              {row.teamName}
                            </div>
                          </td>
                          <td className="p-4 text-center font-bold text-gray-400">
                            {row.mp}
                          </td>
                          <td className="p-4 text-center text-gray-400">
                            {row.w}
                          </td>
                          <td className="p-4 text-center text-gray-400">
                            {row.d}
                          </td>
                          <td className="p-4 text-center text-gray-400">
                            {row.l}
                          </td>
                          <td className="p-4 text-center text-gray-400">
                            {row.gf}
                          </td>
                          <td className="p-4 text-center text-gray-400">
                            {row.ga}
                          </td>
                          <td className="p-4 text-center font-bold text-gray-300">
                            {row.gd > 0 ? `+${row.gd}` : row.gd}
                          </td>
                          <td className="p-4 text-center font-black text-sm text-[#CCFF00] bg-[#CCFF00]/5">
                            {row.pts}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PECAHAN MATCHDAY / BAGAN BRACKET KNOCKOUT */}
            <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-800">
                <h3 className="font-bold text-lg text-white uppercase tracking-wider">
                  {selectedMode === "sparing"
                    ? "SKEDUL BABAK SPARING 1v1"
                    : selectedMode === "knockout"
                      ? "BAGAN SISTEM GUGUR"
                      : "JADWAL MATCHDAY"}
                </h3>
                <span className="text-xs font-mono text-[#FFA800]">
                  TOTAL {generatedFixtures.length} LAGA
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {generatedFixtures.map((fixture) => (
                  <div
                    key={fixture.id}
                    className="bg-[#1A1F26] p-4 rounded-2xl border border-gray-800/80 flex items-center justify-between hover:border-[#CCFF00]/40 transition-colors"
                  >
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 mb-2 border-b border-gray-800 pb-1">
                        <span className="text-[#FFA800] font-bold">
                          {fixture.stageName} • {fixture.title}
                        </span>
                        <span className="text-[#CCFF00] font-bold">
                          {fixture.estimatedStartTime} -{" "}
                          {fixture.estimatedEndTime} WIB
                        </span>
                      </div>

                      {/* Home vs Away Row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded bg-[#0B0E11] text-[#FFA800] font-mono text-[10px] flex items-center justify-center font-bold border border-gray-800">
                            {fixture.homeTeam.logoLetter}
                          </span>
                          <span className="font-bold text-xs text-white">
                            {fixture.homeTeam.name}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-xs text-gray-500">
                          VS
                        </span>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-xs text-white">
                            {fixture.awayTeam.name}
                          </span>
                          <span className="w-6 h-6 rounded bg-[#0B0E11] text-gray-400 font-mono text-[10px] flex items-center justify-center font-bold border border-gray-800">
                            {fixture.awayTeam.logoLetter}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
