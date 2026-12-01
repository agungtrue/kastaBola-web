"use client";

import React, { useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Cropper, { Area } from "react-easy-crop";
import imageCompression from "browser-image-compression";
import { Upload, X, Check, Loader2, Camera, Trash2 } from "lucide-react";
import {
  uploadImageToStorage,
  UploadCategory,
} from "@/services/upload.service";

interface ImageUploaderProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  category: UploadCategory;
  aspectRatio?: number;
  label?: string;
  shape?: "circle" | "banner" | "square";
  variant?: "box" | "compact-button" | "avatar-badge";
  token: string;
  allowRemove?: boolean;
  enableCrop?: boolean;
}

async function getCroppedBlob(
  imageSrc: string,
  pixelCrop: Area,
): Promise<Blob> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = imageSrc;
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext("2d")!;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error("Gagal memproses hasil crop."));
        resolve(blob);
      },
      "image/webp",
      0.9,
    );
  });
}

export default function ImageUploader({
  value,
  onChange,
  category,
  aspectRatio = 1,
  label = "Unggah Gambar",
  shape = "square",
  variant = "box",
  token,
  allowRemove = false,
  enableCrop = true,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const processAndUploadFile = async (fileToProcess: File) => {
    setIsUploading(true);
    setError(null);
    try {
      const compressedFile = await imageCompression(fileToProcess, {
        maxSizeMB: 0.8,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
      });

      const uploaded = await uploadImageToStorage(
        compressedFile,
        category,
        token,
      );
      onChange(uploaded.url);
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan saat mengunggah.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    e.target.value = "";

    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file maksimal 10 MB.");
      return;
    }

    if (!enableCrop) {
      await processAndUploadFile(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result as string);
      setZoom(1);
      setCrop({ x: 0, y: 0 });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmCropAndUpload = async () => {
    if (!rawImageSrc || !croppedAreaPixels) return;
    try {
      setIsUploading(true);
      setError(null);

      const croppedBlob = await getCroppedBlob(rawImageSrc, croppedAreaPixels);
      const croppedFile = new File([croppedBlob], "upload.webp", {
        type: "image/webp",
      });

      const compressedFile = await imageCompression(croppedFile, {
        maxSizeMB: 0.8,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
      });

      const uploaded = await uploadImageToStorage(
        compressedFile,
        category,
        token,
      );

      onChange(uploaded.url);
      setRawImageSrc(null);
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan saat mengunggah.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={variant === "box" ? "space-y-2" : "inline-flex"}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleSelectFile}
      />

      {variant === "compact-button" ? (
        <button
          type="button"
          onClick={() => !isUploading && inputRef.current?.click()}
          disabled={isUploading}
          className="bg-background/80 hover:bg-background border border-border-main hover:border-brand-volt/40 text-brand-muted hover:text-foreground px-2.5 py-1.5 sm:px-3.5 rounded-xl text-[10px] sm:text-xs font-mono font-bold transition-all flex items-center gap-1.5 backdrop-blur-md shadow-lg cursor-pointer disabled:opacity-50"
        >
          {isUploading && !rawImageSrc ? (
            <Loader2 className="w-3.5 h-3.5 text-brand-volt animate-spin" />
          ) : (
            <Camera className="w-3.5 h-3.5 text-brand-volt" />
          )}
          <span>{label}</span>
        </button>
      ) : variant === "avatar-badge" ? (
        <button
          type="button"
          onClick={() => !isUploading && inputRef.current?.click()}
          disabled={isUploading}
          title={label}
          className="w-8 h-8 rounded-full bg-card hover:bg-subcard border border-border-main hover:border-brand-volt text-brand-volt flex items-center justify-center shadow-lg transition-all cursor-pointer disabled:opacity-50"
        >
          {isUploading && !rawImageSrc ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Camera className="w-3.5 h-3.5" />
          )}
        </button>
      ) : (
        <div className="flex items-center gap-3">
          <div
            onClick={() => !isUploading && inputRef.current?.click()}
            className={`group relative overflow-hidden border border-dashed border-border-main hover:border-brand-volt bg-subcard cursor-pointer transition-colors flex items-center justify-center ${
              shape === "circle"
                ? "w-24 h-24 rounded-full shrink-0"
                : shape === "banner"
                  ? "w-full h-36 rounded-2xl"
                  : "w-28 h-28 rounded-2xl shrink-0"
            }`}
          >
            {isUploading && !rawImageSrc ? (
              <Loader2 className="w-6 h-6 text-brand-volt animate-spin" />
            ) : value ? (
              <>
                <img
                  src={value}
                  alt={label}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-mono font-bold gap-1">
                  <Camera className="w-4 h-4 text-brand-volt" />
                  <span>Ganti</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-3 text-brand-muted">
                <Upload className="w-5 h-5 text-brand-volt mb-1.5" />
                <span className="font-mono text-[11px] font-bold">{label}</span>
              </div>
            )}
          </div>

          {allowRemove && value && !isUploading && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-main text-xs font-mono text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          )}
        </div>
      )}

      {variant === "box" && error && (
        <p className="font-mono text-xs text-red-400">{error}</p>
      )}

      {rawImageSrc &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-card border border-border-main rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border-main">
                <h3 className="font-mono text-sm font-black uppercase tracking-wider text-foreground">
                  Sesuaikan Posisi Gambar
                </h3>
                <button
                  type="button"
                  onClick={() => setRawImageSrc(null)}
                  disabled={isUploading}
                  className="text-brand-muted hover:text-foreground"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative w-full h-72 bg-black">
                <Cropper
                  image={rawImageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspectRatio}
                  cropShape={shape === "circle" ? "round" : "rect"}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-brand-muted">
                    Zoom
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-brand-volt"
                  />
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setRawImageSrc(null)}
                    disabled={isUploading}
                    className="px-4 py-2 rounded-xl border border-border-main font-mono text-xs font-bold text-brand-muted hover:text-foreground"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCropAndUpload}
                    disabled={isUploading}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-btn-volt-bg hover:bg-btn-volt-hover text-btn-volt-text font-mono text-xs font-black uppercase tracking-wider"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengunggah...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Simpan & Unggah</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
