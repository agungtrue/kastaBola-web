"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface UseQueryTabOptions<T extends string> {
  paramName?: string;
  defaultTab: T;
  validTabs: readonly T[];
  /**
   * "replace" (rekomendasi SaaS untuk tab dalam 1 page agar history tidak penuh)
   * "push" (jika tiap perpindahan tab ingin masuk ke history Back/Forward browser)
   */
  historyMode?: "replace" | "push";
}

export function useQueryTab<T extends string>({
  paramName = "tab",
  defaultTab,
  validTabs,
  historyMode = "replace",
}: UseQueryTabOptions<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTab = useMemo<T>(() => {
    const raw = searchParams.get(paramName);
    if (raw && (validTabs as readonly string[]).includes(raw)) {
      return raw as T;
    }
    return defaultTab;
  }, [searchParams, paramName, validTabs, defaultTab]);

  const setActiveTab = useCallback(
    (nextTab: T) => {
      const params = new URLSearchParams(searchParams.toString());

      // Jika kembali ke tab default, hapus param agar URL tetap bersih (mis. /t/slug)
      if (nextTab === defaultTab) {
        params.delete(paramName);
      } else {
        params.set(paramName, nextTab);
      }

      const qs = params.toString();
      const targetUrl = qs ? `${pathname}?${qs}` : pathname;

      if (historyMode === "push") {
        router.push(targetUrl, { scroll: false });
      } else {
        router.replace(targetUrl, { scroll: false });
      }
    },
    [searchParams, paramName, defaultTab, pathname, router, historyMode],
  );

  return { activeTab, setActiveTab };
}