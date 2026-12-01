'use client';

import React from 'react';
import { useVacantMatches } from '@/features/open-matches/hooks/useOpenMatches';
import { OpenMatchCard } from '@/features/open-matches/components/OpenMatchCard';
import { CreateOpenMatchDialog } from '@/features/open-matches/components/CreateOpenMatchDialog';
import { Loader2 } from 'lucide-react';

export default function OpenMatchPage() {
  const { data: matches, isLoading, isError } = useVacantMatches();

  return (
    <div className="bg-[#0B0E11] min-h-screen text-white font-sans p-4 md:p-8 select-none relative">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* HEADER PAGE */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-6">
          <div>
            <span className="text-[#CCFF00] font-mono text-xs font-bold uppercase tracking-widest bg-[#CCFF00]/10 px-3 py-1 rounded-full border border-[#CCFF00]/20">
              KASTABOLA COMMUNITY ENGINE
            </span>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mt-2 text-white">
              MAIN BARENG & SPARING FEED
            </h1>
            <p className="text-xs font-mono text-gray-400 mt-1">
              Cari slot kosong main futsal/minisoccer atau sparing komunitas di venue terdekat.
            </p>
          </div>
          
          <CreateOpenMatchDialog />
        </div>

        {/* CONTENT FEED GRID */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 space-y-3">
            <div className="w-12 h-12 border-4 border-[#CCFF00] border-t-transparent rounded-full animate-spin shadow-lg shadow-[#CCFF00]/20" />
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#CCFF00]">
              MEMUAT FEED MAIN BARENG...
            </p>
          </div>
        ) : isError ? (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-6 rounded-3xl text-center font-mono text-xs">
            GAGAL MENGAMBIL DATA PERTANDINGAN TERBUKA. SILAKAN COBA LAGI.
          </div>
        ) : matches && matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <OpenMatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <div className="bg-[#14181F] border border-gray-800 rounded-3xl p-12 text-center text-gray-400 space-y-3">
            <div className="text-4xl mb-2">⚽</div>
            <h3 className="text-lg font-black uppercase text-white tracking-wide">
              BELUM ADA MAIN BARENG YANG OPEN
            </h3>
            <p className="text-xs font-mono text-gray-400 max-w-sm mx-auto">
              Jadilah yang pertama membuat open match di venue terdekat untuk komunitasmu!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}