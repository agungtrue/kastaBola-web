import { z } from "zod";
import { CustomerRole } from "../types/auth.types";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

export const registerCustomerSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .regex(
      /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/,
      "Password harus mengandung setidaknya 1 huruf besar, 1 huruf kecil, dan 1 angka/simbol",
    ),
  fullName: z.string().min(1, "Nama lengkap tidak boleh kosong"),
  phone: z.string(),
  nickname: z.string().optional(),
  role: z.nativeEnum(CustomerRole).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterCustomerInput = z.infer<typeof registerCustomerSchema>;
