import { axiosClient } from "@/lib/axiosClient";

import {
  EventScheduleResponse,
  ScheduledMatchItem,
  ScheduleStatusType,
} from "./manageEventApi";

interface ApiResponse<T> {
  data: T;
  message?: string;
}

export type PublicMatchStage = "GROUP" | "KNOCKOUT";
export type PublicMatchDisplayStatus = "SCHEDULED" | "LIVE" | "FT" | "CANCELLED";

export interface PublicScheduleMatchView {
  id: string;
  matchNumber: number;
  roundNumber: number;
  stage: PublicMatchStage;
  round: string;
  groupName?: string | null;
  time: string;
  pitch: string;
  home: string | null;
  away: string | null;
  placeholderHome?: string | null;
  placeholderAway?: string | null;
  homeLogoUrl?: string | null;
  homeTeamId?: string | null;
  homeTeam?: string | null;
  homeTeamSlug?: string | null;
  awayLogoUrl?: string | null;
  homeScore: number | null;
  awayScore: number | null;
  status: PublicMatchDisplayStatus;
}

export interface PublicEventScheduleResult {
  scheduleStatus: ScheduleStatusType;
  isPublished: boolean;
  matches: PublicScheduleMatchView[];
}

const KNOCKOUT_KEYWORDS = [
  "SEMIFINAL",
  "FINAL",
  "PEREMPAT FINAL",
  "PEREBUTAN JUARA",
  "BABAK ",
  "KNOCKOUT",
];

function detectMatchStage(roundLabel: string): PublicMatchStage {
  const upper = (roundLabel || "").toUpperCase();
  const isKnockout = KNOCKOUT_KEYWORDS.some((kw) => upper.includes(kw));
  return isKnockout ? "KNOCKOUT" : "GROUP";
}

function mapDisplayStatus(status: ScheduledMatchItem["status"]): PublicMatchDisplayStatus {
  if (status === "LIVE") return "LIVE";
  if (status === "FINISHED") return "FT";
  if (status === "CANCELLED") return "CANCELLED";
  return "SCHEDULED";
}

export function mapScheduledMatchToPublicView(
  m: ScheduledMatchItem,
): PublicScheduleMatchView {
  const isHomeResolved = Boolean(m.homeTeamId);
  const isAwayResolved = Boolean(m.awayTeamId);
  const displayStatus = mapDisplayStatus(m.status);
  const showScore = displayStatus === "LIVE" || displayStatus === "FT";

  return {
    id: m.id,
    matchNumber: m.matchNumber,
    roundNumber: m.roundNumber,
    stage: detectMatchStage(m.round),
    round: m.round,
    groupName: null,
    time: `${m.time} WIB`,
    pitch: m.pitch,
    home: isHomeResolved ? m.homeTeam : null,
    away: isAwayResolved ? m.awayTeam : null,
    placeholderHome: isHomeResolved ? null : m.homeTeam || "TBD",
    placeholderAway: isAwayResolved ? null : m.awayTeam || "TBD",
    homeLogoUrl: m.homeLogoUrl ?? null,
    awayLogoUrl: m.awayLogoUrl ?? null,
    homeScore: showScore ? (m.homeScore ?? 0) : null,
    awayScore: showScore ? (m.awayScore ?? 0) : null,
    status: displayStatus,
  };
}

export const publicEventScheduleApi = {
  getPublicSchedule: async (
    eventId: string,
  ): Promise<PublicEventScheduleResult> => {
    const { data } = await axiosClient.get<ApiResponse<EventScheduleResponse>>(
      `/events/${eventId}/schedule`,
    );

    const payload = data?.data;
    const rawMatches: ScheduledMatchItem[] = Array.isArray(payload)
      ? payload
      : (payload?.matches ?? []);

    const scheduleStatus: ScheduleStatusType = Array.isArray(payload)
      ? rawMatches.some((m) => m.status !== "DRAFT")
        ? "PUBLISHED"
        : "DRAFT"
      : (payload?.scheduleStatus ?? "NONE");

    const isPublished = scheduleStatus === "PUBLISHED";

    // Jangan tampilkan match berstatus DRAFT di halaman publik
    const publicMatches = isPublished
      ? rawMatches
          .filter((m) => m.status !== "DRAFT")
          .map(mapScheduledMatchToPublicView)
      : [];

    return {
      scheduleStatus,
      isPublished,
      matches: publicMatches,
    };
  },
};