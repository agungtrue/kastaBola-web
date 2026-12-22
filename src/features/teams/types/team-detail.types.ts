export type PlayerPosition = "GK" | "DF" | "MF" | "FW";

export type TeamDetailTabId = "lineup" | "roster" | "matches" | "stats" | "settings" | "upcoming";

export type MatchOutcomeFilter = "ALL" | "WIN" | "DRAW" | "LOSS";

export type MatchFormResult = "W" | "D" | "L";

export interface TeamMatchTimelineItem {
  id: string;
  minute: number;
  teamSide?: "HOME" | "AWAY" | string;
  isMyTeam?: boolean;
  type: "GOAL" | "OWN_GOAL" | "PENALTY_GOAL" | "YELLOW_CARD" | "RED_CARD" | string;
  cardType?: string | null;
  scorerName?: string | null;
  assistName?: string | null;
  targetName?: string | null;
}

export interface TeamMatchHistoryItem {
  id: string;
  mode: string;
  status: "DRAFT" | "SCHEDULED" | "LIVE" | "FINISHED" | "CANCELLED" | string;
  roundLabel: string;
  kickoffTime: string;
  venueName?: string | null;
  pitchName: string;
  playedAt: string;
  isVerifiedStats: boolean;
  isHome: boolean;
  outcome: "WIN" | "DRAW" | "LOSS" | "UPCOMING" | "LIVE";
  myScore: number;
  opponentScore: number;
  myPenaltyScore?: number | null;
  opponentPenaltyScore?: number | null;
  opponent: {
    id: string | null;
    name: string;
    shortCode: string;
    logoUrl?: string | null;
    publicSlug?: string | null;
    teamType?: string | null;
  };
  event?: {
    id: string;
    title: string;
    slug?: string | null;
  } | null;
  teamEvents: TeamMatchTimelineItem[];
}

export interface TeamMatchHistoryResponse {
  items: TeamMatchHistoryItem[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
  };
}

export interface DisplayPlayer {
  id: string;
  teamPlayerId?: string;
  number: number;
  fullName: string;
  nickname: string;
  slug?: string;
  username?: string;
  position: PlayerPosition;
  dominantFoot?: string;
  role?: "CAPTAIN" | "PLAYER";
  isCaptain: boolean;
  goalsCount: number
  assistsCount: number;
  cleanSheetsCount: number;
  goalsConcededCount: number;
  matchesPlayed: number;
  isActive: boolean;
  avatarUrl?: string | null;
  rating?: number;
  isVerified?: boolean;
}

export interface TeamDetailInfo {
  id: string;
  name: string;
  slug: string;
  shortCode?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  homeground?: string | null;
  eloRating: number;
  publicSlug: string;
  establishedYear?: string | null;
  captainName?: string | null;
  captainPhone?: string | null;
  isVerified?: boolean;
  openSparring?: boolean;
  openRecruitment?: boolean;
  createdById?: string | null;
  ownerId?: string | null;
  teamType?: "OFFICIAL" | "CUSTOM_TEMP";
}

export interface TeamStatsSummary {
  totalMatches: number;
  winRate: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  cleanSheets: number;
}

export interface TeamDetailResponse {
  team: TeamDetailInfo;
  statsSummary: TeamStatsSummary;
  recentForm?: MatchFormResult[];
  topPerformers?: DisplayPlayer[];
  players: DisplayPlayer[];
}

export function calculatePlayerKprRating(p: DisplayPlayer): number {
  if (typeof p.rating === "number" && p.rating > 0) {
    return Number(p.rating.toFixed(1));
  }

  if (p.matchesPlayed === 0) return 6.0;

  let totalPoints = 0;
  if (p.position === "GK") {
    totalPoints =
      p.cleanSheetsCount * 2.0 -
      p.goalsConcededCount * 0.5 +
      p.assistsCount * 1.0;
  } else if (p.position === "DF") {
    totalPoints =
      p.cleanSheetsCount * 1.2 -
      p.goalsConcededCount * 0.3 +
      p.goalsCount * 1.5 +
      p.assistsCount * 1.0;
  } else {
    totalPoints = p.goalsCount * 1.5 + p.assistsCount * 1.0;
  }

  const avgContrib = totalPoints / p.matchesPlayed;
  const calculated = 6.0 + avgContrib * 1.2;
  return Number(Math.max(1.0, Math.min(10.0, calculated)).toFixed(1));
}