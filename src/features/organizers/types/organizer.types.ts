import { PaginatedDirectoryResponse } from "@/types/pagination.types";

export type OrganizerFilterCategory =
  | "ALL"
  | "HAS_ACTIVE_EVENT"
  | "VERIFIED"
  | "FEO_SPECIALIST"
  | "OPEN_PLAY";

export type OrganizerSortOption =
  | "MOST_EVENTS"
  | "ACTIVE_FIRST"
  | "MOST_PARTICIPANTS"
  | "NAME_ASC";

export interface PublicOrganizer {
  id: string;
  slug: string;
  name: string;
  code: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  tagline: string;
  city: string;
  primaryVenue: string;
  isVerified: boolean;
  totalEvents: number;
  activeEventsCount: number;
  totalParticipants: number; // Total tim / pemain yang pernah ikut event EO ini
  rating: number; // 0.0 - 5.0
  specialties: ("OPEN_MATCH" | "FEO_MATCH" | "MINI_LEAGUE")[];
  nextEventTitle?: string | null;
  nextEventDate?: string | null;
}

export interface PublicOrganizersFilter {
  search: string;
  region: string;
  category: OrganizerFilterCategory;
  sortBy: OrganizerSortOption;
}

export const ORGANIZER_REGIONS = [
  "Semua Region",
  "Bekasi",
  "Jakarta Selatan",
  "Jakarta Timur",
  "Jakarta Barat",
  "Jakarta Utara",
  "Depok",
  "Tangerang",
  "Bogor",
  "Bandung",
] as const;

export interface PublicOrganizersSummary {
  totalEo: number;
  activeEvents: number;
  totalHosted: number;
}

export type PublicOrganizersPageResponse = PaginatedDirectoryResponse<
  PublicOrganizer,
  PublicOrganizersSummary
>;