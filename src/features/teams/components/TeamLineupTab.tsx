"use client";

import React from "react";
import { TacticalBoardKastabola } from "@/features/tactics/components/TacticalBoardKastabola";
import { DisplayPlayer } from "../types/team-detail.types";
import { AuthUser } from "@/features/auth/stores/useAuthStore";

interface TeamLineupTabProps {
  teamName: string;
  teamLogoUrl: string;
  players: DisplayPlayer[];
  isOwner: boolean;
  user: AuthUser | null,
  onGoToRoster?: () => void;
}

export function TeamLineupTab({
  teamName,
  teamLogoUrl,
  players,
  user,
  isOwner,
  onGoToRoster,
}: TeamLineupTabProps) {
  const currentPlayerId = user?.player?.id;

  const isSquadMember = Boolean(
    currentPlayerId &&
      players.some(
        (p) => p.id === currentPlayerId && (p.isActive ?? true),
      ),
  );

  return (
    <div className="animate-fade-in">
      <TacticalBoardKastabola
        teamName={teamName}
        teamLogoUrl={teamLogoUrl}
        players={players}
        minPlayers={8}
        isEditable={isOwner || isSquadMember}
        onManageRosterClick={onGoToRoster}
      />
    </div>
  );
}