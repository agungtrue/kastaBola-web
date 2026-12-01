import React, { useState } from 'react';
import { uploadImageToStorage } from '@/lib/uploadHelper';
import { Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

export const LogoUploader = ({ onUploadSuccess }: { onUploadSuccess: (url: string) => void }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const publicUrl = await uploadImageToStorage(file, 'logos');
      setPreviewUrl(publicUrl);
      onUploadSuccess(publicUrl);
      toast.success('Logo berhasil diunggah!');
    } catch (err) {
      toast.error('Gagal mengunggah logo tim');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider block">
        LOGO TIM
      </label>
      
      <div className="flex items-center gap-4">
        {/* LOGO PREVIEW BOX */}
        <div className="w-16 h-16 rounded-2xl bg-[#0B0E11] border border-gray-800 flex items-center justify-center overflow-hidden shrink-0">
          {previewUrl ? (
            <img src={previewUrl} alt="Logo Preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-6 h-6 text-gray-600" />
          )}
        </div>

        {/* UPLOAD BUTTON */}
        <label className="flex-1 bg-[#1A1F26] hover:bg-[#222832] border border-gray-800 hover:border-[#CCFF00]/40 rounded-xl p-3 cursor-pointer transition-colors flex items-center justify-center gap-2 font-mono text-xs text-gray-300">
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#CCFF00]" />
              <span>MENGUNGGAH...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-[#CCFF00]" />
              <span>PILIH FOTO LOGO</span>
            </>
          )}
          <input
            type="file"
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
      </div>
    </div>
  );
};