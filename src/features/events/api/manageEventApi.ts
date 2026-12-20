import { axiosClient } from "@/lib/axiosClient";

export type TeamType = "OFFICIAL" | "CUSTOM_TEMP";

export interface ApiResponse<T> {
  success?: boolean;
  statusCode?: number;
  message?: string;
  data: T;
}

export interface ManageEventDetail {
  id: string;
  slug: string;
  title: string;
  eventType: "OPEN_MATCH" | "FEO_MATCH" | "MINI_LEAGUE" | "TROFEO" | "SPARING";
  status:
    | "DRAFT"
    | "PUBLISHED"
    | "ONGOING"
    | "ON_GOING"
    | "COMPLETED"
    | "CANCELLED";
  venueName: string;
  pitchName?: string | null;
  bannerUrl?: string | null;
  eventDate: string;
  gameFormat: string;
  pricePerTeam: number;
  pricePerSlot?: number;
  maxSlots: number;
  filledSlots: number;
  isRegistrationLocked: boolean;
  registrations: [];
  scheduleStatus: "NOT_GENERATED" | "DRAFT" | "PUBLISHED";
  pitchCost?: number;
  refereeName?: string | null;
  refereeFee?: number;
  photographerName?: string | null;
  photographerFee?: number;
  fieldOfficerName?: string | null;
  otherCosts?: number;
  durationMinutes?: number;
  pitchCount?: number;
  defaultMatchDuration?: number;
  defaultBreakMinutes?: number;
}

export interface EventRegistrationItem {
  id: string;
  bookingCode: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED";
  teamId?: string | null;
  teamName: string;
  logoUrl?: string | null;
  captainName: string;
  contactPhone: string;
  registeredAt: string;
  confirmedAt?: string | null;
  paidAmount: number;
  isCustom: boolean;
  notes?: string | null;
  paymentProofUrl?: string | null;
}

export interface EoSearchTeamItem {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  teamType: TeamType;
  isCustom: boolean;
  captainName: string;
  captainPhone?: string | null;
  isAlreadyRegistered: boolean;
  registrationStatus?:
    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "CANCELLED"
    | null;
}

export interface RegisteredTeamSearch {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  captainName: string;
  captainPhone?: string | null;
}

export interface GeneratedMatchDraft {
  id: string;
  stage: "GROUP_STAGE" | "KNOCKOUT";
  groupName?: string | null;
  round: string;
  time: string;
  homeTeam: string;
  awayTeam: string;
  pitch: string;
  matchNumber?: string;
}

export interface ManualAddParticipantPayload {
  teamId?: string | null;
  customTeamName?: string;
  captainName?: string;
  contactPhone?: string;
  paidAmount?: number;
  notes?: string;
}

export interface SaveSchedulePayload {
  config: {
    startTime: string;
    matchDuration: number;
    restDuration: number;
    formatType: string;
  };
  matches: GeneratedMatchDraft[];
}

export interface PlayerSearchItem {
  id: string;
  fullName: string;
  nickname?: string | null;
  avatarUrl?: string | null;
  position?: string | null;
  mmr?: number;
}

export interface TeamRosterMember {
  id: string;
  playerId: string;
  fullName: string;
  nickname?: string | null;
  avatarUrl?: string | null;
  position?: string | null;
  jerseyNumber?: string | null;
  mmr?: number;
}

export interface AddCustomTeamRosterPayload {
  playerId: string;
  jerseyNumber?: string;
  position?: string;
}

export interface ScheduledMatchItem {
  id: string;
  matchNumber: number;
  roundNumber: number;
  round: string;
  time: string;
  pitch: string;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeTeam: string;
  awayTeam: string;
  homeLogoUrl?: string | null;
  awayLogoUrl?: string | null;
  homeScore: number;
  awayScore: number;
  status: MatchStatusType;
}

