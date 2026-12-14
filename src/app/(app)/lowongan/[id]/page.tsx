"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  XCircle,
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
import { JOB_MAP, RESOURCES, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateJobMatch } from "@/lib/matching";
import { useKarieraStore } from "@/lib/store";
import { formatDateID, formatSalaryMillions } from "@/lib/utils";

export default function LowonganDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const skills = useKarieraStore((s) => s.skills);
  const savedJobIds = useKarieraStore((s) => s.savedJobIds);
  const applications = useKarieraStore((s) => s.applications);
  const toggleSavedJob = useKarieraStore((s) => s.toggleSavedJob);
  const applyToJob = useKarieraStore((s) => s.applyToJob);

  const job = JOB_MAP[params.id];

  const match = React.useMemo(() => {
    if (!job) return null;
    return calculateJobMatch({
      job,
      userSkills: skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
    });
  }, [job, skills]);

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  if (!job || !match) {
    return (
      <div className="space-y-4">
        <Link
          href="/lowongan"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Lowongan
        </Link>
        <EmptyState
          title="Lowongan tidak ditemukan"
          description="Lowongan yang kamu buka tidak tersedia di katalog saat ini."
        />
      </div>
    );
  }

  const isSaved = savedJobIds.includes(job.id);
  const isApplied = applications.some(
    (app) => app.jobId === job.id && app.status !== "Disimpan"
  );
  const isClosed = job.status === "tutup";
  const hasRequirements = job.requirements.length > 0;
  const salaryText = formatSalaryMillions(
    job.salaryMinMillion,
    job.salaryMaxMillion
  );

  const handleApply = () => {
    if (isClosed || isApplied) return;
    const ok = applyToJob(job.id);
    if (ok) {
      toast({
        title: "Lamaran dicatat",
        description: `${job.title} di ${job.company} berstatus Dilamar di Career Tracker.`,
        variant: "success",
      });
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <Link
        href="/lowongan"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Lowongan
      </Link>

      {/* Main Header */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="soft">
                {ROLE_MAP[job.roleId]?.name ?? job.roleId}
              </Badge>
              {isClosed ? <Badge variant="danger">Ditutup</Badge> : null}
            </div>
            <CardTitle className="text-2xl sm:text-3xl">{job.title}</CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                {job.company}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {job.location} ({job.workMode})
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Diposting {formatDateID(job.postedAt)}
              </span>
            </CardDescription>
          </div>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                toggleSavedJob(job.id);
                toast({
                  title: isSaved
                    ? "Lowongan dihapus dari simpanan"
                    : "Lowongan disimpan",
                });
              }}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              )}
              {isSaved ? "Tersimpan" : "Simpan"}
            </Button>
            <Button
              type="button"
              disabled={isClosed || isApplied}
              onClick={handleApply}
            >
              {isClosed
                ? "Ditutup"
                : isApplied
                  ? "Sudah dilamar"
                  : "Lamar"}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-foreground">
            {job.description}
          </p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
              <p className="text-muted-foreground">Lokasi</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {job.location}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
              <p className="text-muted-foreground">Mode Kerja</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {job.workMode}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
              <p className="text-muted-foreground">Tipe &amp; Level</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {job.type} · {job.level}
              </p>
            </div>
            {salaryText ? (
              <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
                <p className="text-muted-foreground">Estimasi Gaji</p>
                <p className="mt-0.5 font-semibold text-foreground">
                  {salaryText} / bulan
                </p>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Match Breakdown or Incomplete Requirements Notice */}
      {!hasRequirements ? (
        <EmptyState
          title="Persyaratan belum lengkap"
          description="Lowongan ini belum mencantumkan daftar kompetensi minimum sehingga skor kecocokan belum dapat dihitung."
        />
      ) : (
        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Kecocokan dengan kemampuanmu</CardTitle>
              <CardDescription>
                Skor kecocokanmu saat ini:{" "}
                <strong className="text-primary">{match.matchScore}%</strong> (
                {match.scoreLabel})
              </CardDescription>
            </div>
            <Badge variant={match.matchScore >= 70 ? "success" : "soft"}>
              Kecocokan {match.matchScore}%
            </Badge>
          </CardHeader>

          <CardContent className="space-y-5">
            {match.matchScore < 40 ? (
              <p className="rounded-xl border border-warning/30 bg-warning-soft/45 px-4 py-3 text-xs font-medium text-warning">
                Banyak persyaratan belum terpenuhi, pertimbangkan menyiapkan
                skill prioritas dulu
              </p>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {/* Fulfilled Skills */}
              <div className="space-y-3 rounded-2xl border border-border bg-background/50 p-4">
                <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                  <CheckCircle2
                    className="h-4 w-4 text-success"
                    aria-hidden="true"
                  />
                  Kemampuan yang sudah sesuai ({match.fulfilledSkills.length})
                </h2>

                {match.fulfilledSkills.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Belum ada kemampuan yang mencapai level minimum pekerjaan ini.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {match.fulfilledSkills.map((sk) => (
                      <div
                        key={sk.skillId}
                        className="flex items-center justify-between rounded-xl border border-border bg-surface px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-foreground">
                          {sk.skillName}
                        </span>
                        <Badge variant="success">
                          Level {sk.userLevel} / {sk.requiredLevel}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Skills */}
              <div className="space-y-3 rounded-2xl border border-border bg-background/50 p-4">
                <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                  <XCircle
                    className="h-4 w-4 text-warning"
                    aria-hidden="true"
                  />
                  Masih perlu ditingkatkan ({match.missingSkills.length})
                </h2>

                {match.missingSkills.length === 0 ? (
                  <p className="text-xs text-success">
                    Semua kemampuan yang dibutuhkan pekerjaan ini sudah kamu
                    kuasai!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {match.missingSkills.map((sk) => (
                      <div
                        key={sk.skillId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {sk.skillName}
                          </p>
                          <p className="text-muted-foreground">
                            Level kamu {sk.userLevel} · Diminta{" "}
                            {sk.requiredLevel} (kurang {sk.gap})
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            router.push(
                              `/belajar?roleId=${encodeURIComponent(
                                job.roleId
                              )}&q=${encodeURIComponent(sk.skillName)}`
                            )
                          }
                        >
                          Tutup gap ini
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sticky Mobile Apply Bar */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              toggleSavedJob(job.id);
              toast({
                title: isSaved
                  ? "Lowongan dihapus dari simpanan"
                  : "Lowongan disimpan",
              });
            }}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            {isSaved ? "Tersimpan" : "Simpan"}
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={isClosed || isApplied}
            onClick={handleApply}
          >
            {isClosed
              ? "Ditutup"
              : isApplied
                ? "Sudah dilamar"
                : "Lamar sekarang"}
          </Button>
        </div>
      </div>
    </div>
  );
}
