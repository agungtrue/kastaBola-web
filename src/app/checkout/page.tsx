"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import Logo from "@/components/Logo";
import { BANK_DETAILS } from "@/features/checkout/types/checkout.types";
import { useCheckoutFlow } from "@/features/checkout/hooks/useCheckout";
import { PaymentSuccessCard } from "@/features/checkout/components/PaymentSuccessCard";
import { PaymentVerificationPendingCard } from "@/features/checkout/components/PaymentVerificationPendingCard";
import { ManualTransferCard } from "@/features/checkout/components/ManualTransferCard";
import { OrderSummaryCard } from "@/features/checkout/components/OrderSummaryCard";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawPlan = searchParams.get("plan");
  const eventId = searchParams.get("eventId");
  const organizerId = searchParams.get("organizerId");

  const {
    plan,
    uniqueCode,
    isMounted,
    totalPrice,
    paymentStatus,
    createdInvoice,
    isPollingCheck,
    handleConfirmTransfer,
  } = useCheckoutFlow(rawPlan, eventId, organizerId);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 relative z-10">
      {/* ==================== TOP NAVIGATION ==================== */}
      <div className="flex items-center justify-between font-mono text-xs">
        <button
          onClick={() => router.back()}
          className="text-brand-muted hover:text-brand-volt flex items-center gap-1.5 transition-colors font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> KEMBALI KE PILIHAN PAKET
        </button>

        <div className="flex items-center gap-2">
          <Logo size={28} />
          <span className="text-[10px] text-brand-muted uppercase tracking-widest hidden sm:inline">
            SECURE CHECKOUT BY KASTABOLA
          </span>
        </div>
      </div>

      {/* ==================== CHECKOUT GRID CONTAINER ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: PAYMENT METHOD & INSTRUCTIONS (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          {paymentStatus === "SUCCESS" ? (
            <PaymentSuccessCard planName={plan.name} />
          ) : paymentStatus === "VERIFYING" ? (
            <PaymentVerificationPendingCard
              invoice={createdInvoice}
              planName={plan.name}
              totalPrice={totalPrice}
              isPollingCheck={isPollingCheck}
              onContactAdminWA={() => {
                const msg = encodeURIComponent(
                  `Halo Admin KastaBola, saya sudah transfer untuk Invoice *${createdInvoice?.invoiceNumber || ""}* (${plan.name}) sebesar *Rp ${totalPrice.toLocaleString("id-ID")}*. Mohon dibantu konfirmasi ya.`,
                );
                window.open(`https://wa.me/6281234567890?text=${msg}`, "_blank");
              }}
            />
          ) : (
            <ManualTransferCard
              bankDetails={BANK_DETAILS}
              totalPrice={totalPrice}
              uniqueCode={uniqueCode}
              isMounted={isMounted}
              paymentStatus={paymentStatus}
              onConfirmTransfer={handleConfirmTransfer}
            />
          )}
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <OrderSummaryCard
            plan={plan}
            uniqueCode={uniqueCode}
            totalPrice={totalPrice}
          />
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="bg-background min-h-screen text-foreground font-sans flex items-center justify-center p-4 sm:p-8 select-none relative overflow-hidden transition-colors">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-volt/5 rounded-full blur-[140px] pointer-events-none" />

      <Suspense
        fallback={
          <div className="font-mono text-xs text-brand-volt flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> MEMUAT CHECKOUT
            ENGINE...
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </div>
  );
}