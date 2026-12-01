import { axiosClient } from "@/lib/axiosClient";
import { PublicEvent, PublicEventsFilter, PublicEventsPageResponse } from "../types/event.types";
import { ApiResponse } from "../../../types/api.types"

export type RegistrationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED";

export interface EventDetail {
  id: string;
  title: string;
  slug: string;
  eventType: "OPEN_MATCH" | "FEO_MATCH" | "MINI_LEAGUE";
  status: "DRAFT" | "PUBLISHED" | "LIVE" | "ONGOING" | "COMPLETED" | "CANCELLED";
  bannerUrl?: string | null;
  regionId?: number | null;
  venueName: string;
  pitchName?: string | null;
  address?: string | null;
  eventDate: string;
  durationMinutes: number;
  gameFormat: string;
  includeReferee: boolean;
  includePhotographer: boolean;
  includeWater: boolean;
  includeBibs: boolean;
  pricePerSlot: number;
  pricePerTeam: number;
  maxSlots: number;
  filledSlots: number;
  includeFirstAid: boolean;
  includeLaundry: boolean;
  additionalFacilities: string;
  matchRules: string;
  organizer?: {
    id: string;
    name: string;
    slug: string;
    logoUrl?: string | null;
    verified: boolean;
    phone?: string | null;
    bankAccountInfo?: {
      bankName: string;
      accountNumber: string;
      accountHolder: string;
    } | null;
  } | null;
  confirmedParticipants: Array<{
    id: string;
    registeredAt: string;
    team?: {
      id: string;
      name: string;
      shortCode: string;
      logoUrl?: string | null;
      slug: string;
    } | null;
    player?: {
      id: string;
      fullName: string;
      nickname?: string | null;
      position: string;
      avatarUrl?: string | null;
    } | null;
  }>;
}

export interface UpdateEventDetailsPayload {
  title?: string;
  venueName?: string;
  pitchName?: string;
  address?: string;
  bannerUrl?: string;
  durationMinutes?: number;
  includeReferee?: boolean;
  includePhotographer?: boolean;
  includeWater?: boolean;
  includeBibs?: boolean;
  includeFirstAid?: boolean;
  includeLaundry?: boolean;
  additionalFacilities?: string[];
  matchRules?: string[];
}

export const eventsManageApi = {
  updateEventDetails: async (
    eventId: string,
    payload: UpdateEventDetailsPayload,
  ) => {
    const { data } = await axiosClient.patch(
      `/events/${eventId}/details`,
      payload,
    );
    return data?.data ?? data;
  },
};

export interface MyEventRegistration {
  id: string;
  eventId: string;
  status: RegistrationStatus;
  amountDue: number;
  paymentProofUrl?: string | null;
  notes?: string | null;
  team?: {
    id: string;
    name: string;
    shortCode: string;
  } | null;
}

export interface ApplyEventPayload {
  teamId?: string;
  paymentProofUrl?: string;
  notes?: string;
}

export interface ManageableTeamOption {
  id: string;
  name: string;
  shortCode: string;
  logoUrl?: string | null;
}

// Query Key Factory Terpusat
export const EVENT_KEYS = {
  all: ["events"] as const,
  lists: () => [...EVENT_KEYS.all, "public-directory"] as const,
  details: () => [...EVENT_KEYS.all, "detail"] as const,
  detail: (slugOrId: string) => [...EVENT_KEYS.details(), slugOrId] as const,
  myRegistration: (eventId: string) =>
    [...EVENT_KEYS.all, "my-registration", eventId] as const,
  manage: (eventId: string) => [...EVENT_KEYS.all, "manage", eventId] as const,
};

