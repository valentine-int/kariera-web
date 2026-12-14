"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Compass,
  Copy,
  ExternalLink,
  FolderKanban,
  Globe,
  Lock,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { EmptyState, PageSkeleton } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { DEMO_SEED, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { PORTFOLIO_TYPES } from "@/lib/portfolio";
import { loadAppState } from "@/lib/storage";
import { useKarieraStore } from "@/lib/store";
import type { PortfolioItem, UserAccount } from "@/types";

interface PublicProfileViewProps {
  username: string;
}

export function PublicProfileView({ username }: PublicProfileViewProps) {
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const hydrate = useKarieraStore((s) => s.hydrate);
  const isAuthenticated = useKarieraStore((s) => s.isAuthenticated);
  const storeUser = useKarieraStore((s) => s.user);
  const storePortfolio = useKarieraStore((s) => s.portfolio);
  const togglePublicPortfolio = useKarieraStore(
    (s) => s.togglePublicPortfolio
  );

  const [mounted, setMounted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    if (!hasHydrated) {
      hydrate();
    }
  }, [hasHydrated, hydrate]);

  const normalizedSlug = username.trim().toLowerCase();

  // Resolve ONLY the matching profile without ever leaking another user's data
  const resolved = React.useMemo<{
    user: UserAccount;
    portfolio: PortfolioItem[];
    isOwner: boolean;
  } | null>(() => {
    if (!mounted) return null;

    const stored = loadAppState();
    const candidateUser = storeUser ?? stored?.user ?? null;
    const candidatePortfolio =
      storeUser !== null ? storePortfolio : (stored?.portfolio ?? []);

    if (
      candidateUser &&
      (candidateUser.username.toLowerCase() === normalizedSlug ||
        (candidateUser.id === "demo-rani" && normalizedSlug === "rani"))
    ) {
      const isOwner = Boolean(
        isAuthenticated &&
          storeUser &&
          storeUser.id === candidateUser.id
      );
      return {
        user: candidateUser,
        portfolio: candidatePortfolio,
        isOwner,
      };
    }

    if (
      normalizedSlug === DEMO_SEED.user.username.toLowerCase() ||
      normalizedSlug === "rani"
    ) {
      return {
        user: DEMO_SEED.user,
        portfolio: DEMO_SEED.portfolio,
        isOwner: false,
      };
    }

    return null;
  }, [mounted, storeUser, storePortfolio, isAuthenticated, normalizedSlug]);

  const handleCopyLink = async () => {
    try {
      const shareUrl = window.location.href;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Tautan profil disalin",
        description: "Tautan portofolio publik siap dibagikan.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Gagal menyalin tautan",
        description: "Salin alamat URL langsung dari bilah browser.",
        variant: "warning",
      });
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (typeof navigator !== "undefined" && navigator.share && resolved) {
      try {
        await navigator.share({
          title: `${resolved.user.name} — Portofolio Kariera`,
          text: `Lihat portofolio dan bukti kompetensi ${resolved.user.name} di Kariera.`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyLink();
  };

  // Force clean light theme palette on public profile route
  return (
    <div className="min-h-screen bg-[#EEF2F9] text-[#1E2530]">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E4EAF4] bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F3A6E]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F3A6E] text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-extrabold tracking-tight text-[#1F3A6E]">
              Kariera
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {resolved?.isOwner ? (
              <Link
                href="/portofolio"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E4EAF4] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1F3A6E] hover:bg-[#E4EAF4]"
              >
                Kelola Portofolio
              </Link>
            ) : (
              <Link
                href="/masuk"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1F3A6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16294D]"
              >
                Masuk Kariera
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-24 pb-8 sm:px-6">
        {!mounted ? (
          <PageSkeleton />
        ) : !resolved ? (
          <EmptyState
            title="Profil publik tidak ditemukan"
            description={`Tidak ada portofolio publik dengan username "${username}".`}
            actionLabel="Kembali ke beranda"
            onAction={() => {
              window.location.href = "/";
            }}
            className="border-[#E4EAF4] bg-[#FFFFFF]"
          />
        ) : (
          <>
            {/* Editorial Personal Profile Header */}
            <section className="rounded-xl border border-[#E4EAF4] bg-[#FFFFFF] p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                <div className="min-w-0 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="text-[#1F3A6E]">
                      {ROLE_MAP[resolved.user.primaryRoleId]?.name ?? "Mahasiswa"}
                    </span>
                    <span className="text-[#6B7280]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#6B7280]">
                      @{resolved.user.username}
                    </span>
                  </div>

                  <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1E2530] sm:text-4xl">
                    {resolved.user.name}
                  </h1>

                  {resolved.user.university || resolved.user.major ? (
                    <p className="text-sm font-medium text-[#6B7280]">
                      {[
                        resolved.user.university,
                        resolved.user.major,
                        resolved.user.semester
                          ? `Semester ${resolved.user.semester}`
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}

                  {resolved.user.bio ? (
                    <p className="max-w-2xl pt-1 text-sm leading-relaxed text-[#1E2530]">
                      {resolved.user.bio}
                    </p>
                  ) : null}

                  {resolved.user.interests.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {resolved.user.interests.map((interest) => (
                        <Badge
                          key={interest}
                          className="border-[#E4EAF4] bg-[#EEF2F9] text-[#1F3A6E]"
                        >
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopyLink}
                    className="border-[#E4EAF4] bg-[#FFFFFF] text-[#1E2530] hover:bg-[#E4EAF4]"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 text-[#1F3A6E]" aria-hidden="true" />
                    )}
                    {copied ? "Tersalin" : "Salin tautan"}
                  </Button>
                  <Button
                    type="button"
                    onClick={handleShare}
                    className="bg-[#1F3A6E] text-white hover:bg-[#16294D]"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Bagikan
                  </Button>
                </div>
              </div>

              {/* Owner-only visibility toggle */}
              {resolved.isOwner ? (
                <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#E4EAF4] pt-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                    {resolved.user.isPublicPortfolio ? (
                      <Globe className="h-4 w-4 shrink-0 text-[#0F4C81]" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                    )}
                    <span>
                      Visibilitas saat ini:{" "}
                      <strong>
                        {resolved.user.isPublicPortfolio ? "Publik" : "Privat"}
                      </strong>{" "}
                      (hanya terlihat olehmu sebagai pemilik)
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      togglePublicPortfolio();
                      toast({
                        title: "Visibilitas portofolio diperbarui",
                        description: resolved.user.isPublicPortfolio
                          ? "Portofolio sekarang diset Privat."
                          : "Portofolio sekarang diset Publik.",
                        variant: "default",
                      });
                    }}
                    className="min-h-[44px] border-[#E4EAF4] bg-[#FFFFFF] text-[#1F3A6E] hover:bg-[#E4EAF4]"
                  >
                    {resolved.user.isPublicPortfolio
                      ? "Ubah ke Privat"
                      : "Aktifkan Publik"}
                  </Button>
                </div>
              ) : null}
            </section>

            {/* Private vs Public Content */}
            {!resolved.user.isPublicPortfolio ? (
              <Card className="border-[#E4EAF4] bg-[#FFFFFF] text-[#1E2530]">
                <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4EAF4] text-[#1F3A6E]">
                    <Lock className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-lg font-bold text-[#1E2530]">
                    Portofolio tidak dibagikan
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm text-[#6B7280]">
                    Pemilik akun mengatur halaman profil publik ini menjadi
                    privat sehingga daftar proyek dan sertifikat tidak ditampilkan.
                  </p>
                </CardContent>
              </Card>
            ) : resolved.portfolio.length === 0 ? (
              <EmptyState
                title="Belum ada item portofolio"
                description="Pemilik profil belum menambahkan bukti karya atau sertifikat."
                icon={<FolderKanban className="h-7 w-7" />}
                className="border-[#E4EAF4] bg-[#FFFFFF]"
              />
            ) : (
              <div className="space-y-6">
                {PORTFOLIO_TYPES.map((type) => {
                  const groupItems = resolved.portfolio.filter(
                    (item) => item.type === type
                  );
                  if (groupItems.length === 0) return null;

                  return (
                    <section key={type} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="font-heading text-lg font-bold text-[#1E2530]">
                          {type} ({groupItems.length})
                        </h2>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        {groupItems.map((item) => (
                          <Card
                            key={item.id}
                            className="flex flex-col justify-between border-[#E4EAF4] bg-[#FFFFFF] text-[#1E2530]"
                          >
                            <CardHeader className="pb-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge className="border-[#E4EAF4] bg-[#E4EAF4] text-[#1F3A6E]">
                                  {item.type}
                                </Badge>
                                <span className="text-xs text-[#6B7280]">
                                  {item.dateLabel ||
                                    `${item.startYear}${
                                      item.endYear && item.endYear !== item.startYear
                                        ? ` – ${item.endYear}`
                                        : ""
                                    }`}
                                </span>
                              </div>
                              <CardTitle className="mt-2 text-base text-[#1E2530]">
                                {item.title}
                              </CardTitle>
                              <CardDescription className="text-xs leading-relaxed text-[#6B7280]">
                                {item.description}
                              </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-3">
                              {item.imageUrl ? (
                                <div className="overflow-hidden rounded-xl border border-[#E4EAF4]">
                                  <Image
                                    src={item.imageUrl}
                                    alt={`Pratinjau ${item.title}`}
                                    width={640}
                                    height={360}
                                    unoptimized
                                    className="h-44 w-full object-cover"
                                  />
                                </div>
                              ) : null}

                              <div className="flex flex-wrap gap-1.5">
                                {item.skillIds.map((skillId) => (
                                  <Badge
                                    key={skillId}
                                    className="border-[#0F4C81]/20 bg-[#E4EAF4] text-[#0F4C81]"
                                  >
                                    <ShieldCheck
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    {SKILL_MAP[skillId]?.name ?? skillId}
                                  </Badge>
                                ))}
                              </div>

                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E4EAF4] bg-[#EEF2F9] px-4 py-2 text-xs font-semibold text-[#1F3A6E] transition-colors hover:bg-[#E4EAF4]"
                              >
                                Buka tautan bukti
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
