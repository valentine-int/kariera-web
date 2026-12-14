"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Circle,
  Flame,
  FolderKanban,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { ReadinessGauge } from "@/components/charts/readiness-gauge";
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
    const nextItem = activeLearningPath?.items.find(
      (i) => i.status === "Sedang"
    ) ?? activeLearningPath?.items.find((i) => i.status !== "Selesai");
    const nextResourceTitle = nextItem
      ? RESOURCE_MAP[nextItem.resourceId]?.title ?? null
      : null;
    return {
      ...base,
      nextResourceTitle,
      totalWeeks: activeLearningPath?.totalWeeks ?? 0,
      roleName: activeLearningPath
        ? ROLE_MAP[activeLearningPath.roleId]?.name ?? activeLearningPath.roleId
        : null,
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
      return [
        {
          label: "Saat ini",
          value: analysis.readinessScore,
        },
      ];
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
          ? `Tutup gap ${firstGap.skillName} (level ${firstGap.currentLevel} -> ${firstGap.requiredLevel})`
          : "Seluruh skill peran target sudah memenuhi standar",
        href: "/skill-gap",
      },
      {
        id: "step-learn",
        done: learningStats.percent === 100 && learningStats.total > 0,
        title: learningStats.nextResourceTitle
          ? `Lanjutkan materi "${learningStats.nextResourceTitle}"`
          : "Susun jalur belajar dari gap prioritas",
        href: "/belajar",
      },
      {
        id: "step-portfolio",
        done: portfolio.length >= 3,
        title:
          portfolio.length > 0
            ? `Portofolio memiliki ${portfolio.length} bukti skill tertaut`
            : "Tambahkan proyek pertama ke portofolio",
        href: "/portofolio",
      },
      {
        id: "step-job",
        done: applications.length > 0,
        title:
          topJobs[0]
            ? `Tinjau lowongan ${topJobs[0].job.title} (${topJobs[0].matchScore}% kecocokan)`
            : "Eksplorasi lowongan sesuai profilmu",
        href: "/lowongan",
      },
    ];
  }, [analysis.missingCount, topGaps, learningStats, portfolio.length, applications.length, topJobs]);

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">{primaryRole.name}</Badge>
            {user?.university ? (
              <span className="text-xs font-medium text-muted-foreground">
                {user.university} · {user.major} (Sem. {user.semester})
              </span>
            ) : null}
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Halo, {user?.name ?? "Mahasiswa"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan kesiapan karier, prioritas belajar, dan kecocokan
            lowonganmu hari ini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/skill-gap"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-dark"
          >
            Analisis gap
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Top KPI Row */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Kesiapan Kamu Card */}
        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle>Kesiapan kamu</CardTitle>
            <CardDescription>
              Terhadap standar {primaryRole.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-2">
            <ReadinessGauge
              score={analysis.readinessScore}
              label={analysis.scoreLabel}
              caption={`${analysis.fulfilledCount} dari ${analysis.items.length} skill sesuai`}
            />
            <div className="mt-4 grid w-full grid-cols-2 gap-2 border-t border-border pt-4 text-center text-xs">
              <div className="rounded-xl bg-background/70 p-2.5">
                <p className="text-muted-foreground">Gap berbobot</p>
                <p className="mt-0.5 font-heading text-base font-bold text-foreground">
                  {analysis.totalWeightedGap} / {analysis.totalWeightedRequired}
                </p>
              </div>
              <div className="rounded-xl bg-background/70 p-2.5">
                <p className="text-muted-foreground">Skill kurang</p>
                <p className="mt-0.5 font-heading text-base font-bold text-foreground">
                  {analysis.missingCount} skill
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top 3 Gap */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle>Top 3 Gap Prioritas</CardTitle>
              <CardDescription>
                Urutan berdasarkan dampak bobot tertinggi
              </CardDescription>
            </div>
            <Link
              href="/skill-gap"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Semua skill
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {topGaps.length > 0 ? (
              topGaps.map((gap) => (
                <div
                  key={gap.skillId}
                  className="rounded-xl border border-border bg-background/60 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-sm font-bold text-foreground">
                        {gap.skillName}
                      </span>
                      {gap.hasEvidence ? (
                        <Badge variant="success">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          Didukung bukti
                        </Badge>
                      ) : null}
                    </div>
                    <Badge variant={getGapBadgeVariant(gap.gapCategory)}>
                      {gap.gapCategory ?? "Sesuai"}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      Level kamu:{" "}
                      <strong className="text-foreground">
                        {gap.currentLevel}
                      </strong>{" "}
                      · Diminta:{" "}
                      <strong className="text-foreground">
                        {gap.requiredLevel}
                      </strong>
                    </span>
                    <span>Gap berbobot: {gap.weightedGap}</span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="Tidak ada gap tersisa"
                description="Seluruh skill pada peran ini sudah memenuhi level yang diminta."
              />
            )}
          </CardContent>
        </Card>

        {/* Streak, Portfolio & Learning Summary */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Streak Belajar</CardTitle>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warning-soft text-warning">
                  <Flame className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl font-extrabold text-foreground">
                {user?.streakDays ?? 0} hari
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Target rutin: {user?.preferences.hoursPerWeek ?? 4} jam/minggu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Progres Jalur Belajar</CardTitle>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="font-heading text-2xl font-extrabold text-primary">
                  {learningStats.percent}%
                </span>
                <span className="text-xs text-muted-foreground">
                  {learningStats.completed} / {learningStats.total} materi
                </span>
              </div>
              <Progress value={learningStats.percent} />
              {learningStats.total > 0 ? (
                <p className="text-xs text-muted-foreground">
                  {learningStats.inProgress} sedang dipelajari ·{" "}
                  {learningStats.totalHours} jam (~{learningStats.totalWeeks} minggu)
                </p>
              ) : null}
              <Link
                href="/belajar"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Lanjutkan belajar
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Trend & Checklist Row */}
      <section className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Tren Skor Kesiapan</CardTitle>
              <CardDescription>
                Riwayat perkembangan skor pada peran {primaryRole.name}
              </CardDescription>
            </div>
            <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <TrendLineChart data={trendData} valueLabel="Skor kesiapan" />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Langkah Berikutnya</CardTitle>
            <CardDescription>
              Checklist terarah untuk menaikkan kesiapanmu
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {nextSteps.map((step) => (
              <Link
                key={step.id}
                href={step.href}
                className="flex min-h-[48px] items-start gap-3 rounded-xl border border-border bg-background/50 p-3 text-sm transition-colors hover:bg-primary-soft/50"
              >
                {step.done ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-success"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
                <span className="flex-1 font-medium text-foreground">
                  {step.title}
                </span>
                <ArrowRight
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            ))}

            <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-foreground">
                  <FolderKanban className="h-4 w-4 text-primary" aria-hidden="true" />
                  Kelengkapan Portofolio ({portfolio.length} item)
                </span>
                <span className="font-heading font-bold text-primary">
                  {portfolioCompleteness.percent}%
                </span>
              </div>
              <Progress
                value={portfolioCompleteness.percent}
                className="mt-2 h-2"
                aria-label="Kelengkapan portofolio"
              />
              {portfolioCompleteness.missingSuggestions[0] ? (
                <p className="mt-1.5 text-muted-foreground">
                  Saran: {portfolioCompleteness.missingSuggestions[0]}
                </p>
              ) : null}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
              <Link
                href="/portofolio"
                className="flex items-center gap-1.5 font-semibold text-primary hover:underline"
              >
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                Kelola portofolio
              </Link>
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-primary" aria-hidden="true" />
                {applications.length} lamaran aktif
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Top 3 Job Matches */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              3 Lowongan Paling Cocok
            </h2>
            <p className="text-xs text-muted-foreground">
              Diurutkan berdasarkan skor kecocokan terhadap profil skill saat ini
            </p>
          </div>
          <Link
            href="/lowongan"
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Lihat semua
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {topJobs.map((match) => (
            <Card key={match.job.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{match.job.title}</CardTitle>
                    <CardDescription>{match.job.company}</CardDescription>
                  </div>
                  <Badge variant={match.matchScore >= 70 ? "success" : "soft"}>
                    Kecocokan: {match.matchScore}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <Badge variant="outline">{match.job.location}</Badge>
                  <Badge variant="outline">{match.job.workMode}</Badge>
                  <Badge variant="outline">{match.job.type}</Badge>
                </div>
                <p className="text-xs font-semibold text-foreground">
                  {formatSalaryMillions(
                    match.job.salaryMinMillion,
                    match.job.salaryMaxMillion
                  )}
                  <span className="font-normal text-muted-foreground"> / bulan</span>
                </p>
                <Link
                  href={`/lowongan/${match.job.id}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-primary-soft/50 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft"
                >
                  Lihat kecocokan
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
