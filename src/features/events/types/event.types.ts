import { PaginatedDirectoryResponse } from "@/types/pagination.types";

export type EventTypeFilter = "ALL" | "OPEN_MATCH" | "FEO_MATCH" | "MINI_LEAGUE" | "SPARING";

export type EventStatusFilter = "ALL" | "LIVE" | "UPCOMING" | "COMPLETED";

export interface createdByEvent {
  avatarUrl: string;
  nickname: string
}

export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  organizerSlug?: string | null;
  organizerName: string;
  organizerLogo?: string | null;
  isOrganizerVerified: boolean;
  eventType: Exclude<EventTypeFilter, "ALL">;
  status: Exclude<EventStatusFilter, "ALL">;
  city: string;
  venueName: string;
  pitchName: string;
  eventDate: string; // ISO String
  pricePerTeam: number;
  pricePerSlot: number;
  filledSlots: number;
  maxSlots: number;
  includeReferee: boolean;
  includePhotographer: boolean;
  includeWater: boolean;
  includeLiveStats: boolean;
  includeBibs?: boolean;
  includeFirstAid?: boolean;
  includeLaundry?: boolean;
  additionalFacilities?: string[] | null;
  liveMatchInfo?: string;
  createdBy?: createdByEvent;
}

export interface PublicEventsFilter {
  location: string;
  date: string;
  eventType: EventTypeFilter;
  status: EventStatusFilter;
}

export interface PublicEventsSummary {
  total: number;
  liveCount: number;
  openCount: number;
}

export type PublicEventsPageResponse = PaginatedDirectoryResponse<
  PublicEvent,
  PublicEventsSummary
>;