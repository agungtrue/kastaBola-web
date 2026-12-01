import { axiosClient } from '@/lib/axiosClient';

export type PlanType = 'PAY_PER_EVENT' | 'MONTHLY_SUBS' | 'YEARLY_SUBS';
export type SubsStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
export type InvoiceStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';

export interface SubscriptionPlan {
  id: string;
  name: string;
  code: string;
  type: PlanType;
  price: number;
  durationDays: number;
  maxPremiumQuota: number;
  features?: string[] | null;
  isActive: boolean;
}

export interface ActiveSubscription {
  id: string;
  createdById: string;
  organizerId?: string | null;
  planId: string;
  status: SubsStatus;
  usedPremiumQuota: number;
  remainingPremiumQuota: number;
  startDate: string;
  endDate: string;
  plan?: SubscriptionPlan;
}

export interface SubscriptionInvoice {
  id: string;
  invoiceNumber: string;
  createdById: string;
  organizerId?: string | null;
  planId: string;
  eventId?: string | null;
  amount: number;
  status: InvoiceStatus;
  paymentUrl?: string | null;
  paidAt?: string | null;
  expiredAt: string;
  createdAt: string;
  plan?: SubscriptionPlan;
  uniqueCode?: string
}

export interface CreateCheckoutPayload {
  planId: string;
  organizerId?: string;
  eventId?: string;
}

export const subscriptionsApi = {
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    const res = await axiosClient.get('/subscriptions/plans');
    return res.data?.data ?? res.data ?? [];
  },

  getMyActive: async (
    organizerId?: string,
  ): Promise<ActiveSubscription | null> => {
    const res = await axiosClient.get('/subscriptions/my-active', {
      params: organizerId ? { organizerId } : undefined,
    });
    return res.data?.data ?? res.data ?? null;
  },

  getMyInvoices: async (): Promise<SubscriptionInvoice[]> => {
    const res = await axiosClient.get('/subscriptions/my-invoices');
    return res.data?.data ?? res.data ?? [];
  },

  createCheckout: async (
    payload: CreateCheckoutPayload,
  ): Promise<SubscriptionInvoice> => {
    const res = await axiosClient.post('/subscriptions/checkout', payload);
    return res.data?.data ?? res.data;
  },
};