export const eventDetailApi = {
  getPublicEvents: async (
    filters: PublicEventsFilter,
    page = 1,
    limit = 12,
  ): Promise<PublicEventsPageResponse> => {
    const { data } = await axiosClient.get<any>("/events/public", {
      params: {
        location: filters.location.trim() || undefined,
        date: filters.date || undefined,
        type: filters.eventType !== "ALL" ? filters.eventType : undefined,
        status: filters.status !== "ALL" ? filters.status : undefined,
        page,
        limit,
      },
    });

    // Format standar NestJS Interceptor: { success: true, data: [...], meta: {...} }
    if (Array.isArray(data?.data)) {
      return {
        items: data.data,
        meta: data.meta ?? {
          page,
          limit,
          totalItems: data.data.length,
          totalPages: 1,
          hasNextPage: false,
        },
        summary: data.summary ?? data.meta?.summary,
      };
    }

    // Fallback jika langsung mengembalikan { items, meta }
    if (Array.isArray(data?.items)) {
      return data;
    }

    return {
      items: [],
      meta: {
        page,
        limit,
        totalItems: 0,
        totalPages: 1,
        hasNextPage: false,
      },
    };
  },

  getEventDetail: async (slugOrId: string): Promise<EventDetail> => {
    const { data } = await axiosClient.get<ApiResponse<EventDetail>>(
      `/events/public/${slugOrId}`,
    );
    return data?.data;
  },

  getMyRegistration: async (
    eventId: string,
  ): Promise<MyEventRegistration | null> => {
    const { data } = await axiosClient.get<ApiResponse<MyEventRegistration>>(
      `/events/${eventId}/my-registration`,
    );
    return data?.data;
  },

  applyToEvent: async (
    eventId: string,
    payload: ApplyEventPayload,
  ): Promise<MyEventRegistration> => {
    const { data } = await axiosClient.post<MyEventRegistration>(
      `/events/${eventId}/apply`,
      payload,
    );
    return data;
  },

  getMyManageableTeams: async (): Promise<[]> => {
    const { data } = await axiosClient.get(
      "/teams/my-teams",
    );
    return data?.data;
  },
};

// Mock data untuk preview langsung (termasuk status LIVE, UPCOMING, dan COMPLETED)
// export const MOCK_PUBLIC_EVENTS: PublicEvent[] = [
//   {
//     id: "evt-live-1",
//     slug: "bekasi-friday-night-feo-live",
//     title: "Bekasi Night Trofeo FEO #14",
//     organizerName: "Bekasi Football Hub",
//     organizerLogo: null,
//     isOrganizerVerified: true,
//     eventType: "FEO_MATCH",
//     status: "LIVE",
//     city: "Bekasi",
//     venueName: "Grand Mini Soccer",
//     pitchName: "Pitch A (Sintetis FIFA)",
//     eventDate: new Date().toISOString(),
//     pricePerTeam: 350000,
//     pricePerSlot: 0,
//     filledSlots: 4,
//     maxSlots: 4,
//     includeReferee: true,
//     includePhotographer: true,
//     includeWater: true,
//     includeLiveStats: true,
//     liveMatchInfo: "MATCH 3 • BINGUNG FC 2 - 1 JULU FC (18')",
//   },
//   {
//     id: "evt-live-2",
//     slug: "jaksel-open-play-8v8-live",
//     title: "Super Saturday Open Play 8v8",
//     organizerName: "Pancoran Baller Club",
//     organizerLogo: null,
//     isOrganizerVerified: true,
//     eventType: "OPEN_MATCH",
//     status: "LIVE",
//     city: "Jakarta Selatan",
//     venueName: "Pancoran Soccer Field",
//     pitchName: "Lapangan 1",
//     eventDate: new Date().toISOString(),
//     pricePerTeam: 0,
//     pricePerSlot: 55000,
//     filledSlots: 24,
//     maxSlots: 24,
//     includeReferee: true,
//     includePhotographer: true,
//     includeWater: true,
//     includeLiveStats: true,
//     liveMatchInfo: "SESI 2 SEDANG BERLANGSUNG • LIVE STATS AKTIF",
//   },
//   {
//     id: "evt-1",
//     slug: "trofeo-feo-night-match-4-tim",
//     title: "Trofeo FEO Night Match 4 Tim",
//     organizerName: "Bekasi Football Hub",
//     organizerLogo: null,
//     isOrganizerVerified: true,
//     eventType: "FEO_MATCH",
//     status: "UPCOMING",
//     city: "Bekasi",
//     venueName: "Grand Mini Soccer",
//     pitchName: "Pitch B (Sintetis)",
//     eventDate: new Date(Date.now() + 86400000).toISOString(),
//     pricePerTeam: 350000,
//     pricePerSlot: 35000,
//     filledSlots: 3,
//     maxSlots: 4,
//     includeReferee: true,
//     includePhotographer: true,
//     includeWater: true,
//     includeLiveStats: true,
//   },
//   {
//     id: "evt-2",
//     slug: "fun-open-play-7v7-tuesday-night",
//     title: "Fun Open Play 7v7 Tuesday Night",
//     organizerName: "Julu Coffee & Snacks FC",
//     organizerLogo: null,
//     isOrganizerVerified: true,
//     eventType: "OPEN_MATCH",
//     status: "UPCOMING",
//     city: "Bekasi",
//     venueName: "Kirana Sports Center",
//     pitchName: "Lapangan 2",
//     eventDate: new Date(Date.now() + 172800000).toISOString(),
//     pricePerTeam: 0,
//     pricePerSlot: 40000,
//     filledSlots: 22,
//     maxSlots: 28,
//     includeReferee: true,
//     includePhotographer: true,
//     includeWater: true,
//     includeLiveStats: true,
//   },
//   {
//     id: "evt-3",
//     slug: "kasta-mini-league-series-3",
//     title: "Kasta Mini League Series #03",
//     organizerName: "Kastabola Official EO",
//     organizerLogo: null,
//     isOrganizerVerified: true,
//     eventType: "MINI_LEAGUE",
//     status: "UPCOMING",
//     city: "Jakarta Timur",
//     venueName: "Halim Mini Soccer Arena",
//     pitchName: "Main Stadium Pitch",
//     eventDate: new Date(Date.now() + 259200000).toISOString(),
//     pricePerTeam: 850000,
//     pricePerSlot: 0,
//     filledSlots: 6,
//     maxSlots: 8,
//     includeReferee: true,
//     includePhotographer: true,
//     includeWater: true,
//     includeLiveStats: true,
//   },
//   {
//     id: "evt-done-1",
//     slug: "bekasi-weekend-cup-recap",
//     title: "Bekasi Weekend Cup #11",
//     organizerName: "Bekasi Football Hub",
//     organizerLogo: null,
//     isOrganizerVerified: true,
//     eventType: "FEO_MATCH",
//     status: "COMPLETED",
//     city: "Bekasi",
//     venueName: "Grand Mini Soccer",
//     pitchName: "Pitch A",
//     eventDate: new Date(Date.now() - 86400000 * 2).toISOString(),
//     pricePerTeam: 350000,
//     pricePerSlot: 0,
//     filledSlots: 4,
//     maxSlots: 4,
//     includeReferee: true,
//     includePhotographer: true,
//     includeWater: true,
//     includeLiveStats: true,
//     liveMatchInfo: "JUARA: BINGUNG FC • MVP: ULIS VAN HOUTEN",
//   },
// ];

