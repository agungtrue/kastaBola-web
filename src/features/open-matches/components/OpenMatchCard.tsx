import React from "react";
import { OpenMatch } from "../api/openMatchesApi";
import { useJoinOpenMatch } from "../hooks/useOpenMatches";
import { MapPin, Calendar, Loader2 } from "lucide-react";

interface OpenMatchCardProps {
  match: OpenMatch;
}

export const OpenMatchCard: React.FC<OpenMatchCardProps> = ({ match }) => {
  const joinMutation = useJoinOpenMatch();
  const availableSlots = match.totalSlots - match.filledSlots;
  const progressPercent = Math.min(
    100,
    Math.round((match.filledSlots / match.totalSlots) * 100),
  );

  const formattedDate = new Date(match.matchDate).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(match.pricePerSlot);

  const isFull = availableSlots <= 0 || match.status === "FULL";

  return (
    <div className="bg-[#14181F] border-2 border-gray-800 hover:border-[#CCFF00]/40 rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 relative">
      {/* CARD HEADER */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <span
            className={`font-mono text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${
              isFull
                ? "bg-gray-800/50 text-gray-400 border-gray-700"
                : "bg-[#CCFF00]/10 text-[#CCFF00] border-[#CCFF00]/30"
            }`}
          >
            {match.status === "OPEN" ? "🟢 OPEN VACANT" : match.status}
          </span>
          <div className="text-right font-mono">
            <span className="text-2xl font-black text-[#CCFF00]">
              {formattedPrice}
            </span>
            <span className="text-xs text-gray-500 font-bold block -mt-1">
              / SLOT
            </span>
          </div>
        </div>

        {/* VENUE INFO */}
        <div className="mb-4">
          <h3 className="font-bold text-lg uppercase tracking-wide text-white mb-1">
            {match.venue?.name || "VENUE LAPANGAN"}
          </h3>
          <p className="text-xs text-gray-400 flex items-center gap-1.5 font-mono">
            <MapPin className="w-3.5 h-3.5 text-[#FFA800] shrink-0" />
            <span className="truncate">
              {match.venue?.address || match.venue?.city}
            </span>
          </p>
        </div>

        {/* SCHEDULE BOX */}
        <div className="bg-[#1A1F26] p-3 rounded-2xl border border-gray-800 flex items-center gap-3 font-mono text-xs text-gray-300 mb-5">
          <Calendar className="w-4 h-4 text-[#CCFF00] shrink-0" />
          <div>
            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500 block">
              KICK-OFF
            </span>
            <span className="font-bold text-white">{formattedDate} WIB</span>
          </div>
        </div>

        {/* SLOTS PROGRESS BAR */}
        <div className="space-y-2 mb-6 font-mono">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
              SLOT TERISI
            </span>
            <span className="font-bold text-white">
              {match.filledSlots} / {match.totalSlots} PLAYERS
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#0B0E11] rounded-full overflow-hidden border border-gray-800">
            <div
              className={`h-full transition-all duration-300 ${isFull ? "bg-gray-700" : "bg-[#CCFF00]"}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-[#FFA800]">
              {isFull ? "SLOT PENUH" : `SISA ${availableSlots} SLOT LAGI`}
            </span>
          </div>
        </div>
      </div>

      {/* JOIN BUTTON */}
      <button
        onClick={() => joinMutation.mutate(match.id)}
        disabled={joinMutation.isPending || isFull}
        className={`w-full py-3.5 rounded-xl font-black uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 ${
          isFull
            ? "bg-[#1A1F26] text-gray-500 border border-gray-800 cursor-not-allowed font-mono"
            : "bg-[#CCFF00] text-[#0B0E11] hover:bg-white shadow-lg shadow-[#CCFF00]/10"
        }`}
      >
        {joinMutation.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#0B0E11]" />
            <span>JOINING...</span>
          </>
        ) : isFull ? (
          "SLOT KUOTA PENUH"
        ) : (
          "JOIN MAIN BARENG ➔"
        )}
      </button>
    </div>
  );
};
