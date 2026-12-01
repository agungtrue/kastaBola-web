"use client";

import React, { useState } from "react";
import { useCreateOrganizer } from "../hooks/useOrganizers";
import { uploadImageToStorage } from "@/lib/uploadHelper";
import { toast } from "sonner";
import {
  Plus,
  X,
  Loader2,
  Building2,
  Upload,
  Image as ImageIcon,
  CreditCard,
} from "lucide-react";

export const CreateOrganizerDialog: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const createOrganizerMutation = useCreateOrganizer();

  const [form, setForm] = useState({
    name: "",
    description: "",
    logoUrl: "",
    bankName: "",
    accountNumber: "",
    accountHolder: "",
  });

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran logo maksimal 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const publicUrl = await uploadImageToStorage(file, "logos");
      setForm((prev) => ({ ...prev, logoUrl: publicUrl }));
      toast.success("Logo komunitas berhasil diunggah!");
    } catch (err) {
      toast.error("Gagal mengunggah logo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("NAMA KOMUNITAS WAJIB DIISI", {
        description: "Harap masukkan nama komunitas atau entitas EO kamu.",
      });
      return;
    }

    // Build Payload
    const payload: any = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      logoUrl: form.logoUrl || undefined,
    };

    if (form.bankName && form.accountNumber && form.accountHolder) {
      payload.bankAccountInfo = {
        bankName: form.bankName.trim(),
        accountNumber: form.accountNumber.trim(),
        accountHolder: form.accountHolder.trim(),
      };
    }

    createOrganizerMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("PROFIL EO BERHASIL DIBUAT! 🛡️", {
          description:
            "Kamu sekarang dapat menerbitkan sesi event / Open Match.",
          style: {
            border: "1px solid var(--brand-volt)",
            color: "var(--brand-volt)",
          },
        });
        setIsOpen(false);
        setForm({
          name: "",
          description: "",
          logoUrl: "",
          bankName: "",
          accountNumber: "",
          accountHolder: "",
        });
      },
      onError: (err: any) => {
        toast.error("GAGAL MEMBUAT PROFIL EO", {
          description:
            err?.response?.data?.message || "Terjadi kesalahan pada server.",
        });
      },
    });
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full sm:w-auto flex items-center justify-center bg-btn-volt-bg text-btn-volt-text hover:opacity-90 font-black px-5 py-3 rounded-2xl uppercase tracking-wider text-xs transition-all gap-2 shadow-lg shadow-brand-volt/10 cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[3]" />
        <span>BUAT PROFIL EO BARU</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto transition-colors">
          <div className="bg-card border border-border-main rounded-3xl w-full max-w-lg p-6 sm:p-8 relative text-foreground space-y-6 shadow-2xl my-auto">
            {/* CLOSE BUTTON */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 text-brand-muted hover:text-foreground bg-subcard p-2 rounded-xl border border-border-main transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* HEADER */}
            <div>
              {/* <span className="text-brand-gold font-mono text-[10px] font-bold uppercase tracking-widest bg-brand-gold/10 px-3 py-1 rounded-full border border-brand-gold/20">
                REGISTRASI HOST EVENT
              </span> */}
              <h2 className="text-2xl font-black uppercase tracking-tight mt-2 text-foreground flex items-center gap-2">
                PROFIL EVENT ORGANIZER
              </h2>
              <p className="text-xs font-mono text-brand-muted mt-1">
                Daftarkan nama komunitas atau badan usaha penylenggara kamu.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 font-mono text-xs"
            >

              {/* NAMA EO */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-gold uppercase tracking-wider block">
                  NAMA KOMUNITAS / ORGANIZER *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jakarta Mini Soccer Weekdays"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              {/* DESKRIPSI */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider block">
                  DESKRIPSI SINGKAT
                </label>
                <textarea
                  rows={3}
                  placeholder="Komunitas fun soccer routine tiap Selasa malam area Jakarta Selatan..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full bg-subcard border border-border-main rounded-xl p-3 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                />
              </div>

              {/* INFORMASI REKENING PEMBAYARAN (OPTIONAL) */}
              <div className="space-y-3 pt-3 border-t border-border-main">
                <div className="flex items-center gap-2 text-brand-volt">
                  <CreditCard className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">
                    REKENING PENERIMAAN SLOT (OPSIONAL)
                  </span>
                </div>
                <p className="text-[10px] text-brand-muted">
                  Digunakan pemain untuk konfirmasi transfer slot pertandingan.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Nama Bank (BCA/Mandiri)"
                    value={form.bankName}
                    onChange={(e) =>
                      setForm({ ...form, bankName: e.target.value })
                    }
                    className="bg-subcard border border-border-main rounded-xl p-2.5 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                  <input
                    type="text"
                    placeholder="No. Rekening"
                    value={form.accountNumber}
                    onChange={(e) =>
                      setForm({ ...form, accountNumber: e.target.value })
                    }
                    className="bg-subcard border border-border-main rounded-xl p-2.5 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                  <input
                    type="text"
                    placeholder="Atas Nama"
                    value={form.accountHolder}
                    onChange={(e) =>
                      setForm({ ...form, accountHolder: e.target.value })
                    }
                    className="bg-subcard border border-border-main rounded-xl p-2.5 text-foreground placeholder-brand-muted/70 focus:outline-none focus:border-brand-volt transition-colors"
                  />
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-main">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-3 rounded-xl border border-border-main text-brand-muted font-bold uppercase hover:text-foreground hover:bg-subcard transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createOrganizerMutation.isPending || isUploading}
                  className="bg-btn-volt-bg text-btn-volt-text font-black px-6 py-3.5 rounded-xl uppercase tracking-wider text-xs hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-brand-volt/20 disabled:opacity-50 cursor-pointer"
                >
                  {createOrganizerMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin text-btn-volt-text" />
                  ) : (
                    "BUAT PROFIL EO ➔"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
