import type { Metadata } from "next";
import PlayerPublicClient from "./PlayerPublicClient";

interface PageProps {
  params: Promise<{ username: string }>;
}

const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3007";

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://kastabola.id";

async function fetchPublicPlayerByUsername(username: string) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/players/${encodeURIComponent(username)}`,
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
  const { username } = await params;
  const player = await fetchPublicPlayerByUsername(username);

  if (!player) {
    return {
      title: "Profil Pemain",
      description:
        "Lihat statistik pertandingan, gol, assist, dan rekam jejak pemain sepak bola di KastaBola.id.",
    };
  }

  const handleLabel = player.nickname ? ` (@${player.nickname})` : "";
  const positionLabel = player.position ? ` — ${player.position}` : "";
  const title = `${player.fullName}${handleLabel}${positionLabel}`;

  const clubLabel = player.team?.name ? ` ${player.team.name}` : "";
  const cityLabel = player.city ? ` ${player.city}` : "";
  const statsLabel =
    player.stats && typeof player.stats.totalMatches === "number"
      ? ` ${player.stats.totalMatches} Laga • ${player.stats.goals ?? 0} Gol • ${player.stats.assists ?? 0} Assist`
      : "";

  const description = [
    clubLabel,
    cityLabel,
    statsLabel,
    player.bio || "Lihat statistik lengkap & riwayat laga di KastaBola.id.",
  ]
    .filter(Boolean)
    .join(" | ");

  const ogImageUrl =
    player.bannerUrl || player.avatarUrl || `${APP_BASE_URL}/og-default.jpg`;

  const isBannerImage = Boolean(player.bannerUrl);
  const canonicalSlug = player.nickname || username;
  const canonicalUrl = `${APP_BASE_URL}/p/${encodeURIComponent(canonicalSlug)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "profile",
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
          alt: `${player.fullName} — KastaBola.id`,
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

export default function PublicPlayerPage() {
  return <PlayerPublicClient />;
}