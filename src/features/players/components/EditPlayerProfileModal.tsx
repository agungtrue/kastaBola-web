"use client";

import React, { useState, useEffect } from "react";
import { X, Save, Loader2, AtSign, MapPin, User } from "lucide-react";
import ImageUploader from "@/components/common/ImageUploader";

export interface EditablePlayerData {
  id: string;
  fullName: string;
  nickname: string;
  position?: string | null;
  dominantFoot?: string | null;
  city?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  socialMedia?: {
    instagram?: string | null;
    tiktok?: string | null;
  } | null;
}

interface EditPlayerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: EditablePlayerData;
  token: string;
  onSuccess: (updatedPlayer: EditablePlayerData) => void;
}

const POSITIONS = [
  { value: "GK", label: "GK - Goalkeeper" },
  { value: "CB", label: "CB - Center Back" },
  { value: "LB", label: "LB - Left Back" },
  { value: "RB", label: "RB - Right Back" },
  { value: "CDM", label: "CDM - Defensive Mid" },
  { value: "CM", label: "CM - Central Mid" },
  { value: "CAM", label: "CAM - Attacking Mid" },
  { value: "LW", label: "LW - Left Wing" },
  { value: "RW", label: "RW - Right Wing" },
  { value: "ST", label: "ST - Striker" },
];

const DOMINANT_FEET = [
  { value: "RIGHT", label: "Kanan" },
  { value: "LEFT", label: "Kiri" },
  { value: "BOTH", label: "Keduanya" },
];

export default function EditPlayerProfileModal({
  isOpen,
  onClose,
  player,
  token,
  onSuccess,
}: EditPlayerProfileModalProps) {
  const [form, setForm] = useState({
    fullName: player.fullName || "",
    nickname: player.nickname || "",
    position: player.position || "",
    dominantFoot: player.dominantFoot || "",
    city: player.city || "",
    bio: player.bio || "",
    avatarUrl: player.avatarUrl ?? null,
    bannerUrl: player.bannerUrl ?? null,
    instagram: player.socialMedia?.instagram || "",
    tiktok: player.socialMedia?.tiktok || "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setForm({
        fullName: player.fullName || "",
        nickname: player.nickname || "",
        position: player.position || "",
        dominantFoot: player.dominantFoot || "",
        city: player.city || "",
        bio: player.bio || "",
        avatarUrl: player.avatarUrl ?? null,
        bannerUrl: player.bannerUrl ?? null,
        instagram: player.socialMedia?.instagram || "",
        tiktok: player.socialMedia?.tiktok || "",
      });
      setError(null);
    }
  }, [isOpen, player]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.fullName.trim() || !form.nickname.trim()) {
      setError("Nama lengkap dan nickname wajib diisi.");
      return;
    }

    try {
      setIsSaving(true);
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3007";

      const payload = {
        fullName: form.fullName.trim(),
        nickname: form.nickname.trim().replace(/^@+/, ""),
        position: form.position || undefined,
        dominantFoot: form.dominantFoot || undefined,
        city: form.city.trim() || null,
        bio: form.bio.trim() || null,
        avatarUrl: form.avatarUrl,
        bannerUrl: form.bannerUrl,
        socialMedia: {
          instagram: form.instagram.replace(/^@+/, "").trim() || null,
          tiktok: form.tiktok.replace(/^@+/, "").trim() || null,
        },
      };

      const res = await fetch(`${baseUrl}/players/${player.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Gagal memperbarui profil pemain.");
      }

      onSuccess(json.data ?? json);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan saat menyimpan profil.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border-main rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-main">
          <h2 className="font-mono text-sm font-black uppercase tracking-wider text-foreground">
            Edit Profil Pemain
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="text-brand-muted hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
        >
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 font-mono text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Banner & Avatar Upload */}
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-2">
                Banner Sampul (Rasio 3:1)
              </label>
              <ImageUploader
                label="Unggah Banner Sampul"
                category="PLAYER_BANNER"
                aspectRatio={3}
                shape="banner"
                value={form.bannerUrl}
                token={token}
                allowRemove
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, bannerUrl: url }))
                }
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-2">
                Foto Profil (1:1)
              </label>
              <ImageUploader
                label="Foto Profil"
                category="PLAYER_AVATAR"
                aspectRatio={1}
                shape="circle"
                value={form.avatarUrl}
                token={token}
                allowRemove
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, avatarUrl: url }))
                }
              />
            </div>
          </div>

          {/* Nama & Nickname */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-subcard border border-border-main text-sm text-foreground focus:outline-none focus:border-brand-volt"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                Nickname (URL Profil)
              </label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.nickname}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nickname: e.target.value }))
                  }
                  placeholder="username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-subcard border border-border-main font-mono text-sm text-foreground focus:outline-none focus:border-brand-volt"
                />
              </div>
            </div>
          </div>

          {/* Posisi, Kaki Dominan, Kota */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                Posisi Utama
              </label>
              <select
                value={form.position}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, position: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-subcard border border-border-main text-sm text-foreground focus:outline-none focus:border-brand-volt"
              >
                <option value="">Pilih Posisi</option>
                {POSITIONS.map((pos) => (
                  <option key={pos.value} value={pos.value}>
                    {pos.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                Kaki Dominan
              </label>
              <select
                value={form.dominantFoot}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    dominantFoot: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-subcard border border-border-main text-sm text-foreground focus:outline-none focus:border-brand-volt"
              >
                <option value="">Pilih Kaki</option>
                {DOMINANT_FEET.map((foot) => (
                  <option key={foot.value} value={foot.value}>
                    {foot.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                Domisili / Kota
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, city: e.target.value }))
                  }
                  placeholder="Bekasi"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-subcard border border-border-main text-sm text-foreground focus:outline-none focus:border-brand-volt"
                />
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
              Bio Singkat
            </label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, bio: e.target.value }))
              }
              placeholder="Gaya bermain atau catatan singkat..."
              className="w-full px-4 py-2.5 rounded-xl bg-subcard border border-border-main text-sm text-foreground focus:outline-none focus:border-brand-volt"
            />
          </div>

          {/* Social Media */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                Instagram Username
              </label>
              <input
                type="text"
                value={form.instagram}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, instagram: e.target.value }))
                }
                placeholder="tanpa @"
                className="w-full px-4 py-2.5 rounded-xl bg-subcard border border-border-main font-mono text-sm text-foreground focus:outline-none focus:border-brand-volt"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-brand-muted mb-1.5">
                TikTok Username
              </label>
              <input
                type="text"
                value={form.tiktok}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tiktok: e.target.value }))
                }
                placeholder="tanpa @"
                className="w-full px-4 py-2.5 rounded-xl bg-subcard border border-border-main font-mono text-sm text-foreground focus:outline-none focus:border-brand-volt"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-main">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-xl border border-border-main font-mono text-xs font-bold text-brand-muted hover:text-foreground"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-btn-volt-bg hover:bg-btn-volt-hover text-btn-volt-text font-mono text-xs font-black uppercase tracking-wider"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Profil</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}