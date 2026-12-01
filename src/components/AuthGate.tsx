"use client";

import React from "react";
import { useShallow } from 'zustand/react/shallow';
import {
  useAuthStore,
  selectAuthCapabilities,
} from "@/features/auth/stores/useAuthStore";

interface AuthGateProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  allowedRoles?: string[];
  requirePremiumQuota?: boolean;
  requireTeam?: boolean;
  fallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
}

export function AuthGate({
  children,
  requireAuth = true,
  allowedRoles,
  requirePremiumQuota = false,
  requireTeam = false,
  fallback = null,
  loadingFallback = null,
}: AuthGateProps) {
  const caps = useAuthStore(useShallow(selectAuthCapabilities));

  if (caps.isHydrating) {
    return <>{loadingFallback}</>;
  }

  if (!requireAuth) {
    return caps.isAuthenticated ? <>{fallback}</> : <>{children}</>;
  }

  if (!caps.isAuthenticated) {
    return <>{fallback}</>;
  }

  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    (!caps.role || !allowedRoles.includes(caps.role))
  ) {
    return <>{fallback}</>;
  }

  if (requireTeam && !caps.hasTeam) {
    return <>{fallback}</>;
  }

  if (requirePremiumQuota && !caps.canCreatePremiumEvent) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
