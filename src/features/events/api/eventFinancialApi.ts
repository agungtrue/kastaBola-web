import { axiosClient } from "@/lib/axiosClient";

interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface UpdateEventFinancialsPayload {
  pitchCost: number;
  refereeFee: number;
  photographerFee: number;
  otherCosts: number;
}

export const eventFinancialApi = {
  updateFinancials: async (
    eventId: string,
    payload: UpdateEventFinancialsPayload,
  ) => {
    const res = await axiosClient.patch<ApiResponse<UpdateEventFinancialsPayload>>(
      `/organizers/events/${eventId}/financials`,
      payload,
    );
    return res.data.data;
  },
};