import { AuthEntitlement, AuthUser, PlanType } from "../types/auth.types";

export type CanonicalPlanKey = "PPE" | "PRO_MONTHLY";

export type PaidPlanType = "PPE_MATCHDAY" | "KASTA_PRO_MONTHLY";

export interface PlanQuotaRule {
  readonly maxPremiumEvents: number;
  readonly durationDays: number;
}

export const PLAN_QUOTA_POLICY: Record<CanonicalPlanKey, PlanQuotaRule> = {
  PPE: {
    maxPremiumEvents: 2,
    durationDays: 1,
  },
  PRO_MONTHLY: {
    maxPremiumEvents: 6,
    durationDays: 30,
  },
};

export const DEFAULT_ENTITLEMENT: Readonly<AuthEntitlement> = {
  hasActiveSubscription: false,
  planType: null,
  expiresAt: null,
  remainingPremiumQuota: 0,
  maxPremiumQuota: 0,
};

export type ProfileWithEntitlementSource = AuthUser & {
  subscription?: {
    planType?: string | null;
    plan?: string | null;
    expiresAt?: string | null;
    remainingPremiumQuota?: number;
    remainingQuota?: number;
    maxPremiumQuota?: number;
  } | null;
  entitlement?: AuthEntitlement | null;
};

export function isPaidPlanType(
  planType: PlanType | string | null | undefined,
): planType is PaidPlanType {
  return planType === "PPE_MATCHDAY" || planType === "KASTA_PRO_MONTHLY";
}

function resolveMaxQuotaByPlan(planType: string | null): number {
  const canonical = toCanonicalPlanKey(planType);
  if (!canonical) return 0;
  return PLAN_QUOTA_POLICY[canonical].maxPremiumEvents;
}

export function normalizeEntitlement(
  input?: AuthEntitlement | Partial<AuthEntitlement> | null,
): AuthEntitlement {
  if (!input) {
    return { ...DEFAULT_ENTITLEMENT };
  }

  const planType = input.planType ?? null;
  const fallbackMax = resolveMaxQuotaByPlan(planType);

  return {
    hasActiveSubscription: Boolean(input.hasActiveSubscription),
    planType,
    expiresAt: input.expiresAt ?? null,
    remainingPremiumQuota: Math.max(
      0,
      Number(input.remainingPremiumQuota ?? 0),
    ),
    maxPremiumQuota: Math.max(
      0,
      Number(input.maxPremiumQuota ?? fallbackMax),
    ),
  };
}

export function isEntitlementExpired(expiresAt: string | null): boolean {
  if (!expiresAt) {
    return false;
  }
  const timestamp = Date.parse(expiresAt);
  if (Number.isNaN(timestamp)) {
    return true;
  }
  return timestamp <= Date.now();
}

export function resolveEntitlementFromProfile(
  profile: ProfileWithEntitlementSource,
): AuthEntitlement {
  if (profile.entitlement) {
    return normalizeEntitlement(profile.entitlement);
  }

  const sub = profile.subscription;
  if (!sub) {
    return { ...DEFAULT_ENTITLEMENT };
  }

  const planType = sub.planType ?? sub.plan ?? null;
  const expiresAt = sub.expiresAt ?? null;
  const isActive = Boolean(planType) && !isEntitlementExpired(expiresAt);
  const maxPremiumQuota =
    sub.maxPremiumQuota ?? resolveMaxQuotaByPlan(planType);
  const remainingPremiumQuota = Number(
    sub.remainingPremiumQuota ?? sub.remainingQuota ?? 0,
  );

  return normalizeEntitlement({
    hasActiveSubscription: isActive,
    planType,
    expiresAt,
    remainingPremiumQuota,
    maxPremiumQuota,
  });
}

export function canPublishPremiumEvent(entitlement: AuthEntitlement): boolean {
  if (!entitlement.hasActiveSubscription) {
    return false;
  }
  if (isEntitlementExpired(entitlement.expiresAt)) {
    return false;
  }
  return entitlement.remainingPremiumQuota > 0;
}

export function toCanonicalPlanKey(
  planType: PlanType | string | null | undefined,
): CanonicalPlanKey | null {
  if (!planType) return null;
  if (planType === "PAY_PER_EVENT" || planType === "PPE_MATCHDAY") {
    return "PPE";
  }
  if (planType === "MONTHLY" || planType === "KASTA_PRO_MONTHLY") {
    return "PRO_MONTHLY";
  }
  return null;
}
