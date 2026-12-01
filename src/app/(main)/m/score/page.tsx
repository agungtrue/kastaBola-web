'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

interface Player {
  id: number;
  number: number;
  name: string;
  goals: number;
  assists: number;
  yellowCard: boolean;
  redCard: boolean;
}

interface GoalEvent {
  id: string;
  scorerName: string;
  assistantName: string | null;
  minute: number;
  team: 'home' | 'away';
}

interface CardEvent {
  id: string;
  playerName: string;
  minute: number;
  team: 'home' | 'away';
  cardType: 'yellow' | 'red';
}

function ScoreboardContent() {
  const searchParams = useSearchParams();

  // Extract matchId & refereeToken from URL
  const matchId = searchParams.get('matchId') || 'MATCH-DEMO-001';
  const refereeToken = searchParams.get('token') || 'REF-SESSION-ACTIVE';

  const [matchStatus, setMatchStatus] = useState<'SCHEDULED' | 'LIVE' | 'FINISHED'>('SCHEDULED');

  const [homeTeam, setHomeTeam] = useState({ name: 'BINGUNG FC', score: 0, logoLetter: 'BFC' });
  const [awayTeam, setAwayTeam] = useState({ name: 'LUTHFI & FRIENDS JAYA', score: 0, logoLetter: 'LAF' });

  const [goalEvents, setGoalEvents] = useState<GoalEvent[]>([]);
  const [cardEvents, setCardEvents] = useState<CardEvent[]>([]);

  // Live Match Timer Engine
  const [seconds, setSeconds] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);

  const [selectedPlayer, setSelectedPlayer] = useState<{ player: Player; team: 'home' | 'away' } | null>(null);
  const [modalStep, setModalStep] = useState<'select_action' | 'select_assist'>('select_action');
  const [isFinishConfirmOpen, setIsFinishConfirmOpen] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerActive && matchStatus !== 'FINISHED') {
      interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    } else if (!isTimerActive && interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, matchStatus]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentMatchMinute = () => Math.floor(seconds / 60) + 1;

  // Mock Lineup Data
  const [homeLineup, setHomeLineup] = useState<Player[]>([
    { id: 1, number: 1, name: 'SDA (GK)', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 2, number: 3, name: 'ULIS', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 3, number: 10, name: 'DONS', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 4, number: 8, name: 'ZEKAI', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 5, number: 84, name: 'SUNNY', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 6, number: 88, name: 'INS', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 14, number: 12, name: 'MR', goals: 0, assists: 0, yellowCard: false, redCard: false },
  ]);

  const [awayLineup, setAwayLineup] = useState<Player[]>([
    { id: 7, number: 12, name: 'Rendra (GK)', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 8, number: 4, name: 'Hendra Saputra', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 9, number: 8, name: 'Gilang Ramadhan', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 10, number: 11, name: 'Irfan Bachdim', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 11, number: 20, name: 'Joko Susilo', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 12, number: 21, name: 'Arba', goals: 0, assists: 0, yellowCard: false, redCard: false },
    { id: 13, number: 22, name: 'LUTHFI IBNU', goals: 0, assists: 0, yellowCard: false, redCard: false },
  ]);

  const handleToggleTimer = () => {
    if (matchStatus === 'FINISHED') return;
    if (matchStatus === 'SCHEDULED') setMatchStatus('LIVE');
    setIsTimerActive(!isTimerActive);
  };

  // 1. Initial Action (Goal / Yellow / Red Card)
  const handleInitialAction = (action: 'trigger_goal' | 'yellow' | 'red') => {
    if (!selectedPlayer || matchStatus === 'FINISHED') return;

    const isHome = selectedPlayer.team === 'home';
    const lineup = isHome ? homeLineup : awayLineup;
    const setLineup = isHome ? setHomeLineup : setAwayLineup;

    if (action === 'trigger_goal') {
      setModalStep('select_assist');
      return;
    }

    const updatedLineup = lineup.map((p) => {
      if (p.id === selectedPlayer.player.id) {
        if (action === 'yellow') return { ...p, yellowCard: !p.yellowCard };
        if (action === 'red') return { ...p, redCard: !p.redCard };
      }
      return p;
    });

    setLineup(updatedLineup);
    setCardEvents((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        playerName: selectedPlayer.player.name,
        minute: getCurrentMatchMinute(),
        team: selectedPlayer.team,
        cardType: action,
      },
    ]);
    closeModal();
  };

  // 2. Finalize Goal & Assist
  const handleFinalizeGoal = (assistantPlayer: Player | null) => {
    if (!selectedPlayer || matchStatus === 'FINISHED') return;

    const isHome = selectedPlayer.team === 'home';
    const lineup = isHome ? homeLineup : awayLineup;
    const setLineup = isHome ? setHomeLineup : setAwayLineup;

    if (isHome) setHomeTeam((prev) => ({ ...prev, score: prev.score + 1 }));
    else setAwayTeam((prev) => ({ ...prev, score: prev.score + 1 }));

    const updatedLineup = lineup.map((p) => {
      if (p.id === selectedPlayer.player.id) return { ...p, goals: p.goals + 1 };
      if (assistantPlayer && p.id === assistantPlayer.id) return { ...p, assists: p.assists + 1 };
      return p;
    });

    setLineup(updatedLineup);
    setGoalEvents((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        scorerName: selectedPlayer.player.name,
        assistantName: assistantPlayer ? assistantPlayer.name : null,
        minute: getCurrentMatchMinute(),
        team: selectedPlayer.team,
      },
    ]);

    closeModal();
  };

  const closeModal = () => {
    setSelectedPlayer(null);
    setModalStep('select_action');
  };

  const handleAnnulGoal = (eventId: string) => {
    if (matchStatus === 'FINISHED') return;
    const event = goalEvents.find((e) => e.id === eventId);
    if (!event) return;

    const isHome = event.team === 'home';
    const lineup = isHome ? homeLineup : awayLineup;
    const setLineup = isHome ? setHomeLineup : setAwayLineup;

    if (isHome) setHomeTeam((prev) => ({ ...prev, score: Math.max(0, prev.score - 1) }));
    else setAwayTeam((prev) => ({ ...prev, score: Math.max(0, prev.score - 1) }));

    const rolledBackLineup = lineup.map((p) => {
      if (p.name === event.scorerName) return { ...p, goals: Math.max(0, p.goals - 1) };
      if (event.assistantName && p.name === event.assistantName) return { ...p, assists: Math.max(0, p.assists - 1) };
      return p;
    });

    setLineup(rolledBackLineup);
    setGoalEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  const handleAnnulCard = (eventId: string) => {
    if (matchStatus === 'FINISHED') return;
    const event = cardEvents.find((e) => e.id === eventId);
    if (!event) return;

    const isHome = event.team === 'home';
    const lineup = isHome ? homeLineup : awayLineup;
    const setLineup = isHome ? setHomeLineup : setAwayLineup;

    const rolledBackLineup = lineup.map((p) => {
      if (p.name === event.playerName) {
        if (event.cardType === 'yellow') return { ...p, yellowCard: false };
        if (event.cardType === 'red') return { ...p, redCard: false };
      }
      return p;
    });

    setLineup(rolledBackLineup);
    setCardEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  // FINISH MATCH TRIGGER
  const handleExecuteFinishMatch = () => {
    setIsTimerActive(false);
    setMatchStatus('FINISHED');
    setIsFinishConfirmOpen(false);

    const matchSummaryPayload = {
      matchId,
      refereeToken,
      finalScore: { home: homeTeam.score, away: awayTeam.score },
      durationSeconds: seconds,
      goalEvents,
      cardEvents,
    };

    // console.log('Publishing Match Settlement to API Backend:', matchSummaryPayload);
    alert('Match Selesai! Data pertandingan dan statistik resmi dikunci.');
  };

  return (
    <div className="bg-[#0B0E11] min-h-screen text-white font-sans p-4 md:p-6 select-none">
      
      {/* AUTHORIZED REFEREE SESSION BAR */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-center justify-between bg-[#14181F] border border-gray-800 rounded-2xl px-5 py-3 text-xs font-mono gap-3">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#CCFF00] animate-pulse" />
          <span className="text-gray-400">ID LAGA: <strong className="text-white">{matchId}</strong></span>
          <span className="text-gray-600">|</span>
          <span className="text-gray-400">TOKEN WASIT: <strong className="text-[#CCFF00]">{refereeToken.substring(0, 10)}...</strong></span>
        </div>

        <div className="flex items-center gap-2">
          {matchStatus === 'FINISHED' ? (
            <span className="bg-red-500/10 text-red-400 border border-red-500/30 px-3 py-1 rounded-full font-bold">
              🔒 LAGA DIKUNCI (FINISHED)
            </span>
          ) : (
            <button
              onClick={() => setIsFinishConfirmOpen(true)}
              className="bg-red-600 hover:bg-red-500 text-white font-black px-4 py-1.5 rounded-xl uppercase tracking-wider text-[11px] transition-colors"
            >
              🏁 Selesaikan Laga
            </button>
          )}
        </div>
      </div>

      {/* PAPAN SKOR UTAMA */}
      <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-6 md:p-8 max-w-4xl mx-auto shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
          {/* Home */}
          <div className="flex flex-col items-center flex-1 text-center">
            <div className="w-16 h-16 bg-[#1A1F26] border-2 border-[#FFA800] rounded-2xl flex items-center justify-center font-black text-xl text-[#FFA800] mb-3">
              {homeTeam.logoLetter}
            </div>
            <h2 className="font-bold text-lg md:text-xl text-white mb-2">{homeTeam.name}</h2>
            <div className="text-6xl font-black text-[#FFA800] font-mono">{homeTeam.score}</div>
          </div>

          {/* Timer Section */}
          <div className="flex flex-col items-center justify-center px-6 border-y md:border-y-0 md:border-x border-gray-800 py-4 md:py-0 min-w-[200px]">
            <span className="font-mono text-gray-400 font-bold tracking-widest text-xs mb-1">
              {matchStatus === 'FINISHED' ? 'LAGA SELESAI' : seconds >= 2700 ? 'BABAK II' : 'BABAK I'}
            </span>
            <div className="text-4xl font-black font-mono tracking-wider text-[#CCFF00] bg-[#0B0E11] px-4 py-2 rounded-xl border border-gray-800 min-w-[120px] text-center">
              {formatTime(seconds)}
            </div>

            {matchStatus !== 'FINISHED' && (
              <button
                onClick={handleToggleTimer}
                className={`mt-3 px-4 py-1.5 rounded-lg text-xs font-mono font-bold uppercase border transition-colors ${
                  isTimerActive
                    ? 'bg-red-600/10 border-red-500 text-red-500'
                    : 'bg-[#CCFF00]/10 border-[#CCFF00] text-[#CCFF00]'
                }`}
              >
                {isTimerActive ? '⏸ Pause' : '▶ Start'}
              </button>
            )}
          </div>

          {/* Away */}
          <div className="flex flex-col items-center flex-1 text-center">
            <div className="w-16 h-16 bg-[#1A1F26] border-2 border-gray-600 rounded-2xl flex items-center justify-center font-black text-xl text-gray-300 mb-3">
              {awayTeam.logoLetter}
            </div>
            <h2 className="font-bold text-lg md:text-xl text-white mb-2">{awayTeam.name}</h2>
            <div className="text-6xl font-black text-white font-mono">{awayTeam.score}</div>
          </div>
        </div>

        {/* TIMELINE EVENT LIST */}
        <div className="border-t border-gray-800/80 mt-8 pt-6 grid grid-cols-2 gap-6 text-xs font-mono text-gray-300">
          {/* Home Events */}
          <div className="space-y-2 border-r border-gray-800/50 pr-4">
            {goalEvents.filter((e) => e.team === 'home').map((event) => (
              <div key={event.id} className="flex items-center justify-between bg-[#1A1F26]/40 px-3 py-2 rounded-lg group border border-transparent hover:border-red-500/30">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[#FFA800]">⚽</span>
                  <span className="font-bold text-white">{event.scorerName}</span>
                  {event.assistantName && <span className="text-gray-400 text-[11px]">🎯 {event.assistantName}</span>}
                  <span className="text-[#CCFF00] font-bold">({event.minute}')</span>
                </div>
                {matchStatus !== 'FINISHED' && (
                  <button onClick={() => handleAnnulGoal(event.id)} className="text-gray-500 hover:text-red-500 font-bold opacity-0 group-hover:opacity-100 px-1">✕</button>
                )}
              </div>
            ))}
            {cardEvents.filter((e) => e.team === 'home').map((event) => (
              <div key={event.id} className="flex items-center justify-between bg-[#1A1F26]/20 px-3 py-2 rounded-lg group border border-transparent hover:border-red-500/30">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-3.5 rounded-sm inline-block ${event.cardType === 'yellow' ? 'bg-yellow-400' : 'bg-red-600'}`} />
                  <span className="text-gray-300">{event.playerName}</span>
                  <span className="text-gray-500">({event.minute}')</span>
                </div>
                {matchStatus !== 'FINISHED' && (
                  <button onClick={() => handleAnnulCard(event.id)} className="text-gray-500 hover:text-red-500 font-bold opacity-0 group-hover:opacity-100 px-1">✕</button>
                )}
              </div>
            ))}
          </div>

          {/* Away Events */}
          <div className="space-y-2 pl-4">
            {goalEvents.filter((e) => e.team === 'away').map((event) => (
              <div key={event.id} className="flex items-center justify-between bg-[#1A1F26]/40 px-3 py-2 rounded-lg group border border-transparent hover:border-red-500/30">
                {matchStatus !== 'FINISHED' && (
                  <button onClick={() => handleAnnulGoal(event.id)} className="text-gray-500 hover:text-red-500 font-bold opacity-0 group-hover:opacity-100 px-1">✕</button>
                )}
                <div className="flex items-center gap-1.5 flex-wrap justify-end w-full text-right">
                  <span className="text-[#CCFF00] font-bold">({event.minute}')</span>
                  {event.assistantName && <span className="text-gray-400 text-[11px]">🎯 {event.assistantName}</span>}
                  <span className="font-bold text-white">{event.scorerName}</span>
                  <span className="text-[#FFA800]">⚽</span>
                </div>
              </div>
            ))}
            {cardEvents.filter((e) => e.team === 'away').map((event) => (
              <div key={event.id} className="flex items-center justify-between bg-[#1A1F26]/20 px-3 py-2 rounded-lg group border border-transparent hover:border-red-500/30">
                {matchStatus !== 'FINISHED' && (
                  <button onClick={() => handleAnnulCard(event.id)} className="text-gray-500 hover:text-red-500 font-bold opacity-0 group-hover:opacity-100 px-1">✕</button>
                )}
                <div className="flex items-center gap-1.5 justify-end w-full text-right">
                  <span className="text-gray-500">({event.minute}')</span>
                  <span className="text-gray-300">{event.playerName}</span>
                  <span className={`w-2.5 h-3.5 rounded-sm inline-block ${event.cardType === 'yellow' ? 'bg-yellow-400' : 'bg-red-600'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RENDER LINE-UP TAP CARDS */}
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 mt-8">
        {/* Home Lineup */}
        <div className="bg-[#14181F]/50 border border-gray-800 p-6 rounded-2xl">
          <h3 className="font-bold text-sm text-[#FFA800] tracking-wide mb-4 uppercase">LINE-UP {homeTeam.name}</h3>
          <div className="space-y-2">
            {homeLineup.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  if (['FINISHED', 'SCHEDULED'].includes(matchStatus)) return;
                  setSelectedPlayer({ player: p, team: 'home' });
                  setModalStep('select_action');
                }}
                className={`bg-[#1A1F26] border border-gray-800/60 p-4 rounded-xl flex items-center justify-between transition-all ${
                  !!['FINISHED', 'SCHEDULED'].includes(matchStatus) ? 'opacity-60 cursor-not-allowed' : 'hover:bg-[#232933] cursor-pointer active:scale-[0.99]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-lg bg-[#0B0E11] text-gray-300 flex items-center justify-center font-mono font-bold text-sm border border-gray-700">
                    {p.number}
                  </span>
                  <span className="font-semibold text-white/90 text-sm">{p.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  {p.goals > 0 && <span className="bg-[#FFA800]/10 text-[#FFA800] px-2 py-0.5 rounded">⚽ {p.goals}</span>}
                  {p.assists > 0 && <span className="bg-[#CCFF00]/10 text-[#CCFF00] px-2 py-0.5 rounded">🎯 {p.assists}</span>}
                  {p.yellowCard && <span className="w-3 h-4 bg-yellow-400 rounded-sm inline-block" />}
                  {p.redCard && <span className="w-3 h-4 bg-red-600 rounded-sm inline-block" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Away Lineup */}
        <div className="bg-[#14181F]/50 border border-gray-800 p-6 rounded-2xl">
          <h3 className="font-bold text-sm text-white tracking-wide mb-4 uppercase">LINE-UP {awayTeam.name}</h3>
          <div className="space-y-2">
            {awayLineup.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  if (['FINISHED', 'SCHEDULED'].includes(matchStatus)) return;
                  setSelectedPlayer({ player: p, team: 'away' });
                  setModalStep('select_action');
                }}
                className={`bg-[#1A1F26] border border-gray-800/60 p-4 rounded-xl flex items-center justify-between transition-all ${
                  !!['FINISHED', 'SCHEDULED'].includes(matchStatus) ? 'opacity-60 cursor-not-allowed' : 'hover:bg-[#232933] cursor-pointer active:scale-[0.99]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-lg bg-[#0B0E11] text-gray-300 flex items-center justify-center font-mono font-bold text-sm border border-gray-700">
                    {p.number}
                  </span>
                  <span className="font-semibold text-white/90 text-sm">{p.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  {p.goals > 0 && <span className="bg-[#FFA800]/10 text-[#FFA800] px-2 py-0.5 rounded">⚽ {p.goals}</span>}
                  {p.assists > 0 && <span className="bg-[#CCFF00]/10 text-[#CCFF00] px-2 py-0.5 rounded">🎯 {p.assists}</span>}
                  {p.yellowCard && <span className="w-3 h-4 bg-yellow-400 rounded-sm inline-block" />}
                  {p.redCard && <span className="w-3 h-4 bg-red-600 rounded-sm inline-block" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MULTI-STEP ACTION MODAL */}
      {selectedPlayer && matchStatus !== 'FINISHED' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center z-50 p-4">
          <div className="bg-[#14181F] border border-gray-800 w-full max-w-md rounded-t-3xl md:rounded-3xl p-6 shadow-2xl">
            {modalStep === 'select_action' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h4 className="font-bold text-white">#{selectedPlayer.player.number} - {selectedPlayer.player.name}</h4>
                  <button onClick={closeModal} className="text-gray-400 font-mono">✕</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <button onClick={() => handleInitialAction('trigger_goal')} className="flex flex-col items-center justify-center p-4 bg-[#1A1F26] hover:bg-[#FFA800] text-white hover:text-[#0B0E11] border border-gray-800 rounded-xl font-bold gap-2 text-xs uppercase tracking-wider">
                    <span className="text-xl">⚽</span><span>Goal</span>
                  </button>
                  <button onClick={() => handleInitialAction('yellow')} className="flex flex-col items-center justify-center p-4 bg-[#1A1F26] hover:bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl font-bold gap-2 text-xs uppercase tracking-wider">
                    <span className="w-3.5 h-5 bg-yellow-400 rounded-sm shadow-sm" /><span>Kuning</span>
                  </button>
                  <button onClick={() => handleInitialAction('red')} className="flex flex-col items-center justify-center p-4 bg-[#1A1F26] hover:bg-red-600/10 border border-red-600/20 text-red-500 rounded-xl font-bold gap-2 text-xs uppercase tracking-wider">
                    <span className="w-3.5 h-5 bg-red-600 rounded-sm shadow-sm" /><span>Merah</span>
                  </button>
                </div>
              </div>
            )}

            {modalStep === 'select_assist' && (
              <div>
                <div className="mb-4">
                  <span className="text-[11px] font-mono text-[#CCFF00] uppercase tracking-widest block mb-1">Langkah 2: Validasi Assist</span>
                  <h4 className="font-bold text-white">Siapa pembuat assist untuk <span className="text-[#FFA800]">{selectedPlayer.player.name}</span>?</h4>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 my-4">
                  {(selectedPlayer.team === 'home' ? homeLineup : awayLineup)
                    .filter((p) => p.id !== selectedPlayer.player.id)
                    .map((teammate) => (
                      <button key={teammate.id} onClick={() => handleFinalizeGoal(teammate)} className="w-full text-left bg-[#1A1F26] hover:bg-[#CCFF00] text-white hover:text-[#0B0E11] p-3 rounded-xl text-sm font-semibold transition-colors flex items-center gap-3">
                        <span className="w-6 h-6 rounded bg-[#0B0E11]/40 text-xs font-mono flex items-center justify-center font-bold">{teammate.number}</span>
                        {teammate.name}
                      </button>
                    ))}
                </div>
                <button onClick={() => handleFinalizeGoal(null)} className="w-full bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider border border-gray-800">
                  🚫 Gol Mandiri / Tanpa Assist
                </button>
              </div>
            )}

            <button onClick={closeModal} className="w-full text-center mt-6 py-2.5 border border-gray-800 rounded-xl font-medium text-xs text-gray-400 hover:text-white transition-colors uppercase tracking-wider">
              Kembali ke Papan Skor
            </button>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: FINISH MATCH */}
      {isFinishConfirmOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#14181F] border border-gray-800 w-full max-w-sm rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 border border-red-500/30 flex items-center justify-center mx-auto text-xl">
              🏁
            </div>
            <h3 className="font-bold text-white text-base uppercase">Selesaikan Pertandingan?</h3>
            <p className="text-xs text-gray-400 font-mono leading-relaxed">
              Skor akhir <strong className="text-white">{homeTeam.score} - {awayTeam.score}</strong> akan dikunci. Statistik gol dan kartu akan langsung dipublikasikan.
            </p>
            <div className="flex gap-3 pt-2 font-mono text-xs">
              <button onClick={() => setIsFinishConfirmOpen(false)} className="flex-1 bg-gray-800 text-gray-300 font-bold py-3 rounded-xl uppercase">
                Batal
              </button>
              <button onClick={handleExecuteFinishMatch} className="flex-1 bg-red-600 hover:bg-red-500 text-white font-black py-3 rounded-xl uppercase shadow-lg shadow-red-600/20">
                Ya, Lock Laga
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function IntegratedScoreboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-mono text-xs text-gray-400">Loading Scoreboard Engine...</div>}>
      <ScoreboardContent />
    </Suspense>
  );
}