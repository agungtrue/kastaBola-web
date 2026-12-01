"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  fallbackHref?: string;
  backLabel?: string;
  maxWidthClass?: string;
}

export function PageBreadcrumb({
//   items={[{ label: "EO", href: "/eo" }, { label: organizer.name }]}
  items,
  fallbackHref = "/",
  backLabel = "",
  maxWidthClass = "max-w-6xl",
}: PageBreadcrumbProps) {
  const router = useRouter();

  const handleBack = () => {
    // Jika dibuka dari share link WA/tab baru (history <= 1), arahkan ke fallbackHref
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <div className={`w-full ${maxWidthClass} mx-auto px-2 py-1 mt-2 mb-1 font-mono`}>
      <div className="flex items-center justify-between gap-3">
        {/* TOMBOL KEMBALI (MOBILE & DESKTOP) */}
        <button
          type="button"
          onClick={handleBack}
          className="group inline-flex items-center gap-1.5 bg-subcard hover:bg-card text-foreground border border-border-main hover:border-brand-volt/50 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-brand-volt group-hover:-translate-x-0.5 transition-transform shrink-0" />
          <span>{backLabel}</span>
        </button>

        {/* BREADCRUMB TRAIL */}
        {/* <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[11px] text-brand-muted overflow-hidden min-w-0"
        >
          <Link
            href="/"
            aria-label="Beranda"
            className="hover:text-brand-volt transition-colors shrink-0 inline-flex items-center"
          >
            <Home className="w-3.5 h-3.5" />
          </Link>

          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;

            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                <ChevronRight className="w-3 h-3 text-border-main shrink-0" />

                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="uppercase font-bold hover:text-brand-volt transition-colors truncate max-w-[90px] sm:max-w-[150px]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className="uppercase font-black text-foreground truncate max-w-[130px] sm:max-w-[240px]"
                  >
                    {item.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav> */}
      </div>
    </div>
  );
}