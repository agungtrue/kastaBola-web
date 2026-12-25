import type { Metadata } from "next";
import TeamPublicClient from "./TeamPublicClient";
import { Suspense } from "react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3007";

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://kastabola.id";

async function fetchPublicTeamBySlug(slug: string) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/teams/${encodeURIComponent(slug)}`,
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
  const payload = await fetchPublicTeamBySlug(slug);
  const team = payload?.team;
  const stats = payload?.statsSummary;

  if (!team) {
    return {
      title: "Profil Tim",
      description:
        "Lihat skuad, formasi, dan riwayat pertandingan tim sepak bola di KastaBola.id.",
    };
  }

  const shortBadge = team.shortCode ? ` (${team.shortCode})` : "";
  const title = `${team.name}${shortBadge} — Profil & Skuad Resmi`;

  const recordLabel =
    stats && typeof stats.totalMatches === "number"
      ? ` Rekor ${stats.wins ?? 0}M-${stats.draws ?? 0}S-${stats.losses ?? 0}K (${stats.totalMatches} Laga)`
      : "";

  const eloLabel =
    typeof team.eloRating === "number" ? ` RATING ${team.eloRating}` : "";

  const homegroundLabel = team.homeground ? ` ${team.homeground}` : "";

  const description = [
    homegroundLabel,
    recordLabel,
    eloLabel,
    "Cek jadwal, formasi & statistik lengkap di KastaBola.id.",
  ]
    .filter(Boolean)
    .join(" | ");

  const ogImageUrl =
    team.bannerUrl || team.logoUrl || `${APP_BASE_URL}/og-default.jpg`;

  const isBannerImage = Boolean(team.bannerUrl);
  const canonicalUrl = `${APP_BASE_URL}/t/${encodeURIComponent(team.publicSlug || slug)}`;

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
          alt: `${team.name} — KastaBola.id`,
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

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="bg-background min-h-screen flex items-center justify-center font-mono text-xs uppercase text-brand-volt">
          MEMUAT PROFIL TIM...
        </div>
      }
    >
      <TeamPublicClient />
    </Suspense>
  );
}