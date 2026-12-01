import { axiosClient } from '@/lib/axiosClient';
import { PlanType, PaymentStatus } from '../types/checkout.types';

export interface CheckoutOrder {
  id: string;
  planId: PlanType;
  baseAmount: number;
  uniqueCode: number;
  totalAmount: number;
  status: PaymentStatus; // 'PENDING' | 'VERIFYING' | 'SUCCESS' | 'EXPIRED'
  expiresAt: string;
  createdAt: string;
}

export const checkoutApi = {
  // Backend mengecek order aktif milik user untuk plan ini; jika belum ada, buat baru
  initOrder: async (planId: PlanType): Promise<CheckoutOrder> => {
    const { data } = await axiosClient.post('/payments/orders/init', { planId });
    return data;
  },

  // Ambil detail & status order (dipakai saat reload & saat polling)
  getOrderById: async (orderId: string): Promise<CheckoutOrder> => {
    const { data } = await axiosClient.get(`/payments/orders/${orderId}`);
    return data;
  },

  // User klik "Saya Sudah Transfer" -> ubah status di DB menjadi VERIFYING
  confirmManualTransfer: async (orderId: string): Promise<CheckoutOrder> => {
    const { data } = await axiosClient.patch(`/payments/orders/${orderId}/confirm`);
    return data;
  },
};