import { axiosClient } from "@/lib/axiosClient";

export type EventType =
  | "OPEN_MATCH"
  | "MINI_LEAGUE"
  | "SPARING_HOST"
  | "FEO_MATCH";
export type EventStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ONGOING"
  | "COMPLETED"
  | "CANCELLED";

export interface BankAccountInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface Organizer {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  description?: string | null;
  bankAccountInfo?: BankAccountInfo | null;
  isActive: boolean;
  events?: EventItem[];
  createdAt: string;
  isVerified?: boolean;
}

export interface EventItem {
  id: string;
  organizerId: string;
  slug?: string;
  title: string;
  eventType: EventType;
  status: EventStatus;
  venueName: string;
  address?: string;
  eventDate: string;
  pricePerSlot: number;
  pricePerTeam?: number;
  maxSlots: number;
  filledSlots: number;
  organizer?: Organizer;
  createdAt: string;
}

export interface CreateOrganizerPayload {
  name: string;
  logoUrl?: string;
  description?: string;
  bankAccountInfo?: BankAccountInfo | null;
}

export interface UpdateOrganizerPayload {
  name?: string;
  slug?: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  description?: string | null;
  bankAccountInfo?: BankAccountInfo | null;
  isActive?: boolean;
}

export interface CreateEventPayload {
  title: string;
  eventType: EventType;
  venueName: string;
  pitchName?: string;
  address?: string;
  eventDate: string; // ISO string
  durationMinutes: number;
  gameFormat: string;

  // Inklusi Fasilitas
  includeReferee?: boolean;
  includePhotographer?: boolean;
  includeWater?: boolean;
  includeBibs?: boolean;
  includeFirstAid?: boolean,
  includeLaundry?: boolean,
  additionalFacilities?: string[],
  matchRules?: string[],

  // Finansial & Operasional
  pricePerSlot: number;
  pricePerTeam?: number;
  maxSlots: number;
  pitchCost?: number;
  refereeFee?: number;
  photographerFee?: number;
  otherCosts?: number;
}

export const organizersApi = {
  getMyOrganizers: async (): Promise<Organizer[]> => {
    const res = await axiosClient.get("/organizers/my-organizers");
    return res.data.data;
  },

  createOrganizer: async (
    payload: CreateOrganizerPayload,
  ): Promise<Organizer> => {
    const res = await axiosClient.post("/organizers", payload);
    return res.data;
  },

  updateOrganizer: async (
    id: string,
    payload: UpdateOrganizerPayload,
  ): Promise<Organizer> => {
    const res = await axiosClient.patch(`/organizers/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  createEvent: async (
    organizerId: string,
    payload: CreateEventPayload,
  ): Promise<EventItem> => {
    const res = await axiosClient.post(
      `/organizers/${organizerId}/events`,
      payload,
    );
    return res.data;
  },

  getPublicEvents: async (): Promise<EventItem[]> => {
    const res = await axiosClient.get("/organizers/events/public");
    return res.data.data;
  },

  getOrganizerBySlug: async (slug: string): Promise<Organizer> => {
    const res = await axiosClient.get(`/organizers/slug/${slug}`);
    return res.data.data;
  },

  // Ambil detail EO internal berdasarkan ID
  getOrganizerById: async (id: string): Promise<Organizer> => {
    const res = await axiosClient.get(`/organizers/${id}`);
    return res.data.data;
  },
};