export interface ScheduleTimeSummary {
  rentalDurationMinutes: number;
  pitchCount: number;
  totalMatches: number;
  totalTimeSlots: number;
  startTime: string;
  estimatedEndTime: string;
  matchDurationMinutes: number;
  breakMinutes: number;
  totalUsedMinutes: number;
  remainingMinutes: number;
  isOvertime: boolean;
  recommendedMatchDuration: number;
}

export interface EventScheduleResponse {
  scheduleStatus: ScheduleStatusType;
  matches: ScheduledMatchItem[];
  timeSummary: ScheduleTimeSummary;
}

export interface GenerateSchedulePayload {
  format?: DrawFormat;
  rentalDurationMinutes?: number;
  startTime?: string;
  matchDurationMinutes?: number;
  breakMinutes?: number;
  pitchCount?: number;
  matchesPerTeam?: number;
  includeThirdPlace?: boolean;
  autoFitDuration?: boolean;
  shuffle?: boolean;
  groupCount?: number;
  rounds?: number;
}

export interface PublishScheduleResponse {
  scheduleStatus: ScheduleStatusType;
  matches: ScheduledMatchItem[];
}

export type ScheduleStatusType =
  | "NONE"
  | "NOT_GENERATED"
  | "DRAFT"
  | "PUBLISHED";

export type DrawFormat =
  | "ROUND_ROBIN"
  | "DOUBLE_ROUND_ROBIN"
  | "KNOCKOUT"
  | "LEAGUE_KNOCKOUT";

export type MatchStatusType =
  | "DRAFT"
  | "SCHEDULED"
  | "LIVE"
  | "FINISHED"
  | "CANCELLED";

