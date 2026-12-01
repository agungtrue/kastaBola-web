"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { AccessStatusNotice } from "@/components/AccessStatusNotice";

export function AuthSessionSync() {
  const token = useAuthStore((s) => s.token);
  const syncSession = useAuthStore((s) => s.syncSession);
  const accessNotice = useAuthStore((s) => s.accessNotice);
  const clearAccessNotice = useAuthStore((s) => s.clearAccessNotice);

  useEffect(() => {
    if (token) {
      void syncSession();
    }
  }, [token, syncSession]);

  if (!accessNotice) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-md overflow-y-auto">
      <AccessStatusNotice
        statusCode={accessNotice.statusCode}
        errorCode={accessNotice.errorCode}
        message={accessNotice.message}
        onBack={clearAccessNotice}
      />
    </div>
  );
}