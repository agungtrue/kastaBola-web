import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CreateCheckoutPayload,
  subscriptionsApi,
} from '../api/subscriptionsApi';
import { useAuthStore } from '@/features/auth/stores/useAuthStore';

export const SUBS_PLANS_KEY = ['subscriptions', 'plans'];
export const MY_ACTIVE_SUBS_KEY = (organizerId?: string) => [
  'subscriptions',
  'my-active',
  organizerId ?? 'default',
];
export const MY_INVOICES_KEY = ['subscriptions', 'my-invoices'];

export const useSubscriptionPlans = () => {
  return useQuery({
    queryKey: SUBS_PLANS_KEY,
    queryFn: () => subscriptionsApi.getPlans(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useMyActiveSubscription = (organizerId?: string) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const query = useQuery({
    queryKey: MY_ACTIVE_SUBS_KEY(organizerId),
    queryFn: () => subscriptionsApi.getMyActive(organizerId),
    enabled: isAuthenticated,
    select: (data) => {
      if (!data) return null;
      const isExpired = new Date(data.endDate).getTime() < Date.now();
      return isExpired ? null : data;
    },
  });

  const hasActivePass = Boolean(
    query.data && query.data.status === 'ACTIVE',
  );

  return {
    ...query,
    activeSubscription: query.data ?? null,
    hasActivePass,
  };
};

export const useMyInvoices = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: MY_INVOICES_KEY,
    queryFn: () => subscriptionsApi.getMyInvoices(),
    enabled: isAuthenticated,
  });
};

export const useCreateCheckout = (organizerId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCheckoutPayload) =>
      subscriptionsApi.createCheckout(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_INVOICES_KEY });
      queryClient.invalidateQueries({
        queryKey: MY_ACTIVE_SUBS_KEY(organizerId),
      });
    },
  });
};