import { axiosClient } from "@/lib/axiosClient";
import { AuthResponse, AuthUser } from "../types/auth.types";
import { LoginInput, RegisterCustomerInput } from "../schemas/auth.schema";

export const authApi = {
  loginCustomer: async (payload: LoginInput): Promise<AuthResponse> => {
    const { data } = await axiosClient.post("/auth/login", payload);
    return data?.data ?? data;
  },

  registerCustomer: async (
    payload: RegisterCustomerInput,
  ): Promise<AuthResponse> => {
    const { data } = await axiosClient.post("/auth/register", payload);
    return data?.data ?? data;
  },

  loginWithGoogle: async (idToken: string): Promise<AuthResponse> => {
    const { data } = await axiosClient.post("/auth/google", { idToken });
    return data?.data ?? data;
  },

  getProfile: async (): Promise<AuthUser> => {
    const { data } = await axiosClient.get("/auth/me");
    return data?.data ?? data;
  },
};