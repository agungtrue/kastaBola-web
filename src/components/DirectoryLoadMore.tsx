"use client";

import React from "react";
import { Loader2, ChevronDown } from "lucide-react";

interface DirectoryLoadMoreProps {
  loadedCount: number;
  totalItems: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  itemLabel?: string;
}

export function DirectoryLoadMore({
  loadedCount,
  totalItems,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  itemLabel = "item",
}: DirectoryLoadMoreProps) {
  if (totalItems <= 0) return null;

  const progressPct = Math.min(
    Math.round((loadedCount / totalItems) * 100),
    100,
  );

  return (
    <div className="pt-4 flex flex-col items-center justify-center space-y-4 font-mono">
      <div className="w-full max-w-xs space-y-1.5 text-center">
        <p className="text-[11px] text-brand-muted uppercase tracking-wider">
          MENAMPILKAN <strong className="text-foreground">{loadedCount}</strong>{" "}
          DARI <strong className="text-foreground">{totalItems}</strong>{" "}
          {itemLabel.toUpperCase()}
        </p>
        <div className="w-full h-1 bg-subcard rounded-full overflow-hidden border border-border-main">
          <div
            className="h-full bg-brand-volt rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {hasNextPage && (
        <button
          type="button"
          disabled={isFetchingNextPage}
          onClick={onLoadMore}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-card hover:bg-subcard border border-border-main hover:border-brand-volt/50 text-foreground font-black text-xs px-7 py-3.5 rounded-2xl uppercase tracking-wider transition-all shadow-md disabled:opacity-60 cursor-pointer"
        >
          {isFetchingNextPage ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-brand-volt" />
              <span>MEMUAT {itemLabel.toUpperCase()}...</span>
            </>
          ) : (
            <>
              <span>MUAT {itemLabel.toUpperCase()} BERIKUTNYA</span>
              <ChevronDown className="w-4 h-4 text-brand-volt" />
            </>
          )}
        </button>
      )}
    </div>
  );
}