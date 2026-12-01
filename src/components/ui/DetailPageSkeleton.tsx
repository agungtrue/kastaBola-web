import React from "react";

export default function DetailPageSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 font-mono animate-pulse">
      {/* HERO / HEADER CARD SKELETON */}
      <div className="bg-card border border-border-main rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-subcard border border-border-main shrink-0" />
            <div className="space-y-2.5">
              <div className="h-4 w-24 rounded-full bg-brand-volt/20" />
              <div className="h-6 w-48 sm:w-72 rounded-xl bg-subcard" />
              <div className="h-3.5 w-36 sm:w-52 rounded-lg bg-subcard" />
            </div>
          </div>

          <div className="h-10 w-32 rounded-xl bg-subcard self-start sm:self-center" />
        </div>

        {/* META INFO CHIPS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border-main">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="bg-subcard border border-border-main rounded-2xl p-3 space-y-2"
            >
              <div className="h-2.5 w-16 rounded bg-card" />
              <div className="h-4 w-24 rounded bg-card" />
            </div>
          ))}
        </div>
      </div>

      {/* TAB BAR SKELETON */}
      <div className="flex items-center gap-2 overflow-hidden">
        {[1, 2, 3, 4].map((tab) => (
          <div
            key={tab}
            className="h-10 w-28 rounded-2xl bg-card border border-border-main shrink-0"
          />
        ))}
      </div>

      {/* CONTENT BODY SKELETON */}
      <div className="bg-card border border-border-main rounded-3xl p-6 space-y-4">
        <div className="h-4 w-44 rounded bg-subcard" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((card) => (
            <div
              key={card}
              className="bg-subcard border border-border-main rounded-2xl p-4 space-y-3"
            >
              <div className="flex justify-between">
                <div className="h-3 w-24 rounded bg-card" />
                <div className="h-3 w-16 rounded bg-card" />
              </div>
              <div className="flex items-center justify-between pt-2">
                <div className="h-4 w-28 rounded bg-card" />
                <div className="h-6 w-12 rounded-lg bg-card" />
                <div className="h-4 w-28 rounded bg-card" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}