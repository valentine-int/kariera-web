"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Circle,
  FolderKanban,
  Flame,
  GraduationCap,
  Target,
  TrendingUp,
} from "lucide-react";
import { TrendLineChart, type TrendPoint } from "@/components/charts/trend-line-chart";
import { EmptyState, PageSkeleton } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { JOBS, RESOURCE_MAP, RESOURCES, ROLE_MAP, ROLES, SKILL_MAP } from "@/lib/data";
import { calculateLearningProgress } from "@/lib/learning-path";
import { matchAllJobs } from "@/lib/matching";
import { calculatePortfolioCompleteness } from "@/lib/portfolio";
import { calculateGapAnalysis } from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";
import { formatDateID, formatSalaryMillions } from "@/lib/utils";
import type { GapCategory } from "@/types";

function getGapBadgeVariant(category: GapCategory | null): "danger" | "warning" | "soft" | "success" {
  if (category === "Kritis") return "danger";
  if (category === "Sedang") return "warning";
  if (category === "Ringan") return "soft";
  return "success";
}

export default function DashboardPage() {
  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const skills = useKarieraStore((s) => s.skills);
  const snapshots = useKarieraStore((s) => s.snapshots);
  const learningPaths = useKarieraStore((s) => s.learningPaths);
  const activeLearningPathId = useKarieraStore((s) => s.activeLearningPathId);
  const portfolio = useKarieraStore((s) => s.portfolio);
  const applications = useKarieraStore((s) => s.applications);

  const primaryRole = React.useMemo(() => {
    if (!user) return ROLES[0];
    return ROLE_MAP[user.primaryRoleId] ?? ROLES[0];
  }, [user]);

  const analysis = React.useMemo(
    () =>
      calculateGapAnalysis({
        role: primaryRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        portfolio,
      }),
    [primaryRole, skills, portfolio]
  );

  const topGaps = React.useMemo(
    () => analysis.items.filter((item) => item.gap > 0).slice(0, 3),
    [analysis.items]
  );

  const activeLearningPath = React.useMemo(() => {
    if (learningPaths.length === 0) return null;
    return (
      learningPaths.find((lp) => lp.id === activeLearningPathId) ??
      learningPaths[0]
    );
  }, [learningPaths, activeLearningPathId]);

  const learningStats = React.useMemo(() => {
    const base = calculateLearningProgress(activeLearningPath, RESOURCE_MAP);
    const nextItem =
      activeLearningPath?.items.find((i) => i.status === "Sedang") ??
      activeLearningPath?.items.find((i) => i.status !== "Selesai");
    const nextResourceTitle = nextItem
      ? RESOURCE_MAP[nextItem.resourceId]?.title ?? null
      : null;
    return {
      ...base,
      nextResourceTitle,
      totalWeeks: activeLearningPath?.totalWeeks ?? 0,
    };
  }, [activeLearningPath]);

  const portfolioCompleteness = React.useMemo(
    () => calculatePortfolioCompleteness(portfolio),
    [portfolio]
  );

  const topJobs = React.useMemo(
    () =>
      matchAllJobs({
        jobs: JOBS,
        userSkills: skills,
        skillMap: SKILL_MAP,
        resources: RESOURCES,
      }).slice(0, 3),
    [skills]
  );

  const trendData = React.useMemo<TrendPoint[]>(() => {
    const filtered = snapshots.filter((s) => s.roleId === primaryRole.id);
    const source = filtered.length > 0 ? filtered : snapshots;
    if (source.length === 0) {
      return [{ label: "Saat ini", value: analysis.readinessScore }];
    }
    return source.map((snap) => ({
      label: formatDateID(snap.createdAt),
      value: snap.readinessScore,
    }));
  }, [snapshots, primaryRole.id, analysis.readinessScore]);

  const nextSteps = React.useMemo(() => {
    const firstGap = topGaps[0];
    return [
      {
        id: "step-gap",
        done: analysis.missingCount === 0,
        title: firstGap
          ? `Tingkatkan ${firstGap.skillName} (level ${firstGap.currentLevel} → ${firstGap.requiredLevel})`
          : "Semua kemampuan peran sudah sesuai",
        href: "/skill-gap",
      },
      {
        id: "step-learn",
        done: learningStats.percent === 100 && learningStats.total > 0,
        title: learningStats.nextResourceTitle
          ? `Lanjutkan "${learningStats.nextResourceTitle}"`
          : "Buat rencana belajarmu",
        href: "/belajar",
      },
      {
        id: "step-portfolio",
        done: portfolio.length >= 3,
        title:
          portfolio.length > 0
            ? `${portfolio.length} karya tersimpan di portofolio`
            : "Tambahkan proyek pertama ke portofolio",
        href: "/portofolio",
      },
      {
        id: "step-job",
        done: applications.length > 0,
        title: topJobs[0]
          ? `Cek lowongan ${topJobs[0].job.title} (${topJobs[0].matchScore}%)`
          : "Lihat lowongan yang cocok",
        href: "/lowongan",
      },
    ];
  }, [
    analysis.missingCount,
    topGaps,
    learningStats,
    portfolio.length,
    applications.length,
    topJobs,
  ]);

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  const summaryHighlights = [
    {
      href: "/skill-gap",
      icon: Target,
      title: `Skor Kesiapan ${analysis.readinessScore}/100`,
      subtitle: `${analysis.scoreLabel} · ${primaryRole.name}`,
    },
    {
      href: "/belajar",
      icon: GraduationCap,
      title: `Progres Belajar ${learningStats.percent}%`,
      subtitle:
        learningStats.total > 0
          ? `${learningStats.completed} dari ${learningStats.total} materi selesai`
          : "Susun rencana belajarmu",
    },
    {
      href: "/portofolio",
      icon: FolderKanban,
      title: `${portfolio.length} Karya Portofolio`,
      subtitle: `Kelengkapan profil ${portfolioCompleteness.percent}%`,
    },
    {
      href: "/lowongan",
      icon: BriefcaseBusiness,
      title: topJobs[0]
        ? `${topJobs[0].matchScore}% Kecocokan Tertinggi`
        : "Lowongan Pilihan",
      subtitle: topJobs[0]
        ? `${topJobs[0].job.title}`
        : "Jelajahi peluang karier",
    },
  ];

  return (
    <div className="space-y-10">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Dashboard
          </p>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[30px]">
            Selamat datang kembali, {user?.name?.split(" ")[0] ?? "Kamu"}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>Target peran: {primaryRole.name}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-primary">
              <Flame className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              {user?.streakDays ?? 0} hari belajar rutin
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href="/belajar"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft/45"
          >
            Lanjutkan belajar
          </Link>
          <Link
            href="/skill-gap"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_4px_12px_rgba(31,58,110,0.16)] transition-colors hover:bg-primary-dark"
          >
            Cek kemampuan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-3.5 font-heading text-base font-bold text-foreground">
          Ringkasan perkembangan
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-[118px] items-start gap-3 rounded-xl border border-border bg-surface p-4 shadow-[0_2px_10px_rgba(31,58,110,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_8px_22px_rgba(31,58,110,0.08)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <h3 className="font-heading text-sm font-bold leading-snug text-foreground group-hover:text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Focal Readiness Overview + Next Actions */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="grid divide-y divide-border md:grid-cols-12 md:divide-x md:divide-y-0">
            <div className="flex flex-col justify-center p-6 md:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                Kesiapan kariermu
              </p>
              <div className="mt-4 flex items-end gap-2">
                <span className="font-heading tabular-nums text-5xl font-bold leading-none text-foreground">
                  {analysis.readinessScore}
                </span>
                <span className="pb-1 text-sm font-medium text-muted-foreground">
                  dari 100
                </span>
              </div>
              <div className="mt-3">
                <Badge
                  variant={
                    analysis.readinessScore <= 39
                      ? "danger"
                      : analysis.readinessScore <= 69
                        ? "warning"
                        : "success"
                  }
                >
                  {analysis.scoreLabel}
                </Badge>
              </div>
              <Progress
                value={analysis.readinessScore}
                className="mt-5 h-2"
                aria-label="Skor kesiapan karier"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {analysis.fulfilledCount} dari {analysis.items.length} kemampuan sudah sesuai
              </p>
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-7">
              <div>
                <div className="flex items-center justify-between pb-3">
                  <h2 className="font-heading text-base font-semibold text-foreground">
                    Kemampuan yang perlu ditingkatkan
                  </h2>
                  <Link
                    href="/skill-gap"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Detail
                  </Link>
                </div>

                {topGaps.length > 0 ? (
                  <div className="divide-y divide-border border-t border-border">
                    {topGaps.map((gap) => (
                      <Link
                        key={gap.skillId}
                        href={`/kompetensi?skill=${gap.skillId}`}
                        className="flex min-h-[52px] items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {gap.skillName}
                          </p>
                          <p className="tabular-nums text-xs text-muted-foreground">
                            Level {gap.currentLevel} → {gap.requiredLevel}
                          </p>
                        </div>
                        <Badge
                          variant={getGapBadgeVariant(gap.gapCategory)}
                          className="shrink-0"
                        >
                          {gap.gapCategory ?? "Sesuai"}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="Semua kemampuan sudah sesuai"
                    description="Kamu siap melamar posisi sesuai peran ini."
                  />
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle>Langkah selanjutnya</CardTitle>
            <CardDescription className="text-xs">
              Hal kecil yang bisa kamu lakukan hari ini
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {nextSteps.map((step) => (
                <Link
                  key={step.id}
                  href={step.href}
                  className="flex min-h-[50px] items-center gap-3 py-3 text-sm transition-colors hover:text-primary"
                >
                  {step.done ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex-1 text-xs font-medium text-foreground sm:text-sm">
                    {step.title}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Score Trend + Top Job Matches */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Perkembangan skor</CardTitle>
              <CardDescription className="text-xs">
                {primaryRole.name}
              </CardDescription>
            </div>
            <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent className="pt-2">
            <TrendLineChart data={trendData} valueLabel="Skor kesiapan" />
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Lowongan yang cocok untukmu
            </h2>
            <Link
              href="/lowongan"
              className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              Lihat semua
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3">
            {topJobs.map((match) => {
              const salary = formatSalaryMillions(
                match.job.salaryMinMillion,
                match.job.salaryMaxMillion
              );
              return (
                <Link
                  key={match.job.id}
                  href={`/lowongan/${match.job.id}`}
                  className="group flex flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-4 shadow-[0_2px_10px_rgba(31,58,110,0.03)] transition-all hover:border-primary/35 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{match.job.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {match.job.location} ({match.job.workMode})
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-heading text-base font-semibold text-foreground group-hover:text-primary">
                      {match.job.title}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {salary ? (
                      <span className="tabular-nums text-xs font-medium text-muted-foreground">
                        {salary}
                      </span>
                    ) : null}
                    <Badge
                      variant={match.matchScore >= 70 ? "success" : "soft"}
                      className="tabular-nums"
                    >
                      {match.matchScore}% cocok
                    </Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
