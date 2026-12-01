"use client";

import React, { useRef } from "react";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { Loader2 } from "lucide-react";
import {
  useGoogleAuthMutation,
} from "@/features/auth/hooks/useAuthMutations";

interface GoogleAuthButtonProps {
  label?: string;
  callbackUrl?: string;
  onSuccess?: (data: any) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

export function GoogleAuthButton({
  label = "LANJUTKAN DENGAN GOOGLE",
  callbackUrl = "/dashboard",
  onSuccess,
  onError,
  disabled = false,
}: GoogleAuthButtonProps) {
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";
  const googleAuthMutation = useGoogleAuthMutation();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleGoogleSuccess = (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;
    if (!idToken) {
      onError?.("Google ID token tidak ditemukan pada respons.");
      return;
    }

    googleAuthMutation.mutate(idToken, {
      onSuccess: (res) => {
        onSuccess?.(res);
      },
      onError: (err: any) => {
        const msg =
          err?.response?.data?.message ||
          "Autentikasi Google gagal diproses oleh server.";
        onError?.(msg);
      },
    });
  };

  const handleTriggerClick = () => {
    if (disabled || googleAuthMutation.isPending) return;

    if (googleClientId) {
      const googleBtn = wrapperRef.current?.querySelector(
        '[role="button"], button',
      ) as HTMLElement | null;
      if (googleBtn) {
        googleBtn.click();
        return;
      }
    }

    const baseApiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(
      /\/+$/,
      "",
    );
    if (baseApiUrl) {
      window.location.href = `${baseApiUrl}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
      return;
    }

    onError?.(
      "NEXT_PUBLIC_GOOGLE_CLIENT_ID belum dikonfigurasi di environment frontend.",
    );
  };

  const isLoading = googleAuthMutation.isPending;

  return (
    <div className="relative w-full">
      <button
        type="button"
        disabled={disabled || isLoading}
        onClick={handleTriggerClick}
        className="w-full bg-subcard border border-border-main hover:border-brand-volt text-foreground font-mono font-bold py-3.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-3 shadow-md hover:shadow-brand-volt/10 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-brand-volt" />
        ) : (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.5s.7 2.8 1.9 5.2l3.7-2.9z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 17C3.7 20.7 7.5 24 12 24z"
            />
          </svg>
        )}
        <span>{isLoading ? "MEMVERIFIKASI GOOGLE..." : label}</span>
      </button>

      {googleClientId ? (
        <div
          ref={wrapperRef}
          className="opacity-0 pointer-events-none absolute inset-0 overflow-hidden h-0 w-0"
          aria-hidden="true"
        >
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() =>
              onError?.("Popup login Google dibatalkan atau gagal dimuat.")
            }
            useOneTap={false}
          />
        </div>
      ) : null}
    </div>
  );
}