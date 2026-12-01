import React, { useState } from "react";
import { useVenues, useCreateOpenMatch } from "../hooks/useOpenMatches";
import {
  Plus,
  X,
  Loader2,
  Calendar,
  MapPin,
  Users,
  DollarSign,
} from "lucide-react";

export const CreateOpenMatchDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: venues, isLoading: isLoadingVenues } = useVenues();
  const createMutation = useCreateOpenMatch();

  const [form, setForm] = useState({
    venueId: "",
    matchDate: "",
    totalSlots: 10,
    pricePerSlot: 35000,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.venueId || !form.matchDate) return;

    createMutation.mutate(
      {
        venueId: form.venueId,
        matchDate: new Date(form.matchDate).toISOString(),
        totalSlots: Number(form.totalSlots),
        pricePerSlot: Number(form.pricePerSlot),
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          setForm({
            venueId: "",
            matchDate: "",
            totalSlots: 10,
            pricePerSlot: 35000,
          });
        },
      },
    );
  };

  return (
    <>
      {/* TRIGGER BUTTON: KASTABOLA VOLT STYLE */}
      <button
        onClick={() => setIsOpen(true)}
        className="bg-[#CCFF00] text-[#0B0E11] font-black px-6 py-3.5 rounded-xl uppercase tracking-wider text-xs hover:bg-white transition-colors flex items-center gap-2 shadow-lg shadow-[#CCFF00]/10"
      >
        <Plus className="w-4 h-4 stroke-[3]" />
        <span>BUAT OPEN MATCH BARENG</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B0E11]/90 backdrop-blur-md flex items-center justify-center p-4">
          {/* MODAL CONTAINER */}
          <div className="bg-[#14181F] border border-gray-800 rounded-3xl w-full max-w-lg p-6 md:p-8 relative text-white space-y-6 shadow-2xl">
            {/* CLOSE BUTTON */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-white bg-[#1A1F26] p-2 rounded-xl border border-gray-800"
            >
              <X className="w-4 h-4" />
            </button>

            {/* HEADER */}
            <div>
              <span className="text-[#CCFF00] font-mono text-[10px] font-bold uppercase tracking-widest bg-[#CCFF00]/10 px-3 py-1 rounded-full border border-[#CCFF00]/20">
                MATCHDAY ENGINE
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight mt-2 text-white">
                BUAT SPARING / MAIN BARENG
              </h2>
              <p className="text-xs font-mono text-gray-400 mt-1">
                Buka slot main bareng untuk komunitas atau pemain individu.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* VENUE SELECTION */}
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-[#FFA800] uppercase tracking-wider block">
                  1. Pilih Venue Lapangan
                </label>
                <select
                  required
                  value={form.venueId}
                  onChange={(e) =>
                    setForm({ ...form, venueId: e.target.value })
                  }
                  className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#CCFF00] font-mono"
                >
                  <option value="">-- PILIH LAPANGAN --</option>
                  {venues?.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name.toUpperCase()} ({v.city.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* MATCH DATE & TIME */}
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-[#FFA800] uppercase tracking-wider block">
                  2. Jam & Tanggal Kick-Off
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.matchDate}
                  onChange={(e) =>
                    setForm({ ...form, matchDate: e.target.value })
                  }
                  className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl p-3 font-mono text-xs text-[#CCFF00] font-bold focus:outline-none focus:border-[#CCFF00]"
                />
              </div>

              {/* SLOTS & PRICE */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider block">
                    Slot Pemain
                  </label>
                  <input
                    type="number"
                    min={2}
                    required
                    value={form.totalSlots}
                    onChange={(e) =>
                      setForm({ ...form, totalSlots: Number(e.target.value) })
                    }
                    className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl p-3 font-mono text-xs font-bold text-white focus:outline-none focus:border-[#CCFF00]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider block">
                    Harga / Slot (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    required
                    value={form.pricePerSlot}
                    onChange={(e) =>
                      setForm({ ...form, pricePerSlot: Number(e.target.value) })
                    }
                    className="w-full bg-[#0B0E11] border border-gray-800 rounded-xl p-3 font-mono text-xs font-bold text-[#CCFF00] focus:outline-none focus:border-[#CCFF00]"
                  />
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-3 rounded-xl border border-gray-800 text-gray-400 font-bold text-xs uppercase hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-[#CCFF00] text-[#0B0E11] font-black px-8 py-3.5 rounded-xl uppercase tracking-wider text-xs hover:bg-white transition-colors flex items-center gap-2 shadow-lg shadow-[#CCFF00]/20 disabled:opacity-50"
                >
                  {createMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Publikasikan Match ➔"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
