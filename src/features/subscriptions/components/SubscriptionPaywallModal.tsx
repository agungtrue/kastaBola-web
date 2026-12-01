"use client";

import React, { useState } from "react";
import {
  Crown,
  CheckCircle2,
  X,
  Loader2,
  Zap,
  Receipt,
  Copy,
  Check,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  useCreateCheckout,
  useSubscriptionPlans,
} from "../hooks/useSubscriptions";
import {
  SubscriptionInvoice,
  SubscriptionPlan,
} from "../api/subscriptionsApi";

interface SubscriptionPaywallModalProps {
  open: boolean;
  onClose: () => void;
  organizerId?: string;
  eventId?: string;
  featureLabel?: string;
  adminWhatsapp?: string;
}

export function SubscriptionPaywallModal({
  open,
  onClose,
  organizerId,
  eventId,
  featureLabel = "Kelola Event, Jadwal, Klasemen, Operational & Final Draw",
  adminWhatsapp = "6281234567890",
}: SubscriptionPaywallModalProps) {
  const { data: plans = [], isLoading } = useSubscriptionPlans();
  const checkoutMutation = useCreateCheckout(organizerId);

  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [createdInvoice, setCreatedInvoice] =
    useState<SubscriptionInvoice | null>(null);
  const [copiedInv, setCopiedInv] = useState(false);

  if (!open) return null;

  const availablePlans = plans.filter((p) => {
    if (p.type === "PAY_PER_EVENT" && !eventId) return false;
    return true;
  });

  const activePlanId =
    selectedPlanId || availablePlans[0]?.id || "";

  const handleCheckout = () => {
    if (!activePlanId) {
      toast.error("Pilih paket terlebih dahulu.");
      return;
    }

    checkoutMutation.mutate(
      {
        planId: activePlanId,
        organizerId,
        eventId,
      },
      {
        onSuccess: (invoice) => {
          setCreatedInvoice(invoice);
          toast.success("INVOICE BERHASIL DIBUAT!");
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message || "Gagal membuat invoice paket.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  const handleCopyInvoice = async (invNumber: string) => {
    try {
      await navigator.clipboard.writeText(invNumber);
      setCopiedInv(true);
      toast.success("Nomor invoice disalin!");
      setTimeout(() => setCopiedInv(false), 2000);
    } catch {
      toast.error("Gagal menyalin nomor invoice");
    }
  };

  const handleConfirmWA = (invoice: SubscriptionInvoice) => {
    const text = encodeURIComponent(
      `Halo Admin KastaBola, saya ingin konfirmasi pembayaran paket EO:\n• No. Invoice: ${invoice.invoiceNumber}\n• Nominal: Rp ${Number(invoice.amount).toLocaleString("id-ID")}\nMohon dibantu aktivasi paketnya. Terima kasih!`,
    );
    window.open(`https://wa.me/${adminWhatsapp}?text=${text}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border-main rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 font-mono relative my-8">
        <button
          type="button"
          onClick={() => {
            setCreatedInvoice(null);
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-xl bg-subcard border border-border-main text-brand-muted hover:text-foreground cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 bg-brand-volt/10 border border-brand-volt/30 text-brand-volt text-[10px] font-black px-3 py-1 rounded-full uppercase">
            <Crown className="w-3.5 h-3.5" /> KASTABOLA EO PASS REQUIRED
          </span>
          <h2 className="text-xl sm:text-2xl font-sans font-black uppercase text-foreground">
            AKTIFKAN PAKET UNTUK AKSES PENUH
          </h2>
          <p className="text-xs text-brand-muted leading-relaxed">
            Fitur <strong className="text-foreground">{featureLabel}</strong>{" "}
            memerlukan paket langganan EO atau Match Pass aktif.
          </p>
        </div>

        {createdInvoice ? (
          <div className="bg-subcard border border-brand-volt/40 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border-main pb-3">
              <div className="flex items-center gap-2 text-brand-volt font-bold text-xs">
                <Receipt className="w-4 h-4" />
                <span>INVOICE MENUNGGU KONFIRMASI</span>
              </div>
              <span className="text-[10px] bg-brand-gold/15 text-brand-gold border border-brand-gold/30 px-2.5 py-0.5 rounded font-bold">
                {createdInvoice.status}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-brand-muted">Nomor Invoice</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyInvoice(createdInvoice.invoiceNumber)
                  }
                  className="inline-flex items-center gap-1.5 font-black text-foreground hover:text-brand-volt cursor-pointer"
                >
                  <span>{createdInvoice.invoiceNumber}</span>
                  {copiedInv ? (
                    <Check className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-muted">Total Tagihan</span>
                <span className="font-black text-brand-volt text-sm">
                  Rp {Number(createdInvoice.amount).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleConfirmWA(createdInvoice)}
              className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-3.5 rounded-xl uppercase text-xs flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>KONFIRMASI PEMBAYARAN KE ADMIN (WA)</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-brand-volt text-xs">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>MEMUAT KATALOG PAKET...</span>
          </div>
        ) : availablePlans.length === 0 ? (
          <div className="bg-subcard border border-border-main rounded-2xl p-6 text-center text-xs text-brand-muted">
            Belum ada katalog paket aktif yang tersedia.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availablePlans.map((plan: SubscriptionPlan) => {
                const isSelected = plan.id === activePlanId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`text-left p-4 rounded-2xl border transition-all space-y-3 cursor-pointer ${
                      isSelected
                        ? "bg-brand-volt/10 border-brand-volt shadow-lg"
                        : "bg-subcard border-border-main hover:border-border-hover"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-brand-gold font-bold uppercase block">
                          {plan.durationDays} HARI AKTIF
                        </span>
                        <h3 className="font-sans font-black text-base text-foreground uppercase">
                          {plan.name}
                        </h3>
                      </div>
                      <CheckCircle2
                        className={`w-5 h-5 shrink-0 ${
                          isSelected ? "text-brand-volt" : "text-border-main"
                        }`}
                      />
                    </div>

                    <div className="text-lg font-black text-brand-volt">
                      Rp {Number(plan.price).toLocaleString("id-ID")}
                    </div>

                    {Array.isArray(plan.features) && plan.features.length > 0 && (
                      <ul className="space-y-1 text-[11px] text-brand-muted">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <Zap className="w-3 h-3 text-brand-volt shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={checkoutMutation.isPending || !activePlanId}
              onClick={handleCheckout}
              className="w-full bg-btn-volt-bg text-btn-volt-text font-black py-3.5 rounded-2xl uppercase text-xs flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {checkoutMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Crown className="w-4 h-4" />
              )}
              <span>LANJUTKAN AKTIVASI PAKET</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}