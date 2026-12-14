"use client";

import React, { useState, useMemo } from "react";
import { useCreateEvent } from "../hooks/useOrganizers";
import { EventType } from "../api/organizersApi";
import { toast } from "sonner";
import {
  CalendarPlus,
  X,
  Loader2,
  Users,
  Camera,
  ShieldAlert,
  Droplets,
  Shirt,
  HeartPulse,
  Sparkles,
  Plus,
  Calculator,
  UserCheck,
  Shield,
  Trophy,
  CheckCircle2,
} from "lucide-react";
import { SmartInput } from "@/components/common/SmartInput";

interface CreateEventDialogProps {
  organizerId: string;
  organizerName: string;
  defaultEventType?: EventType;
  onSuccess?: () => void;
}

export const CreateEventDialog: React.FC<CreateEventDialogProps> = ({
  organizerId,
  organizerName,
  defaultEventType = "FEO_MATCH",
  onSuccess,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const createEventMutation = useCreateEvent(organizerId);

  // Penentuan pricingMode awal berdasarkan defaultEventType
  const initialPricingMode =
    defaultEventType === "FEO_MATCH" ? "PER_TEAM" : "PER_SLOT";

  const [form, setForm] = useState({
    title: "",
    eventType: defaultEventType,
    pricingMode: initialPricingMode as "PER_TEAM" | "PER_SLOT",

    venueName: "",
    pitchName: "Pitch A (Sintetis)",
    address: "",
    eventDate: "",
    eventTime: "19:00",
    durationMinutes: 120,
    gameFormat: "7v7",

    // Inklusi Fasilitas
    includeReferee: true,
    includePhotographer: true,
    includeWater: true,
    includeBibs: true,
    includeFirstAid: true,
    includeLaundry: false,
    additionalFacilities: [] as string[],
    matchRules: [] as string[],
    matchRulesText: "",

    // Parameter Pricing PER TIM (FEO)
    pricePerTeam: 350000,
    totalTeams: 4,
    estimatedPlayersPerTeam: 10,

    // Parameter Pricing PER SLOT (Open Play)
    pricePerSlot: 40000,
    maxSlots: 28,

    // Biaya Operasional EO
    pitchCost: 600000,
    refereeFee: 150000,
    photographerFee: 200000,
    otherCosts: 50000,
  });

  const [facilityInput, setFacilityInput] = useState("");
  const [ruleInput, setRuleInput] = useState("");

  // 💡 Auto-Sync Pricing Mode saat Event Type Berubah
  const handleSelectEventType = (type: EventType) => {
    setForm((prev) => ({
      ...prev,
      eventType: type,
      pricingMode: type === "OPEN_MATCH" ? "PER_SLOT" : "PER_TEAM",
    }));
  };

  // Handler Toggle Fasilitas dengan Auto-Reset Biaya ke 0
  const toggleFacility = (
    key:
      | "includeReferee"
      | "includePhotographer"
      | "includeWater"
      | "includeBibs"
      | "includeFirstAid"
      | "includeLaundry",
  ) => {
    setForm((prev) => {
      const nextValue = !prev[key];
      const updated = { ...prev, [key]: nextValue };

      if (key === "includeReferee" && !nextValue) updated.refereeFee = 0;
      if (key === "includePhotographer" && !nextValue)
        updated.photographerFee = 0;
      if (key === "includeWater" && !nextValue) updated.otherCosts = 0;

      if (key === "includeReferee" && nextValue && prev.refereeFee === 0)
        updated.refereeFee = 150000;
      if (
        key === "includePhotographer" &&
        nextValue &&
        prev.photographerFee === 0
      )
        updated.photographerFee = 200000;
      if (key === "includeWater" && nextValue && prev.otherCosts === 0)
        updated.otherCosts = 50000;

      return updated;
    });
  };

  const handleAddFacility = () => {
    const trimmed = facilityInput.trim();
    if (!trimmed) return;
    if (!form.additionalFacilities.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        additionalFacilities: [...prev.additionalFacilities, trimmed],
      }));
    }
    setFacilityInput("");
  };

  const handleRemoveFacility = (index: number) => {
    setForm((prev) => ({
      ...prev,
      additionalFacilities: prev.additionalFacilities.filter(
        (_, i) => i !== index,
      ),
    }));
  };

  const handleAddRule = () => {
    const trimmed = ruleInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      matchRules: [...prev.matchRules, trimmed],
    }));
    setRuleInput("");
  };

  const handleRemoveRule = (index: number) => {
    setForm((prev) => ({
      ...prev,
      matchRules: prev.matchRules.filter((_, i) => i !== index),
    }));
  };

  // Real-time Financial Matrix Engine
  const financialSummary = useMemo(() => {
    let grossRevenue = 0;
    let computedMaxSlots = 0;
    let computedPricePerSlot = 0;
    let estPerPerson = 0;

    if (form.pricingMode === "PER_TEAM") {
      grossRevenue = Number(form.pricePerTeam) * Number(form.totalTeams);
      computedMaxSlots = Number(form.totalTeams);
      estPerPerson = Math.round(
        Number(form.pricePerTeam) / Number(form.estimatedPlayersPerTeam),
      );
      computedPricePerSlot = estPerPerson;
    } else {
      grossRevenue = Number(form.pricePerSlot) * Number(form.maxSlots);
      computedMaxSlots = Number(form.maxSlots);
      computedPricePerSlot = Number(form.pricePerSlot);
      estPerPerson = Number(form.pricePerSlot);
    }

    const totalCosts =
      Number(form.pitchCost) +
      Number(form.refereeFee) +
      Number(form.photographerFee) +
      Number(form.otherCosts);
    const netProfit = grossRevenue - totalCosts;
    const marginPercentage =
      grossRevenue > 0 ? ((netProfit / grossRevenue) * 100).toFixed(1) : "0";

    return {
      grossRevenue,
      totalCosts,
      netProfit,
      marginPercentage,
      computedMaxSlots,
      computedPricePerSlot,
      estPerPerson,
    };
  }, [form]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title || !form.eventDate || !form.venueName) {
      toast.error("MOHON LENGKAPI DATA EVENT", {
        description: "Judul, Tanggal, dan Venue Wajib diisi.",
      });
      return;
    }

    const combinedDateTime = new Date(
      `${form.eventDate}T${form.eventTime}:00`,
    ).toISOString();

    createEventMutation.mutate(
      {
        title: form.title,
        eventType: form.eventType,
        venueName: form.venueName,
        pitchName: form.pitchName,
        address: form.address,
        eventDate: combinedDateTime,
        durationMinutes: Number(form.durationMinutes),
        gameFormat: form.gameFormat,

        includeReferee: form.includeReferee,
        includePhotographer: form.includePhotographer,
        includeWater: form.includeWater,
        includeBibs: form.includeBibs,
        includeFirstAid: form.includeFirstAid,
        includeLaundry: form.includeLaundry,
        additionalFacilities: form.additionalFacilities,
        matchRules: form.matchRulesText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),

        pricePerTeam:
          form.pricingMode === "PER_TEAM" ? Number(form.pricePerTeam) : 0,
        pricePerSlot: financialSummary.computedPricePerSlot,
        maxSlots: financialSummary.computedMaxSlots,

        pitchCost: Number(form.pitchCost),
        refereeFee: Number(form.refereeFee),
        photographerFee: Number(form.photographerFee),
        otherCosts: Number(form.otherCosts),
      },
      {
        onSuccess: () => {
          toast.success("EVENT BERHASIL DITERBITKAN! 🎫", {
            description: "Event sudah tayang di Public Feed Kastabola.",
            style: {
              border: "1px solid var(--brand-volt)",
              color: "var(--brand-volt)",
            },
          });
          setIsOpen(false);
          if (onSuccess) onSuccess();
        },
        onError: (err: any) => {
          toast.error("GAGAL MENERBITKAN EVENT", {
            description:
              err?.response?.data?.message || "Terjadi kesalahan sistem.",
          });
        },
      },
    );
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full sm:w-auto bg-btn-volt-bg text-btn-volt-text font-black px-6 py-3.5 rounded-2xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-volt/10 cursor-pointer"
      >
        <CalendarPlus className="w-4 h-4 stroke-[3]" />
        <span>BUAT EVENT BARU</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto transition-colors">
          <div className="bg-card border border-border-main rounded-3xl w-full max-w-3xl p-6 sm:p-8 relative text-foreground space-y-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
            {/* CLOSE BUTTON */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 text-brand-muted hover:text-foreground bg-subcard p-2 rounded-xl border border-border-main transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* HEADER */}
            <div>
              <span className="text-brand-volt font-mono text-[10px] font-bold uppercase tracking-widest bg-brand-volt/10 px-3 py-1 rounded-full border border-brand-volt/20">
                HOST: {organizerName.toUpperCase()}
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight mt-2 text-foreground">
                BUAT EVENT & OPERASIONAL
              </h2>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6 font-mono text-xs"
            >
              {/* SECTION 1: SELEKSI TIPE EVENT */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
                  1. TIPE SESI EVENT
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    {
                      type: "FEO_MATCH" as EventType,
                      title: "FEO MATCH",
                      desc: "HTM Per Tim (Trofeo/Fourfeo)",
                      icon: Shield,
                    },
                    {
                      type: "OPEN_MATCH" as EventType,
                      title: "OPEN MATCH",
                      desc: "Slot Perorangan (7v7 / 8v8)",
                      icon: Users,
                    },
                    {
                      type: "MINI_LEAGUE" as EventType,
                      title: "MINI LEAGUE",
                      desc: "Kompetisi / Liga",
                      icon: Trophy,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isSelected = form.eventType === item.type;
                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => handleSelectEventType(item.type)}
                        className={`p-3 rounded-2xl border text-left flex flex-col justify-between space-y-2 transition-all cursor-pointer ${
                          isSelected
                            ? "bg-brand-volt/10 border-brand-volt text-brand-volt shadow-md shadow-brand-volt/5"
                            : "bg-subcard border-border-main text-brand-muted hover:text-foreground hover:border-border-hover"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon
                            className={`w-4 h-4 ${isSelected ? "text-brand-volt" : "text-brand-muted"}`}
                          />
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-brand-volt" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-[11px]">
                            {item.title}
                          </div>
                          <div className="text-[9px] text-brand-muted font-normal mt-0.5 leading-tight">
                            {item.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SECTION 2: DETAIL VENUE & FORMAT LAPANGAN */}
              <div className="space-y-3 bg-subcard p-4 rounded-2xl border border-border-main">
                <span className="text-brand-gold font-bold uppercase tracking-wider block text-xs">
                  2. DETAIL VENUE & FORMAT LAPANGAN
                </span>

                <div className="space-y-2">
                  <label className="text-foreground block">JUDUL EVENT *</label>
                  <input
                    type="text"
                    required
                    placeholder={
                      form.eventType === "FEO_MATCH"
                        ? "Contoh: Kastabola Trofeo Vol 1"
                        : "Contoh: Kastabola Fun Game Vol 2"
                    }
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full bg-card border border-border-main rounded-xl p-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-foreground block">
                      NAMA VENUE / STADION *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Grand Mini Soccer"
                      value={form.venueName}
                      onChange={(e) =>
                        setForm({ ...form, venueName: e.target.value })
                      }
                      className="w-full bg-card border border-border-main rounded-xl p-2.5 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-foreground block">
                      NAMA LAPANGAN / PITCH
                    </label>
                    <input
                      type="text"
                      placeholder="Pitch A (Rumput Sintetis)"
                      value={form.pitchName}
                      onChange={(e) =>
                        setForm({ ...form, pitchName: e.target.value })
                      }
                      className="w-full bg-card border border-border-main rounded-xl p-2.5 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="text-brand-muted block text-[10px]">
                      TANGGAL MAIN
                    </label>
                    <input
                      type="date"
                      required
                      value={form.eventDate}
                      onChange={(e) =>
                        setForm({ ...form, eventDate: e.target.value })
                      }
                      className="w-full bg-card border border-border-main rounded-xl p-2 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-brand-muted block text-[10px]">
                      JAM MAIN
                    </label>
                    <input
                      type="time"
                      required
                      value={form.eventTime}
                      onChange={(e) =>
                        setForm({ ...form, eventTime: e.target.value })
                      }
                      className="w-full bg-card border border-border-main rounded-xl p-2 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-brand-muted block text-[10px]">
                      DURASI (MENIT)
                    </label>
                    <input
                      type="number"
                      required
                      value={form.durationMinutes}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          durationMinutes: Number(e.target.value),
                        })
                      }
                      className="w-full bg-card border border-border-main rounded-xl p-2 text-foreground focus:outline-none focus:border-brand-volt transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: INKLUSI FASILITAS & KETENTUAN */}
              <div className="space-y-4 bg-subcard p-4 rounded-2xl border border-border-main">
                <span className="text-brand-volt font-bold uppercase tracking-wider block text-xs">
                  3. FASILITAS TERMASUK DALAM EVENT
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    {
                      key: "includeReferee" as const,
                      label: "Wasit Resmi",
                      icon: ShieldAlert,
                    },
                    {
                      key: "includePhotographer" as const,
                      label: "Fotografer",
                      icon: Camera,
                    },
                    {
                      key: "includeWater" as const,
                      label: "Air Minum",
                      icon: Droplets,
                    },
                    {
                      key: "includeBibs" as const,
                      label: "Rompi Tim",
                      icon: Shirt,
                    },
                    {
                      key: "includeFirstAid" as const,
                      label: "P3K / Medis",
                      icon: HeartPulse,
                    },
                    {
                      key: "includeLaundry" as const,
                      label: "Laundry Rompi",
                      icon: Sparkles,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isChecked = form[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleFacility(item.key)}
                        className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-[11px] transition-all cursor-pointer ${
                          isChecked
                            ? "bg-brand-volt/10 border-brand-volt text-brand-volt"
                            : "bg-card border-border-main text-brand-muted"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* FASILITAS TAMBAHAN OPSIONAL */}
                <div className="space-y-2 pt-2 border-t border-border-main">
                  <label className="text-brand-muted block text-[10px] uppercase">
                    FASILITAS TAMBAHAN OPSIONAL (CONTOH: TROPHY, DRONE, PARKIR
                    GRATIS)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ketik fasilitas lalu klik tambah..."
                      value={facilityInput}
                      onChange={(e) => setFacilityInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddFacility();
                        }
                      }}
                      className="flex-1 bg-card border border-border-main rounded-xl px-3 py-2 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleAddFacility}
                      className="px-3.5 py-2 rounded-xl bg-card border border-border-main hover:border-brand-volt text-brand-volt font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>TAMBAH</span>
                    </button>
                  </div>
                  {form.additionalFacilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {form.additionalFacilities.map((fac, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] font-bold"
                        >
                          <span>+ {fac}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFacility(idx)}
                            className="hover:text-foreground cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* KETENTUAN PERTANDINGAN KUSTOM */}
                <div className="space-y-2 pt-2 border-t border-border-main">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-brand-muted block text-[10px] uppercase">
                      KETENTUAN PERTANDINGAN (OPSIONAL — PISAHKAN PER BARIS,
                      KOSONGKAN UNTUK DEFAULT)
                    </label>
                  </div>
                  <textarea
                    rows={4}
                    placeholder={`Hadir di lokasi minimal 15 menit sebelum waktu kick-off.\nWajib menjaga ketersediaan jersey tim / rompi yang disiapkan host.\nMenjaga kesopanan, menghormati lawan bertanding & keputusan wasit.\nPembatalan pendaftaran H-1 tidak dapat di-refund.`}
                    value={form.matchRulesText}
                    onChange={(e) =>
                      setForm({ ...form, matchRulesText: e.target.value })
                    }
                    className="w-full bg-card border border-border-main rounded-xl p-3 text-xs text-foreground placeholder-brand-muted/60 focus:outline-none focus:border-brand-volt transition-colors leading-relaxed resize-y"
                  />
                </div>
              </div>

              {/* SECTION 4: SKEMA TARIF & HTM EVENT */}
              <div className="space-y-4 bg-subcard p-4 rounded-2xl border border-border-main">
                <div className="flex items-center justify-between border-b border-border-main pb-3">
                  <span className="text-brand-gold font-bold uppercase tracking-wider block text-xs">
                    4. SKEMA TARIF & HTM EVENT
                  </span>

                  {/* TOGGLE PRICING MODE */}
                  <div className="flex bg-card p-1 rounded-xl border border-border-main">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          pricingMode: "PER_TEAM",
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-bold text-[10px] transition-all flex items-center gap-1.5 cursor-pointer ${
                        form.pricingMode === "PER_TEAM"
                          ? "bg-btn-volt-bg text-btn-volt-text"
                          : "text-brand-muted hover:text-foreground"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>HTM PER TIM (FEO)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          pricingMode: "PER_SLOT",
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-bold text-[10px] transition-all flex items-center gap-1.5 cursor-pointer ${
                        form.pricingMode === "PER_SLOT"
                          ? "bg-btn-volt-bg text-btn-volt-text"
                          : "text-brand-muted hover:text-foreground"
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>PER SLOT (OPEN PLAY)</span>
                    </button>
                  </div>
                </div>

                {/* MODE A: HTM PER TIM (FEO STANDARD) */}
                {form.pricingMode === "PER_TEAM" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-foreground block text-[11px]">
                        HTM PER TIM (IDR) *
                      </label>
                      <SmartInput
                        type="number"
                        min={0}
                        step={10000}
                        value={form.pricePerTeam}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            pricePerTeam: val,
                          }))
                        }
                        className="w-full bg-card border border-border-main rounded-xl p-2.5 text-brand-volt font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-foreground block text-[11px]">
                        TOTAL JUMLAH TIM *
                      </label>
                      <SmartInput
                        type="number"
                        min={2}
                        step={1}
                        emptyNumberFallback={2}
                        value={form.totalTeams}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            totalTeams: val,
                          }))
                        }
                        className="w-full bg-card border border-border-main rounded-xl p-2.5 text-brand-gold font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                  </div>
                ) : (
                  /* MODE B: TARIF PER SLOT INDIVIDU */
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-foreground block">
                        HARGA PER SLOT (IDR) *
                      </label>
                      <SmartInput
                        type="number"
                        min={0}
                        step={5000}
                        value={form.pricePerSlot}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            pricePerSlot: val,
                          }))
                        }
                        className="w-full bg-card border border-border-main rounded-xl p-2.5 text-brand-volt font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-foreground block">
                        TOTAL KUOTA PEMAIN *
                      </label>
                      <SmartInput
                        type="number"
                        min={1}
                        step={1}
                        emptyNumberFallback={1}
                        value={form.maxSlots}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            maxSlots: val,
                          }))
                        }
                        className="w-full bg-card border border-border-main rounded-xl p-2.5 text-brand-gold font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                  </div>
                )}

                {/* BIAYA OPERASIONAL EO */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-3 border-t border-border-main">
                  <div>
                    <label className="text-brand-muted block text-[10px]">
                      SEWA LAPANGAN
                    </label>
                    <SmartInput
                      type="number"
                      min={0}
                      step={10000}
                      value={form.pitchCost}
                      onValueChange={(val) =>
                        setForm((prev) => ({
                          ...prev,
                          pitchCost: val,
                        }))
                      }
                      className="w-full bg-card border border-border-main rounded-lg p-2 text-foreground font-bold focus:outline-none focus:border-brand-volt transition-colors"
                    />
                  </div>

                  {form.includeReferee && (
                    <div className="animate-fade-in">
                      <label className="text-brand-volt block text-[10px]">
                        HONOR WASIT
                      </label>
                      <SmartInput
                        type="number"
                        min={0}
                        step={10000}
                        value={form.refereeFee}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            refereeFee: val,
                          }))
                        }
                        className="w-full bg-card border border-brand-volt/40 rounded-lg p-2 text-foreground font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                  )}

                  {form.includePhotographer && (
                    <div className="animate-fade-in">
                      <label className="text-brand-volt block text-[10px]">
                        HONOR MEDIA
                      </label>
                      <SmartInput
                        type="number"
                        min={0}
                        step={10000}
                        value={form.photographerFee}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            photographerFee: val,
                          }))
                        }
                        className="w-full bg-card border border-brand-volt/40 rounded-lg p-2 text-foreground font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                  )}

                  {form.includeWater && (
                    <div className="animate-fade-in">
                      <label className="text-brand-volt block text-[10px]">
                        AIR MINUM
                      </label>
                      <SmartInput
                        type="number"
                        min={0}
                        step={5000}
                        value={form.otherCosts}
                        onValueChange={(val) =>
                          setForm((prev) => ({
                            ...prev,
                            otherCosts: val,
                          }))
                        }
                        className="w-full bg-card border border-brand-volt/40 rounded-lg p-2 text-foreground font-bold focus:outline-none focus:border-brand-volt transition-colors"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* FINANCIAL MATRIX SUMMARY CARD */}
              <div className="bg-subcard border border-border-main rounded-2xl p-4 font-mono space-y-3">
                <div className="flex items-center justify-between text-foreground font-bold text-xs">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-brand-volt" />
                    <span>
                      PROYEKSI FINANSIAL (
                      {form.pricingMode === "PER_TEAM"
                        ? "HTM PER TIM"
                        : "PER SLOT"}
                      )
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center pt-1 tabular-nums">
                  <div className="bg-card p-3 rounded-xl border border-border-main">
                    <span className="text-[9px] text-brand-muted block uppercase">
                      GROSS OMSET
                    </span>
                    <span className="text-xs font-bold text-foreground mt-0.5 block">
                      Rp {financialSummary.grossRevenue.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <div className="bg-card p-3 rounded-xl border border-border-main">
                    <span className="text-[9px] text-brand-muted block uppercase">
                      TOTAL MODAL
                    </span>
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 mt-0.5 block">
                      - Rp {financialSummary.totalCosts.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <div
                    className={`bg-card p-3 rounded-xl border ${
                      financialSummary.netProfit < 0
                        ? "border-red-500/40"
                        : "border-emerald-500/40"
                    }`}
                  >
                    <span className="text-[9px] text-brand-muted block uppercase">
                      NET PROFIT ({financialSummary.marginPercentage}%)
                    </span>
                    <span
                      className={`text-xs font-black mt-0.5 block ${
                        financialSummary.netProfit < 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {financialSummary.netProfit < 0
                        ? `- Rp ${Math.abs(financialSummary.netProfit).toLocaleString("id-ID")}`
                        : `Rp ${financialSummary.netProfit.toLocaleString("id-ID")}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-main">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-3 rounded-xl border border-border-main text-brand-muted font-bold uppercase hover:text-foreground hover:bg-subcard transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createEventMutation.isPending}
                  className="bg-btn-volt-bg text-btn-volt-text font-black px-8 py-3.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-brand-volt/20 disabled:opacity-50 cursor-pointer"
                >
                  {createEventMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin text-btn-volt-text" />
                  ) : (
                    "BUAT EVENT SEKARANG ➔"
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
