'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/features/auth/stores/useAuthStore';
import { AccessStatusNotice } from '@/components/AccessStatusNotice';

interface ProtectedRouteGuardProps {
  children: React.ReactNode;
  /** Opsional: wajib punya hak pemilik pada resource tertentu (misal halaman /manage) */
  requireOwnership?: boolean;
  isOwner?: boolean;
  isCheckingOwnership?: boolean;
  forbiddenCode?: string;
  forbiddenMessage?: string;
}

export function ProtectedRouteGuard({
  children,
  requireOwnership = false,
  isOwner = true,
  isCheckingOwnership = false,
  forbiddenCode = 'FORBIDDEN_NOT_OWNER',
  forbiddenMessage = 'Kamu tidak memiliki izin untuk mengelola halaman ini.',
}: ProtectedRouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (!hasMounted || isHydrating) return;

    if (!token || !isAuthenticated) {
      const qs = searchParams?.toString();
      const fullPath = qs ? `${pathname}?${qs}` : pathname;
      router.replace(`/auth/login?callbackUrl=${encodeURIComponent(fullPath || '/dashboard')}`);
    }
  }, [hasMounted, isHydrating, token, isAuthenticated, pathname, searchParams, router]);

  if (!hasMounted || isHydrating || (!isAuthenticated && token)) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono">
        <Loader2 className="w-8 h-8 animate-spin text-brand-volt" />
        <p className="text-xs font-bold uppercase tracking-widest text-brand-volt">
          MEMVERIFIKASI SESI &amp; HAK AKSES...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requireOwnership && isCheckingOwnership) {
    return (
      <div className="bg-background min-h-screen text-foreground flex flex-col items-center justify-center space-y-3 font-mono">
        <Loader2 className="w-8 h-8 animate-spin text-brand-volt" />
        <p className="text-xs font-bold uppercase tracking-widest text-brand-volt">
          MEMERIKSA KEPEMILIKAN RESOURCE...
        </p>
      </div>
    );
  }

  if (requireOwnership && !isOwner) {
    return (
      <AccessStatusNotice
        statusCode={403}
        errorCode={forbiddenCode}
        message={forbiddenMessage}
        onBack={() => router.replace('/dashboard')}
      />
    );
  }

  return <>{children}</>;
}