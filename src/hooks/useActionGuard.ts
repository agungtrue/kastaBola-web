"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  useAuthStore,
  PendingActionType,
} from "@/features/auth/stores/useAuthStore";

interface GuardActionOptions {
  actionType: Exclude<PendingActionType, null>;
  targetUrl: string;
  requireActivePlanOrQuota?: boolean;
  payload?: Record<string, unknown>;
}

export function useActionGuard() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const entitlement = useAuthStore((s) => s.entitlement);
  const setPendingAction = useAuthStore((s) => s.setPendingAction);

  const runGuardedAction = useCallback(
    ({
      actionType,
      targetUrl,
      requireActivePlanOrQuota = false,
      payload,
    }: GuardActionOptions) => {
      // 1. Belum login -> simpan niat aksi & arahkan ke /login
      if (!isAuthenticated) {
        setPendingAction({
          type: actionType,
          redirectTo: targetUrl,
          payload,
        });
        const callbackParam = encodeURIComponent(targetUrl);
        router.push(`/auth/login?callbackUrl=${callbackParam}&action=${actionType}`);
        return false;
      }

      // 2. Cek kuota / paket aktif (khusus aksi Buat EO / Event)
      if (requireActivePlanOrQuota) {
        const hasQuota = entitlement.remainingPremiumQuota > 0;
        const isNotExpired =
          !entitlement.expiresAt ||
          new Date(entitlement.expiresAt).getTime() > Date.now();
        const isPlanValid = entitlement.hasActiveSubscription && isNotExpired;

        if (!isPlanValid || !hasQuota) {
          toast.error("Kuota PREMIUM Event habis atau paket belum aktif", {
            description:
              "Silakan pilih paket PPE (IDR 89.000) atau Kasta Pro Monthly (IDR 199.000).",
          });
          router.push("/pricing?reason=quota_or_plan");
          return false;
        }
      }

      // 3. Lolos pengecekan di FE -> lanjut ke halaman/aksi tujuan
      router.push(targetUrl);
      return true;
    },
    [isAuthenticated, entitlement, setPendingAction, router],
  );

  return { runGuardedAction };
}