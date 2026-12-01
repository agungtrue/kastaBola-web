import { PaginatedDirectoryResponse } from "@/types/pagination.types";

export type TeamFilterStatus = "ALL" | "OPEN_SPARRING" | "OPEN_RECRUITMENT";

export type TeamSortOption = "WIN_RATE" | "MATCHES" | "SQUAD" | "NAME_ASC";

export interface PublicTeam {
  id: string;
  slug: string;
  name: string;
  code: string;
  logoUrl?: string | null;
  city: string;
  homebase?: string;
  captainName: string;
  totalSquad: number;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number; // 0 - 100
  goalsScored: number;
  isVerified: boolean;
  openSparring: boolean;
  openRecruitment: boolean;
  foundedYear?: number;
}

export interface PublicTeamsFilter {
  search: string;
  region: string;
  status: TeamFilterStatus;
  sortBy: TeamSortOption;
}

export interface PublicTeamsSummary {
  totalTeams: number;
  totalPlayers: number;
  avgWinRate: number;
}

export type PublicTeamsPageResponse = PaginatedDirectoryResponse<
  PublicTeam,
  PublicTeamsSummary
>;

export const TEAM_REGIONS = [
  "Semua Region",
  "Bekasi",
  "Jakarta Timur",
  "Jakarta Selatan",
  "Jakarta Barat",
  "Jakarta Utara",
  "Depok",
  "Tangerang",
  "Bogor",
  "Bandung",
] as const;