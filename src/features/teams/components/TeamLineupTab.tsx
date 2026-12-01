"use client";

import React from "react";
import { TacticalBoardKastabola } from "@/features/tactics/components/TacticalBoardKastabola";
import { FORMATIONS_PRESETS } from "@/features/tactics/types2";
import { DisplayPlayer } from "../types/team-detail.types";

interface TeamLineupTabProps {
  teamName: string;
  teamLogoUrl: string;
  players: DisplayPlayer[];
  isOwner: boolean;
  onGoToRoster?: () => void;
}

export function TeamLineupTab({
  teamName,
  teamLogoUrl,
  players,
  isOwner,
  onGoToRoster,
}: TeamLineupTabProps) {
  return (
    <div className="animate-fade-in">
      <TacticalBoardKastabola
        teamName={teamName}
        teamLogoUrl={teamLogoUrl}
        // initialPreset={FORMATIONS_PRESETS[0]}
        players={players}
        minPlayers={8}
        isEditable={isOwner}
        onManageRosterClick={onGoToRoster}
      />
    </div>
  );
}