export const manageEventApi = {
  getManageEventDetail: async (
    slugOrId: string,
  ): Promise<ManageEventDetail> => {
    const { data } = await axiosClient.get<ApiResponse<ManageEventDetail>>(
      `/events/${slugOrId}/manage`,
    );
    return data.data;
  },

  getEventRegistrations: async (
    eventId: string,
  ): Promise<EventRegistrationItem[]> => {
    const { data } = await axiosClient.get<
      ApiResponse<EventRegistrationItem[]>
    >(`/events/${eventId}/registrations`);
    return data?.data ?? [];
  },

  approveRegistration: async (
    eventId: string,
    registrationId: string,
  ): Promise<EventRegistrationItem> => {
    const { data } = await axiosClient.patch<
      ApiResponse<EventRegistrationItem>
    >(`/events/${eventId}/registrations/${registrationId}/approve`);
    return data.data;
  },

  rejectRegistration: async (
    eventId: string,
    registrationId: string,
  ): Promise<EventRegistrationItem> => {
    const { data } = await axiosClient.patch<
      ApiResponse<EventRegistrationItem>
    >(`/events/${eventId}/registrations/${registrationId}/reject`);
    return data.data;
  },

  addManualParticipant: async (
    eventId: string,
    payload: ManualAddParticipantPayload,
  ): Promise<EventRegistrationItem> => {
    const { data } = await axiosClient.post<ApiResponse<EventRegistrationItem>>(
      `/events/${eventId}/registrations/manual`,
      payload,
    );
    return data.data;
  },

  removeConfirmedParticipant: async (
    eventId: string,
    registrationId: string,
  ): Promise<void> => {
    await axiosClient.delete(
      `/events/${eventId}/registrations/${registrationId}`,
    );
  },

  toggleRegistrationLock: async (
    eventId: string,
    isRegistrationLocked: boolean,
  ): Promise<ManageEventDetail> => {
    const { data } = await axiosClient.patch<ApiResponse<ManageEventDetail>>(
      `/events/${eventId}/lock`,
      { isRegistrationLocked },
    );
    return data.data;
  },

  cancelEvent: async (
    eventId: string,
    reason?: string,
  ): Promise<ManageEventDetail> => {
    const { data } = await axiosClient.patch<ApiResponse<ManageEventDetail>>(
      `/events/${eventId}/cancel`,
      { reason },
    );
    return data.data;
  },

  searchTeams: async (query: string): Promise<RegisteredTeamSearch[]> => {
    const { data } = await axiosClient.get<ApiResponse<RegisteredTeamSearch[]>>(
      "/teams",
      { params: { search: query, limit: 10 } },
    );
    return data?.data ?? [];
  },

  saveScheduleDraft: async (
    eventId: string,
    payload: SaveSchedulePayload,
  ): Promise<ScheduledMatchItem[]> => {
    const { data } = await axiosClient.post<ApiResponse<ScheduledMatchItem[]>>(
      `/events/${eventId}/schedule/draft`,
      payload,
    );
    return data?.data ?? [];
  },

  publishSchedule: async (eventId: string): Promise<EventScheduleResponse> => {
    const { data } = await axiosClient.patch<
      ApiResponse<EventScheduleResponse>
    >(`/events/${eventId}/schedule/publish`);
    return data?.data || [];
  },

  searchTeamsForEo: async (
    query: string,
    eventId?: string,
    limit = 10,
  ): Promise<EoSearchTeamItem[]> => {
    const { data } = await axiosClient.get<ApiResponse<EoSearchTeamItem[]>>(
      "/teams/search-for-eo",
      {
        params: {
          q: query,
          ...(eventId ? { eventId } : {}),
          limit,
        },
      },
    );
    return data?.data ?? [];
  },
  searchPlayersForRoster: async (
    query: string,
  ): Promise<PlayerSearchItem[]> => {
    const { data } = await axiosClient.get<ApiResponse<PlayerSearchItem[]>>(
      "/teams/players/search",
      { params: { q: query } },
    );
    return data?.data ?? [];
  },
  getTeamRoster: async (teamId: string): Promise<TeamRosterMember[]> => {
    const { data } = await axiosClient.get<ApiResponse<TeamRosterMember[]>>(
      `/teams/${teamId}/roster`,
    );
    return data?.data ?? [];
  },
  addPlayerToCustomTeam: async (
    teamId: string,
    payload: AddCustomTeamRosterPayload,
  ): Promise<TeamRosterMember[]> => {
    const { data } = await axiosClient.post<ApiResponse<TeamRosterMember[]>>(
      `/teams/${teamId}/roster`,
      payload,
    );
    return data?.data ?? [];
  },
  removePlayerFromCustomTeam: async (
    teamId: string,
    playerId: string,
  ): Promise<TeamRosterMember[]> => {
    const { data } = await axiosClient.delete<ApiResponse<TeamRosterMember[]>>(
      `/teams/${teamId}/roster/${playerId}`,
    );
    return data?.data ?? [];
  },
  getEventSchedule: async (eventId: string): Promise<EventScheduleResponse> => {
    const { data } = await axiosClient.get<ApiResponse<EventScheduleResponse>>(
      `/events/${eventId}/schedule`,
    );
    const payload = data?.data;

    // Fallback aman jika response masih berbentuk array lama
    if (Array.isArray(payload)) {
      return {
        scheduleStatus: payload.length > 0 ? "DRAFT" : "NONE",
        matches: payload,
        timeSummary: {
          rentalDurationMinutes: 120,
          pitchCount: 1,
          totalMatches: payload.length,
          totalTimeSlots: payload.length,
          startTime: payload[0]?.time ?? "19:00",
          estimatedEndTime: payload[payload.length - 1]?.time ?? "19:00",
          matchDurationMinutes: 20,
          breakMinutes: 5,
          totalUsedMinutes: 0,
          remainingMinutes: 120,
          isOvertime: false,
          recommendedMatchDuration: 20,
        },
      };
    }

    return payload;
  },
  generateScheduleDraft: async (
    eventId: string,
    payload: GenerateSchedulePayload,
  ): Promise<EventScheduleResponse[]> => {
    const { data } = await axiosClient.post<
      ApiResponse<EventScheduleResponse[]>
    >(`/events/${eventId}/schedule/generate`, payload);
    return data?.data ?? [];
  },
  getScheduleDraft: async (eventId: string): Promise<EventScheduleResponse> => {
    return manageEventApi.getEventSchedule(eventId);
  },
};
