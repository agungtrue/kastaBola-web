import axios from "axios";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";

export const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3007",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
axiosClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor (401 & 403 Handling)
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const errorCode: string | undefined =
      data?.code ?? data?.errorCode ?? data?.data?.code;
    const serverMessage: string | undefined =
      typeof data?.message === "string"
        ? data.message
        : Array.isArray(data?.message)
          ? data.message[0]
          : undefined;

    if (status === 401) {
      const hadToken = Boolean(useAuthStore.getState().token);
      useAuthStore.getState().clearAuth();

      if (typeof window !== "undefined") {
        const pathname = window.location.pathname;
        const currentPath = `${pathname}${window.location.search}`;
        const isProtectedPath =
          pathname.startsWith("/dashboard") || pathname.endsWith("/manage");

        if (isProtectedPath || hadToken) {
          const callbackQuery = encodeURIComponent(currentPath || "/");
          window.location.href = `/auth/login?callbackUrl=${callbackQuery}`;
        }
      }
    }

    if (status === 403 && typeof window !== "undefined") {
      if (
        errorCode === "QUOTA_EXCEEDED" ||
        errorCode === "SUBSCRIPTION_REQUIRED" ||
        errorCode === "SUBSCRIPTION_EXPIRED"
      ) {
        if (!window.location.pathname.startsWith("/pricing")) {
          window.location.href = "/pricing?reason=quota_or_plan";
        }
      } else {
        // Munculkan overlay AccessStatusNotice di AuthSessionSync tanpa reset state reload
        useAuthStore.getState().setAccessNotice({
          statusCode: 403,
          errorCode: errorCode ?? "FORBIDDEN",
          message: serverMessage ?? null,
        });
      }
    }

    return Promise.reject(error);
  },
);
