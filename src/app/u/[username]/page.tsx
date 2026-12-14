import type { Metadata } from "next";
import { PublicProfileView } from "@/components/portfolio/public-profile-view";
import { DEMO_SEED, ROLE_MAP } from "@/lib/data";

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const normalized = username.trim().toLowerCase();
  const isDemo =
    normalized === DEMO_SEED.user.username.toLowerCase() ||
    normalized === "rani";

  const displayName = isDemo ? DEMO_SEED.user.name : `@${username}`;
  const roleName = isDemo
    ? ROLE_MAP[DEMO_SEED.user.primaryRoleId]?.name ?? "Mahasiswa"
    : "Portofolio Kariera";

  const title = `${displayName} — Portofolio Publik | Kariera`;
  const description = isDemo
    ? `${DEMO_SEED.user.bio} Peran target: ${roleName}.`
    : `Lihat bukti proyek, sertifikat, dan kompetensi terverifikasi milik ${displayName} di Kariera.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: [
        {
          url: "/favicon.ico",
          width: 256,
          height: 256,
          alt: title,
        },
      ],
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;
  return <PublicProfileView username={username} />;
}
