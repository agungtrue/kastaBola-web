"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { TacticalPlayer, FormationPreset } from "../types";
import { Shield, Sparkles, Move, Download } from "lucide-react";

interface TacticalBoardProps {
  formation: FormationPreset;
  isEditable?: boolean; // True jika ingin drag-and-drop ala PES pre-match
  onPlayerClick?: (player: TacticalPlayer) => void;
  title?: string;
}

export const TacticalBoard: React.FC<TacticalBoardProps> = ({
  formation,
  isEditable = false,
  onPlayerClick,
  title = "FORMASI STRATEGI LAGA",
}) => {
  const [players, setPlayers] = useState<TacticalPlayer[]>(formation.players);
  const [selectedPlayer, setSelectedPlayer] = useState<TacticalPlayer | null>(
    formation.players[0] || null
  );

  // Helper warna badge per posisi
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "GK":
        return "bg-orange-500 text-black border-orange-400";
      case "CB":
      case "LB":
      case "RB":
        return "bg-blue-600 text-white border-blue-400";
      case "CM":
      case "LM":
      case "RM":
        return "bg-emerald-500 text-black border-emerald-300";
      default:
        return "bg-red-600 text-white border-red-400"; // ST / FW
    }
  };

  return (
    <div className="bg-[#0B0E11] border border-gray-800 rounded-3xl p-4 md:p-6 text-white font-sans shadow-2xl">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-800 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#CCFF00] font-mono text-[10px] font-bold uppercase tracking-widest bg-[#CCFF00]/10 px-2.5 py-0.5 rounded border border-[#CCFF00]/20">
              {formation.format}
            </span>
            <span className="text-[#FFA800] font-mono text-[10px] font-bold uppercase tracking-widest bg-[#FFA800]/10 px-2.5 py-0.5 rounded border border-[#FFA800]/20">
              {formation.name}
            </span>
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-white mt-1">
            {title}
          </h2>
        </div>

        {isEditable && (
          <div className="flex items-center gap-2 text-xs font-mono text-gray-400 bg-[#14181F] px-3 py-1.5 rounded-xl border border-gray-800">
            <Move className="w-3.5 h-3.5 text-[#CCFF00]" />
            <span>Geser pemain untuk menyesuaikan posisi</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LAPANGAN (PITCH) ================= */}
        <div className="lg:col-span-7 relative w-full aspect-[3/4] max-h-[620px] bg-gradient-to-b from-[#0e2917] via-[#091a0e] to-[#0a2012] border-2 border-emerald-500/30 rounded-3xl overflow-hidden shadow-inner flex items-center justify-center p-4 select-none">
          {/* SVG PITCH LINES */}
          <svg
            className="absolute inset-0 w-full h-full stroke-emerald-500/25 fill-none pointer-events-none"
            strokeWidth="2"
          >
            {/* Outer Boundary */}
            <rect x="5%" y="4%" width="90%" height="92%" rx="16" />
            {/* Halfway Line */}
            <line x1="5%" y1="50%" x2="95%" y2="50%" />
            {/* Center Circle */}
            <circle cx="50%" cy="50%" r="15%" />
            <circle cx="50%" cy="50%" r="1%" className="fill-emerald-500/40" />
            {/* Penalty Area Top */}
            <rect x="25%" y="4%" width="50%" height="16%" />
            {/* Penalty Area Bottom */}
            <rect x="25%" y="80%" width="50%" height="16%" />
            {/* Goal Area Bottom */}
            <rect x="38%" y="90%" width="24%" height="6%" />
            {/* Goal Area Top */}
            <rect x="38%" y="4%" width="24%" height="6%" />
          </svg>

          {/* PLAYERS NODES ON PITCH */}
          {players.map((p) => {
            const isSelected = selectedPlayer?.id === p.id;

            return (
              <motion.div
                key={p.id}
                drag={isEditable}
                dragConstraints={{ left: 0, right: 300, top: 0, bottom: 400 }}
                dragElastic={0.1}
                onClick={() => {
                  setSelectedPlayer(p);
                  if (onPlayerClick) onPlayerClick(p);
                }}
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className="absolute cursor-pointer group flex flex-col items-center z-10"
              >
                {/* Node Circle Player */}
                <div
                  className={`w-11 h-11 rounded-full border-2 flex items-center justify-center font-black text-sm transition-all shadow-lg ${
                    getRoleBadgeColor(p.role)
                  } ${
                    isSelected
                      ? "ring-4 ring-[#CCFF00] scale-110 shadow-[#CCFF00]/40"
                      : "group-hover:scale-105"
                  }`}
                >
                  {p.number}
                </div>

                {/* Name & Role Tag */}
                <div className="mt-1 bg-[#0B0E11]/90 backdrop-blur-md border border-gray-700/80 px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                  <span className="font-bold text-[10px] text-white uppercase tracking-wider truncate max-w-[70px]">
                    {p.nickname}
                  </span>
                  <span className="text-[8px] font-mono font-black text-[#CCFF00]">
                    {p.role}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ================= PANEL TUGAS & ROSTER (SIDEBAR) ================= */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          {/* DAFTAR ROSTER QUICK VIEW */}
          <div className="bg-[#14181F] border border-gray-800 rounded-2xl p-4 space-y-3">
            <span className="text-gray-400 font-bold uppercase tracking-wider block border-b border-gray-800 pb-2">
              DAFTAR SUSUNAN PEMAIN ({players.length})
            </span>

            <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {players.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlayer(p)}
                  className={`p-2 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                    selectedPlayer?.id === p.id
                      ? "bg-[#CCFF00]/10 border-[#CCFF00] text-white"
                      : "bg-[#0B0E11] border-gray-800 hover:border-gray-700 text-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black ${getRoleBadgeColor(
                        p.role
                      )}`}
                    >
                      {p.number}
                    </span>
                    <span className="font-bold truncate">{p.nickname}</span>
                  </div>
                  <span className="text-[9px] text-[#FFA800] font-bold">
                    {p.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* DETAIL TUGAS & PERAN PEMAIN DI-SELECT */}
          {selectedPlayer && (
            <div className="bg-[#14181F] border border-gray-800 rounded-2xl p-4 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 left-0 h-1 bg-[#CCFF00]" />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-[#CCFF00] font-bold uppercase tracking-widest">
                  Pemain
                </span>
                <span className="text-gray-500">#{selectedPlayer.number}</span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl font-black text-lg flex items-center justify-center ${getRoleBadgeColor(
                    selectedPlayer.role
                  )}`}
                >
                  {selectedPlayer.role}
                </div>
                <div>
                  <h4 className="font-black text-base text-white font-sans uppercase">
                    {selectedPlayer.nickname}
                  </h4>
                  <p className="text-[10px] text-gray-400">
                    Posisi Kunci: {selectedPlayer.role}
                  </p>
                </div>
              </div>

              <div className="bg-[#0B0E11] p-3 rounded-xl border border-gray-800/80 text-gray-300 text-[11px] leading-relaxed">
                {selectedPlayer.instructions || "Tutup ruang gerak lawan dan bantu sirkulasi bola."}
              </div>
            </div>
          )}

          {/* CATATAN TAKTIK TIM */}
          {/* <div className="bg-[#14181F] border border-gray-800 rounded-2xl p-4 space-y-2">
            <span className="text-[#FFA800] font-bold uppercase tracking-wider block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FFA800]" /> KUNCI SUKSES MATCHDAY
            </span>
            <ul className="list-disc list-inside text-[11px] text-gray-400 space-y-1">
              <li>Jangan biarkan bek tengah terlalu maju saat serangan balik.</li>
              <li>Sayap (LM/RM) wajib membantu pertahanan saat kehilangan bola.</li>
              <li>Pertahankan sirkulasi bola pendek 1-2 sentuhan.</li>
            </ul>
          </div> */}
        </div>
      </div>
    </div>
  );
};