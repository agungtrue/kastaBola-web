import type { Metadata } from "next";
import EventPublicClient from "./EventPublicClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3007";

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://kastabola.id";

async function fetchPublicEventBySlug(slug: string) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/events/public/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 60 },
      },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await fetchPublicEventBySlug(slug);

  if (!event) {
    return {
      title: "Detail Pertandingan",
      description:
        "Lihat jadwal, klasemen, dan statistik pertandingan sepak bola di KastaBola.id.",
    };
  }

  const hostTeam =
    event.confirmedParticipants?.find((p: any) => p.team)?.team ??
    event.registeredTeams?.[0] ??
    null;

  const hostName = event.organizer?.name || hostTeam?.name || "KastaBola";
  const formatBadge = event.gameFormat ? ` (${event.gameFormat})` : "";
  const title = `${event.title}${formatBadge}`;

  const formattedDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      })
    : "";

  const venueLabel = [event.venueName, event.pitchName]
    .filter(Boolean)
    .join(" • ");

  const slotInfo =
    typeof event.filledSlots === "number" && typeof event.maxSlots === "number"
      ? `Slot ${event.filledSlots}/${event.maxSlots}`
      : "";

  const description = [
    formattedDate && ` ${formattedDate}`,
    venueLabel && ` ${venueLabel}`,
    slotInfo && ` ${slotInfo}`,
    `Host: ${hostName}`,
  ]
    .filter(Boolean)
    .join(" | ");

  const ogImageUrl =
    event.bannerUrl ||
    event.organizer?.logoUrl ||
    hostTeam?.logoUrl ||
    `${APP_BASE_URL}/og-default.jpg`;

  const isBannerImage = Boolean(event.bannerUrl);
  const canonicalUrl = `${APP_BASE_URL}/e/${encodeURIComponent(event.slug || slug)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      siteName: "KastaBola.id",
      locale: "id_ID",
      url: canonicalUrl,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: isBannerImage ? 1500 : 512,
          height: isBannerImage ? 500 : 512,
          alt: `${event.title} — ${hostName}`,
        },
      ],
    },
    twitter: {
      card: isBannerImage ? "summary_large_image" : "summary",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function PublicEventPage() {
  return <EventPublicClient />;
}