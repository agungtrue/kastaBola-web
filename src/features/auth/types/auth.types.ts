import { PlayerProfileDetail } from "@/features/players/api/playersApi";

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
  CS = 'CS',
}

export enum CustomerRole {
  MANAGER = 'MANAGER',
  CAPTAIN = 'CAPTAIN',
  PLAYER = 'PLAYER',
  REFEREE = 'REFEREE',
  VENUE_OWNER = 'VENUE_OWNER',
}

export enum AccountType {
  STAFF = 'STAFF',
  CUSTOMER = 'CUSTOMER',
}

export type PlanType =
  | "PAY_PER_EVENT"
  | "PPE_MATCHDAY"
  | "MONTHLY"
  | "KASTA_PRO_MONTHLY"
  | (string & {});

export interface AuthEntitlement {
  hasActiveSubscription: boolean;
  planType: PlanType | null;
  expiresAt: string | null;
  remainingPremiumQuota: number;
  maxPremiumQuota: number; // 2 untuk PPE, 6 untuk Kasta Pro Monthly
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: CustomerRole | UserRole;
  accountType: AccountType;
  teamId?: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  nickname?: string | null;
  mmr?: number;
  needsPhone?: boolean;
  entitlement?: AuthEntitlement | null;
  players?: PlayerProfileDetail | null
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  entitlement?: AuthEntitlement | null;
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export enum DominantFoot {
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
  BOTH = 'BOTH',
}

export enum PlayerPosition {
  GK = 'GK',
  DF = 'DF',
  MF = 'MF',
  FW = 'FW',
}