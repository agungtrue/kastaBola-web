"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface MusicToggleProps {
  src?: string;
  volume?: number;
  autoPlay?: boolean;
  showLabel?: boolean;
}

// Singleton state di luar komponen agar aman dari double-mount & navigasi antar halaman
let sharedAudio: HTMLAudioElement | null = null;
let isUserStopped = false;
let isAutoplayAttempted = false;
let wasPlayingBeforeHidden = false;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

function getSharedAudio(
  src: string,
  volume: number,
  autoPlay: boolean
): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;

  if (!sharedAudio) {
    sharedAudio = new Audio(src);
    sharedAudio.loop = true;
    sharedAudio.preload = autoPlay ? "auto" : "none";
    sharedAudio.dataset.src = src;
  } else if (sharedAudio.dataset.src !== src) {
    sharedAudio.pause();
    sharedAudio.src = src;
    sharedAudio.dataset.src = src;
  }

  sharedAudio.volume = volume;
  return sharedAudio;
}

export function MusicToggle({
  src = "/audio/kastabola-anthem.mp3",
  volume = 0.50,
  autoPlay = true,
  showLabel = false,
}: MusicToggleProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const syncState = useCallback(() => {
    if (!sharedAudio) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying(!sharedAudio.paused);
  }, []);

  useEffect(() => {
    const audio = getSharedAudio(src, volume, autoPlay);
    if (!audio) return;

    subscribers.add(syncState);
    audio.addEventListener("play", syncState);
    audio.addEventListener("pause", syncState);

    const cleanupGestureListeners = () => {
      window.removeEventListener("click", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    };

    const handleFirstGesture = async (e: Event) => {
      // Jangan memicu autoplay jika klik pertama user langsung menekan tombol Stop/Play ini
      if (
        e.target instanceof Element &&
        e.target.closest('[data-music-toggle="true"]')
      ) {
        cleanupGestureListeners();
        return;
      }

      if (isUserStopped || !audio.paused) {
        cleanupGestureListeners();
        return;
      }

      try {
        await audio.play();
        notifySubscribers();
        cleanupGestureListeners();
      } catch {
        // Menunggu interaksi valid berikutnya jika masih diblokir
      }
    };

    // Autoplay hanya dijalankan 1x saat pertama kali aplikasi dibuka
    if (autoPlay && !isAutoplayAttempted && !isUserStopped) {
      isAutoplayAttempted = true;
      audio
        .play()
        .then(() => {
          notifySubscribers();
        })
        .catch(() => {
          // Fallback: langsung nyala pada klik atau ketikan pertama di mana saja
          window.addEventListener("click", handleFirstGesture, true);
          window.addEventListener("keydown", handleFirstGesture, true);
        });
    } else {
      syncState();
    }

    // Hentikan sementara saat pindah tab / minimize HP, lalu lanjutkan jika tidak di-stop manual
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!audio.paused) {
          wasPlayingBeforeHidden = true;
          audio.pause();
          notifySubscribers();
        }
      } else if (wasPlayingBeforeHidden && !isUserStopped) {
        wasPlayingBeforeHidden = false;
        audio.play().then(notifySubscribers).catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      subscribers.delete(syncState);
      audio.removeEventListener("play", syncState);
      audio.removeEventListener("pause", syncState);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      cleanupGestureListeners();
    };
  }, [src, volume, autoPlay, syncState]);

  const togglePlay = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const audio = getSharedAudio(src, volume, autoPlay);
    if (!audio) return;

    if (!audio.paused) {
      // HARD STOP: Hentikan pemutaran, reset posisi ke 0, dan matikan proses decoding di background
      isUserStopped = true;
      wasPlayingBeforeHidden = false;
      audio.pause();
      if (audio.readyState > 0) {
        audio.currentTime = 0;
      }
      notifySubscribers();
    } else {
      isUserStopped = false;
      try {
        await audio.play();
      } catch (err) {
        console.warn("Gagal memutar audio:", err);
      }
      notifySubscribers();
    }
  };

  return (
    <button
      type="button"
      data-music-toggle="true"
      onClick={togglePlay}
      title={isPlaying ? "Stop Musik" : "Putar Musik Latar"}
      aria-label={isPlaying ? "Stop Musik" : "Putar Musik Latar"}
      className={`p-2 rounded-xl border transition-all flex items-center gap-2 cursor-pointer relative z-20 ${
        isPlaying
          ? "bg-brand-volt/10 text-brand-volt border-brand-volt/40 shadow-sm shadow-brand-volt/10"
          : "bg-subcard text-brand-muted hover:text-foreground border-border-main"
      }`}
    >
      {isPlaying ? (
        <div className="flex items-center gap-1.5">
          <Volume2 className="w-4 h-4 shrink-0" />
          <span className="flex items-end gap-[2px] h-3">
            <span className="w-[2px] bg-brand-volt animate-pulse h-full" />
            <span className="w-[2px] bg-brand-volt animate-bounce h-2" />
            <span className="w-[2px] bg-brand-volt animate-pulse h-2.5" />
          </span>
        </div>
      ) : (
        <VolumeX className="w-4 h-4 shrink-0" />
      )}

      {showLabel && (
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider hidden sm:inline">
          {isPlaying ? "SOUND ON" : "STOPPED"}
        </span>
      )}
    </button>
  );
}