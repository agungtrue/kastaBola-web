"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MY_ACTIVE_SUBS_KEY,
  MY_INVOICES_KEY,
  useCreateCheckout,
  useSubscriptionPlans,
} from "@/features/subscriptions/hooks/useSubscriptions";
import {
  subscriptionsApi,
  SubscriptionInvoice,
  SubscriptionPlan,
} from "@/features/subscriptions/api/subscriptionsApi";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { usePageVisibility } from "@/hooks/usePageVisibility";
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
  const queryClient = useQueryClient();
  const isVisible = usePageVisibility();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: apiPlans = [], isLoading: isPlansLoading } =
    useSubscriptionPlans();
  const createCheckoutMutation = useCreateCheckout(organizerId ?? undefined);

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("PENDING");
  const [createdInvoice, setCreatedInvoice] =
    useState<SubscriptionInvoice | null>(null);

  const planKey: PlanType = useMemo(() => {
    const normalized = (rawPlan || "KASTA_PLUS_MONTHLY").toLowerCase();

    // Cek ppePro lebih dulu karena "ppe_matchday_pro" juga mengandung "ppe"
    if (
      normalized === "ppepro" ||
      normalized === "ppe_matchday_pro" ||
      normalized.includes("pro")
    ) {
      return "ppePro";
    }

    if (
      normalized === "ppe" ||
      normalized === "ppe_matchday" ||
      normalized.includes("ppe") ||
      normalized.includes("event")
    ) {
      return "ppe";
    }

    return "monthly";
  }, [rawPlan]);

  const matchedApiPlan: SubscriptionPlan | undefined = useMemo(() => {
    const normalized = (rawPlan || "").toLowerCase();

    // 1. Prioritaskan exact match berdasarkan id atau code dari API
    const exactMatch = apiPlans.find(
      (p) => p.id === rawPlan || p.code.toLowerCase() === normalized,
    );
    if (exactMatch) return exactMatch;

    // 2. Fallback berdasarkan planKey (spesifik ke code agar PPE & Kasta Pro tidak tertukar)
    if (planKey === "ppePro") {
      return apiPlans.find((p) => p.code === "PPE_MATCHDAY_PRO");
    }

    if (planKey === "ppe") {
      return apiPlans.find((p) => p.code === "PPE_MATCHDAY");
    }

    return apiPlans.find(
      (p) => p.code === "KASTA_PLUS_MONTHLY" || p.type === "MONTHLY_SUBS",
    );
  }, [apiPlans, rawPlan, planKey]);

  const plan: PlanDetail = useMemo(() => {
    const basePlan = PLANS[planKey];

    if (!matchedApiPlan) {
      return basePlan;
    }

    const duration =
      matchedApiPlan.durationDays === 1
        ? planKey === "ppePro"
          ? "Harian (1 Hari Event)"
          : "24 Jam"
        : `${matchedApiPlan.durationDays} Hari Penuh`;

    return {
      ...basePlan,
      name: matchedApiPlan.name || basePlan.name,
      price: Number(matchedApiPlan.price) || basePlan.price,
      duration,
    };
  }, [planKey, matchedApiPlan]);

  const uniqueCode = 0;
  const totalPrice = createdInvoice
    ? Number(createdInvoice.amount ?? plan.price)
    : plan.price + uniqueCode;

  // ==================== POLLING STATUS INVOICE ====================
  const { data: polledInvoices, isFetching: isPollingCheck } = useQuery({
    queryKey: [...MY_INVOICES_KEY, "polling", createdInvoice?.id],
    queryFn: () => subscriptionsApi.getMyInvoices(),
    enabled: Boolean(
      isAuthenticated && createdInvoice?.id && paymentStatus === "VERIFYING",
    ),
    refetchInterval: paymentStatus === "VERIFYING" && isVisible ? 4000 : false,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!polledInvoices || !createdInvoice?.id) return;

    const latestInvoice = polledInvoices.find(
      (inv) => inv.id === createdInvoice.id,
    );
    if (!latestInvoice) return;

    const status = latestInvoice.status?.toUpperCase();
    if (status === "PAID" || status === "CONFIRMED" || status === "APPROVED") {
      setCreatedInvoice(latestInvoice);
      setPaymentStatus("SUCCESS");
      queryClient.invalidateQueries({ queryKey: MY_INVOICES_KEY });
      queryClient.invalidateQueries({
        queryKey: MY_ACTIVE_SUBS_KEY(organizerId ?? undefined),
      });
      queryClient.invalidateQueries({ queryKey: ["manage-event"] });
      toast.success("Pembayaran telah diterima & paket Anda sudah aktif!");
    } else if (status === "REJECTED" || status === "CANCELLED") {
      setPaymentStatus("PENDING");
      toast.error(
        "Invoice ditolak atau dibatalkan oleh Admin. Silakan hubungi Admin.",
      );
    }
  }, [polledInvoices, createdInvoice?.id, organizerId, queryClient]);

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
          setPaymentStatus("VERIFYING");
          toast.success(
            `Invoice ${invoice.invoiceNumber} dibuat! Sedang diproses oleh System / Admin.`,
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
    isPollingCheck,
    handleConfirmTransfer,
  };
}
