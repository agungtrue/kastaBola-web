import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ProtectedRouteGuard } from "@/components/ProtectedRouteGuard";

function DashboardGuardFallback() {
  return (
    <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono">
      <Loader2 className="w-8 h-8 animate-spin text-brand-volt" />
      <p className="text-xs font-bold uppercase tracking-widest text-brand-volt">
        MEMUAT DASHBOARD...
      </p>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardGuardFallback />}>
      <ProtectedRouteGuard>{children}</ProtectedRouteGuard>
    </Suspense>
  );
}