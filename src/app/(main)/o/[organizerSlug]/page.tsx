import type { Metadata } from "next";
import OrganizerPublicClient from "./OrganizerPublicClient";

interface PageProps {
  params: Promise<{ organizerSlug: string }>;
}

const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3007";

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://kastabola.id";

async function fetchPublicOrganizerBySlug(organizerSlug: string) {
  try {
    const res = await fetch(
      `${API_BASE_URL}/organizers/slug/${encodeURIComponent(organizerSlug)}`,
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
  const { organizerSlug } = await params;
  const organizer = await fetchPublicOrganizerBySlug(organizerSlug);

  if (!organizer) {
    return {
      title: "Profil Event Organizer",
      description:
        "Lihat jadwal event, turnamen, dan sesi tanding sepak bola di KastaBola.id.",
    };
  }

  const title = `${organizer.name} — Official Organizer KastaBola`;

  const publicEvents = (organizer.events ?? []).filter(
    (e: any) => e.status !== "DRAFT" && e.status !== "CANCELLED",
  );
  const activeCount = publicEvents.filter(
    (e: any) => e.status !== "COMPLETED",
  ).length;

  const eventSummary =
    publicEvents.length > 0
      ? ` ${publicEvents.length} Pertandingan Terdaftar${activeCount > 0 ? ` (${activeCount} Aktif)` : ""}`
      : "Official Event Organizer KastaBola";

  const description = [
    eventSummary,
    organizer.description && organizer.description !== "test"
      ? organizer.description
      : "Cek jadwal tanding, info pendaftaran & riwayat event di KastaBola.id.",
  ]
    .filter(Boolean)
    .join(" | ");

  const ogImageUrl =
    organizer.bannerUrl ||
    organizer.logoUrl ||
    `${APP_BASE_URL}/og-default.jpg`;

  const isBannerImage = Boolean(organizer.bannerUrl);
  const canonicalUrl = `${APP_BASE_URL}/o/${encodeURIComponent(organizer.slug || organizerSlug)}`;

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
          alt: `${organizer.name} — Official Organizer KastaBola`,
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

export default function PublicOrganizerPage() {
  return <OrganizerPublicClient />;
}