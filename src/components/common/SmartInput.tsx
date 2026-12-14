"use client";

import React, { useEffect, useState } from "react";

export interface SmartInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "defaultValue"
> {
  /** Mendukung state string maupun number secara langsung */
  value: string | number | null | undefined;
  /** Menerima setter dari useState<number> maupun useState<string> */
  onValueChange: (value: any) => void;
  /** Nilai default saat input dikosongkan pada mode number (default: 0) */
  emptyNumberFallback?: number;
}

export const SmartInput = React.forwardRef<HTMLInputElement, SmartInputProps>(
  (
    {
      type = "text",
      value,
      onValueChange,
      emptyNumberFallback = 0,
      className = "",
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const isNumber = type === "number";
    const isTel = type === "tel";
    const isNumericText = !isNumber && rest.inputMode === "numeric";

    const formatToDisplay = (
      val: string | number | null | undefined,
    ): string => {
      if (val === null || val === undefined) return "";
      return String(val);
    };

    const [displayValue, setDisplayValue] = useState<string>(() =>
      formatToDisplay(value),
    );
    const [isFocused, setIsFocused] = useState(false);

    // Sinkronkan perubahan state dari luar (misal reset form / data fetch) saat user tidak sedang mengetik
    useEffect(() => {
      if (!isFocused) {
        setDisplayValue(formatToDisplay(value));
      }
    }, [value, isFocused]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;

      // 1. Cek mode telepon terlebih dahulu sebelum !isNumber
      if (isTel) {
        const sanitizedPhone = raw
          .replace(/[^\d+]/g, "")
          .replace(/(?!^)\+/g, "");

        setDisplayValue(sanitizedPhone);
        onValueChange(sanitizedPhone);
        return;
      }

      // 2. Mode digit identitas (No. Rekening / VA / NIK — string angka tanpa hapus 0 di depan)
      if (isNumericText) {
        const digitsOnly = raw.replace(/\D/g, "");
        setDisplayValue(digitsOnly);
        onValueChange(digitsOnly);
        return;
      }

      // 3. Mode teks standar
      if (!isNumber) {
        setDisplayValue(raw);
        onValueChange(raw);
        return;
      }

      // 4. Mode angka: izinkan kolom kosong saat Backspace ditekan sampai habis
      if (raw === "") {
        setDisplayValue("");
        onValueChange(emptyNumberFallback);
        return;
      }

      // Hilangkan leading zero saat user mengetik angka setelah 0 (misal "05" -> "5"), kecuali desimal "0."
      const sanitized =
        raw.length > 1 && raw.startsWith("0") && !raw.startsWith("0.")
          ? raw.replace(/^0+/, "") || "0"
          : raw;

      const parsed = Number(sanitized);
      if (!Number.isNaN(parsed)) {
        setDisplayValue(sanitized);
        onValueChange(parsed);
      }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);

      if (isNumber) {
        if (displayValue.trim() === "") {
          setDisplayValue(String(emptyNumberFallback));
          onValueChange(emptyNumberFallback);
        } else {
          const normalized = Number(displayValue);
          if (!Number.isNaN(normalized)) {
            setDisplayValue(String(normalized));
            onValueChange(normalized);
          }
        }
      }

      onBlur?.(e);
    };

    return (
      <input
        ref={ref}
        type={type}
        inputMode={isNumber ? "numeric" : isTel ? "tel" : rest.inputMode}
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={className}
        {...rest}
      />
    );
  },
);

SmartInput.displayName = "SmartInput";