"use client";

import React, { useState } from "react";
import { Lock, Crown } from "lucide-react";
import { useMyActiveSubscription } from "../hooks/useSubscriptions";
import { SubscriptionPaywallModal } from "./SubscriptionPaywallModal";

interface SubscriptionGateProps {
  organizerId?: string;
  eventId?: string;
  featureLabel: string;
  children: React.ReactNode;
}

export function SubscriptionGate({
  organizerId,
  eventId,
  featureLabel,
  children,
}: SubscriptionGateProps) {
  const { hasActivePass, isLoading } = useMyActiveSubscription(organizerId);
  const [paywallOpen, setPaywallOpen] = useState(false);

  if (isLoading) {
    return <>{children}</>;
  }

  if (hasActivePass) {
    return <>{children}</>;
  }

  return (
    <>
      <div className="bg-card border border-brand-volt/40 rounded-3xl p-6 sm:p-8 text-center space-y-4 font-mono shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-brand-volt/10 border border-brand-volt/30 text-brand-volt flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h3 className="font-sans font-black text-lg sm:text-xl uppercase text-foreground">
            {featureLabel} TERKUNCI
          </h3>
          <p className="text-xs text-brand-muted leading-relaxed">
            Aktifkan paket langganan EO atau Match Pass untuk mengakses{" "}
            <strong className="text-foreground">{featureLabel}</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPaywallOpen(true)}
          className="inline-flex items-center gap-2 bg-btn-volt-bg text-btn-volt-text font-black px-6 py-3 rounded-2xl uppercase text-xs hover:opacity-90 cursor-pointer"
        >
          <Crown className="w-4 h-4" />
          <span>AKTIFKAN PAKET SEKARANG</span>
        </button>
      </div>

      <SubscriptionPaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        organizerId={organizerId}
        eventId={eventId}
        featureLabel={featureLabel}
      />
    </>
  );
}