// export const publicEventsApi = {
//   getPublicEvents: async (
//     filters: PublicEventsFilter
//   ): Promise<PublicEvent[]> => {
//     try {
//       const { data } = await axiosClient.get<PublicEvent[]>("/events/public", {
//         params: {
//           location: filters.location || undefined,
//           date: filters.date || undefined,
//           type: filters.eventType !== "ALL" ? filters.eventType : undefined,
//           status: filters.status !== "ALL" ? filters.status : undefined,
//         },
//       });
//       return data;
//     } catch {
//       // Fallback client-side filter dengan MOCK_PUBLIC_EVENTS
//       let results = [...MOCK_PUBLIC_EVENTS];

//       if (filters.location.trim()) {
//         const q = filters.location.toLowerCase();
//         results = results.filter(
//           (evt) =>
//             evt.city.toLowerCase().includes(q) ||
//             evt.venueName.toLowerCase().includes(q) ||
//             evt.title.toLowerCase().includes(q) ||
//             evt.organizerName.toLowerCase().includes(q)
//         );
//       }

//       if (filters.date) {
//         results = results.filter((evt) => {
//           const evtDateStr = new Date(evt.eventDate)
//             .toISOString()
//             .split("T")[0];
//           return evtDateStr === filters.date;
//         });
//       }

//       if (filters.eventType !== "ALL") {
//         results = results.filter((evt) => evt.eventType === filters.eventType);
//       }

//       if (filters.status !== "ALL") {
//         results = results.filter((evt) => evt.status === filters.status);
//       }

//       // Prioritaskan urutan: LIVE -> UPCOMING -> COMPLETED
//       const statusPriority: Record<PublicEvent["status"], number> = {
//         LIVE: 0,
//         UPCOMING: 1,
//         COMPLETED: 2,
//       };

//       results.sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);

//       return results;
//     }
//   },
// };