"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  useCreateCheckout,
  useSubscriptionPlans,
} from "@/features/subscriptions/hooks/useSubscriptions";
import {
  SubscriptionInvoice,
  SubscriptionPlan,
} from "@/features/subscriptions/api/subscriptionsApi";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import {
  PLANS,
  PaymentStatus,
  PlanDetail,
  PlanType,
} from "@/features/checkout/types/checkout.types";

export function useCheckoutFlow(
  rawPlan: string | null,
  eventId?: string | null,
  organizerId?: string | null,
) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: apiPlans = [], isLoading: isPlansLoading } =
    useSubscriptionPlans();
  const createCheckoutMutation = useCreateCheckout(organizerId ?? undefined);

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("PENDING");
  const [createdInvoice, setCreatedInvoice] =
    useState<SubscriptionInvoice | null>(null);

  const planKey: PlanType = useMemo(() => {
    const normalized = (rawPlan || "monthly").toLowerCase();
    const isPpe =
      normalized === "ppe" ||
      normalized.includes("ppe") ||
      normalized.includes("event");
    return isPpe ? "ppe" : "monthly";
  }, [rawPlan]);

  const matchedApiPlan: SubscriptionPlan | undefined = useMemo(() => {
    const normalized = (rawPlan || "").toLowerCase();
    return apiPlans.find((p) => {
      if (p.id === rawPlan || p.code.toLowerCase() === normalized) return true;
      if (planKey === "ppe") return p.type === "PAY_PER_EVENT";
      return p.type === "MONTHLY_SUBS";
    });
  }, [apiPlans, rawPlan, planKey]);

  const plan: PlanDetail = useMemo(() => {
    const basePlan = PLANS[planKey];

    if (!matchedApiPlan) {
      return basePlan;
    }

    return {
      ...basePlan,
      name: matchedApiPlan.name || basePlan.name,
      price: Number(matchedApiPlan.price) || basePlan.price,
      duration:
        matchedApiPlan.durationDays === 1
          ? "24 Jam"
          : `${matchedApiPlan.durationDays} Hari Penuh`,
    };
  }, [planKey, matchedApiPlan]);

  const uniqueCode = 0;
  const totalPrice = createdInvoice
    ? Number(createdInvoice.amount ?? plan.price)
    : plan.price + uniqueCode;

  const handleConfirmTransfer = () => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu untuk membuat invoice.");
      router.push(
        `/auth/login?redirect=${encodeURIComponent(
          window.location.pathname + window.location.search,
        )}`,
      );
      return;
    }

    if (!matchedApiPlan?.id) {
      toast.error(
        "Paket belum tersedia di database. Pastikan plan sudah di-insert.",
      );
      return;
    }

    setPaymentStatus("PROCESSING");

    createCheckoutMutation.mutate(
      {
        planId: matchedApiPlan.id,
        eventId: eventId || undefined,
        organizerId: organizerId || undefined,
      },
      {
        onSuccess: (invoice) => {
          setCreatedInvoice(invoice);
          setPaymentStatus("SUCCESS");
          toast.success(
            `Invoice ${invoice.invoiceNumber} berhasil dibuat! Silakan konfirmasi ke Admin.`,
          );
        },
        onError: (err: any) => {
          setPaymentStatus("PENDING");
          const msg =
            err?.response?.data?.message || "Gagal membuat invoice transaksi.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        },
      },
    );
  };

  return {
    plan,
    uniqueCode,
    isMounted: !isPlansLoading,
    totalPrice,
    paymentStatus,
    createdInvoice,
    handleConfirmTransfer,
  };
}