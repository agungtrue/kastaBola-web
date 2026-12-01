"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useEventDetail } from "@/features/events/hooks/useEventDetail";
import MatchFieldController from "@/features/events/components/MatchFieldController";
import DetailPageSkeleton from "@/components/ui/DetailPageSkeleton";

export default function ManageMatchEnginePage() {
  const params = useParams<{ slug: string; matchId: string }>();
  const { data: event, isLoading } = useEventDetail(params.slug);

  if (isLoading || !event?.id) {
    return <DetailPageSkeleton />;
  }

  return (
    <MatchFieldController
      eventId={event.id}
      eventSlug={params.slug}
      matchId={params.matchId}
    />
  );
}