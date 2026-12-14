"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Sparkles,
  Target,
} from "lucide-react";
import {
  ComposePathDialog,
  type ComposePathConfig,
} from "@/components/learning/compose-path-dialog";
import { CourseRecommendations } from "@/components/learning/course-recommendations";
import { LearningSummaryCards } from "@/components/learning/learning-summary-cards";
import { LearningTimeline } from "@/components/learning/learning-timeline";
import { MissingCourseSkills } from "@/components/learning/missing-course-skills";
import { AiBadge, EmptyState, PageSkeleton } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import {
  RESOURCE_MAP,
  RESOURCES,
  ROLE_MAP,
  ROLES,
  SKILL_MAP,
} from "@/lib/data";
import {
  assignCoursePhase,
  calculateLearningProgress,
  getMissingCourseSkills,
  getRecommendedCoursesForRole,
  type RecommendedCourseEntry,
} from "@/lib/learning-path";
import { buildDeterministicLearningNarrative } from "@/lib/mock-ai";
import { recommendLearningPath } from "@/lib/recommend";
import { calculateGapAnalysis } from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";
import type { LearningItemStatus, LearningPathItem } from "@/types";

interface PendingCompletionPrompt {
  itemId: string;
  resourceTitle: string;
  skillId: string;
  skillName: string;
  currentLevel: number;
  boostedLevel: number;
  hasEvidence: boolean;
}

function BelajarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const skills = useKarieraStore((s) => s.skills);
  const portfolio = useKarieraStore((s) => s.portfolio);
  const snapshots = useKarieraStore((s) => s.snapshots);
  const learningPaths = useKarieraStore((s) => s.learningPaths);
  const activeLearningPathId = useKarieraStore((s) => s.activeLearningPathId);
  const saveLearningPath = useKarieraStore((s) => s.saveLearningPath);
  const setActiveLearningPath = useKarieraStore((s) => s.setActiveLearningPath);
  const updateLearningItemStatus = useKarieraStore(
    (s) => s.updateLearningItemStatus
  );
  const updateLearningPathItems = useKarieraStore(
    (s) => s.updateLearningPathItems
  );
  const updateLearningHoursPerWeek = useKarieraStore(
    (s) => s.updateLearningHoursPerWeek
  );
  const addCourseToLearningPath = useKarieraStore(
    (s) => s.addCourseToLearningPath
  );

  const queryRoleId = searchParams.get("roleId");
  const queryAnalysisId = searchParams.get("analysisId");
  const querySearch = searchParams.get("q") ?? "";

  const activeLearningPath = React.useMemo(() => {
    if (learningPaths.length === 0) return null;
    return (
      learningPaths.find((lp) => lp.id === activeLearningPathId) ??
      learningPaths[0]
    );
  }, [learningPaths, activeLearningPathId]);

  const lastSnapshot = snapshots[snapshots.length - 1] ?? null;

  const [selectedRoleId, setSelectedRoleId] = React.useState<string>("R01");
  const [composeOpen, setComposeOpen] = React.useState(false);
  const [isComposing, setIsComposing] = React.useState(false);
  const [pendingCompletion, setPendingCompletion] =
    React.useState<PendingCompletionPrompt | null>(null);
  const composingTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (queryRoleId && ROLE_MAP[queryRoleId]) {
      setSelectedRoleId(queryRoleId);
      return;
    }
    if (activeLearningPath && ROLE_MAP[activeLearningPath.roleId]) {
      setSelectedRoleId(activeLearningPath.roleId);
      return;
    }
    if (lastSnapshot && ROLE_MAP[lastSnapshot.roleId]) {
      setSelectedRoleId(lastSnapshot.roleId);
      return;
    }
    if (user?.primaryRoleId && ROLE_MAP[user.primaryRoleId]) {
      setSelectedRoleId(user.primaryRoleId);
    }
  }, [queryRoleId, activeLearningPath, lastSnapshot, user?.primaryRoleId]);

  React.useEffect(() => {
    return () => {
      if (composingTimerRef.current !== null) {
        window.clearTimeout(composingTimerRef.current);
      }
    };
  }, []);

  const selectedRole = ROLE_MAP[selectedRoleId] ?? ROLES[0];

  const displayedPath = React.useMemo(() => {
    if (activeLearningPath && activeLearningPath.roleId === selectedRole.id) {
      return activeLearningPath;
    }
    return (
      learningPaths.find((lp) => lp.roleId === selectedRole.id) ??
      activeLearningPath
    );
  }, [activeLearningPath, learningPaths, selectedRole.id]);

  const isPathMatchingSelectedRole =
    displayedPath?.roleId === selectedRole.id;

  const analysis = React.useMemo(
    () =>
      calculateGapAnalysis({
        role: selectedRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        portfolio,
      }),
    [selectedRole, skills, portfolio]
  );

  const progressStats = React.useMemo(
    () =>
      calculateLearningProgress(
        isPathMatchingSelectedRole ? displayedPath : null,
        RESOURCE_MAP
      ),
    [displayedPath, isPathMatchingSelectedRole]
  );

  const missingCourseSkills = React.useMemo(
    () =>
      getMissingCourseSkills({
        role: selectedRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        resources: RESOURCES,
        portfolio,
      }),
    [selectedRole, skills, portfolio]
  );

  const recommendations = React.useMemo(
    () =>
      getRecommendedCoursesForRole({
        role: selectedRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        resources: RESOURCES,
        portfolio,
        activePath: isPathMatchingSelectedRole ? displayedPath : null,
      }),
    [selectedRole, skills, portfolio, isPathMatchingSelectedRole, displayedPath]
  );

  const allCatalogRecommendations = React.useMemo(
    () =>
      getRecommendedCoursesForRole({
        role: selectedRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        resources: RESOURCES,
        portfolio,
        activePath: isPathMatchingSelectedRole ? displayedPath : null,
        includeAllCatalog: true,
      }),
    [selectedRole, skills, portfolio, isPathMatchingSelectedRole, displayedPath]
  );

  const narrative = React.useMemo(() => {
    if (!displayedPath || !isPathMatchingSelectedRole) return null;
    const computed = buildDeterministicLearningNarrative({
      role: selectedRole,
      path: displayedPath,
      userSkills: skills,
      skillMap: SKILL_MAP,
      portfolio,
    });
    return {
      summary: displayedPath.narrativeSummary ?? computed.summary,
      highlights: computed.highlights,
    };
  }, [
    displayedPath,
    isPathMatchingSelectedRole,
    selectedRole,
    skills,
    portfolio,
  ]);

  const handleRoleSwitch = (nextRoleId: string) => {
    setSelectedRoleId(nextRoleId);
    const existingForRole = learningPaths.find(
      (lp) => lp.roleId === nextRoleId
    );
    if (existingForRole) {
      setActiveLearningPath(existingForRole.id);
    }
  };

  const handleConfirmCompose = (config: ComposePathConfig) => {
    if (isComposing) return;
    setComposeOpen(false);
    setIsComposing(true);
    setSelectedRoleId(config.roleId);

    const targetRole = ROLE_MAP[config.roleId] ?? selectedRole;
    const matchedAnalysisId =
      queryAnalysisId ??
      [...snapshots].reverse().find((s) => s.roleId === targetRole.id)?.id;

    composingTimerRef.current = window.setTimeout(() => {
      const generated = recommendLearningPath({
        role: targetRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        resources: RESOURCES,
        portfolio,
        preferences: user?.preferences,
        hoursPerWeek: config.hoursPerWeek,
        priorityMode: config.priorityMode,
        materialPreference: config.materialPreference,
        analysisId: matchedAnalysisId,
      });

      const generatedNarrative = buildDeterministicLearningNarrative({
        role: targetRole,
        path: generated,
        userSkills: skills,
        skillMap: SKILL_MAP,
        portfolio,
      });

      saveLearningPath({
        ...generated,
        narrativeSummary: generatedNarrative.summary,
      });

      setIsComposing(false);
      toast({
        title: "Jalur belajar berhasil disusun",
        description: `${generated.items.length} materi (${generated.totalHours} jam) dijadwalkan untuk ${generated.totalWeeks} minggu.`,
        variant: "success",
      });
    }, 1100);
  };

  const handleStatusChange = (itemId: string, status: LearningItemStatus) => {
    if (!displayedPath) return;
    const item = displayedPath.items.find((it) => it.id === itemId);
    if (!item) return;

    if (status === "Selesai" && item.status !== "Selesai") {
      const resource = RESOURCE_MAP[item.resourceId];
      const skillName = SKILL_MAP[item.skillId]?.name ?? item.skillId;
      const currentLevel = skills[item.skillId]?.selfLevel ?? 0;
      const hasEvidence =
        portfolio.some((pf) => pf.skillIds.includes(item.skillId)) ||
        typeof skills[item.skillId]?.quizLevel === "number";
      const targetLevel = resource
        ? hasEvidence
          ? resource.levelTo
          : Math.max(0, resource.levelTo - 1)
        : currentLevel;
      const boostedLevel = Math.max(currentLevel, targetLevel);

      if (boostedLevel > currentLevel) {
        setPendingCompletion({
          itemId,
          resourceTitle: resource?.title ?? item.resourceId,
          skillId: item.skillId,
          skillName,
          currentLevel,
          boostedLevel,
          hasEvidence,
        });
        return;
      }
    }

    updateLearningItemStatus(displayedPath.id, itemId, status, false);
    toast({
      title: "Status belajar diperbarui",
      description:
        status === "Sedang"
          ? "Materi ditandai Sedang dipelajari dan tersimpan."
          : `Materi ditandai ${status} dan progres diperbarui.`,
      variant: status === "Selesai" ? "success" : "default",
    });
  };

  const handleConfirmCompletionBoost = (applyBoost: boolean) => {
    if (!displayedPath || !pendingCompletion) return;
    updateLearningItemStatus(
      displayedPath.id,
      pendingCompletion.itemId,
      "Selesai",
      applyBoost
    );
    toast({
      title: applyBoost
        ? "Materi selesai & level skill naik"
        : "Materi ditandai selesai",
      description: applyBoost
        ? `${pendingCompletion.skillName} diperbarui ke level ${pendingCompletion.boostedLevel}.`
        : "Progres belajar berhasil diperbarui.",
      variant: "success",
    });
    setPendingCompletion(null);
  };

  const handleUpdateItems = (items: LearningPathItem[]) => {
    if (!displayedPath) return;
    updateLearningPathItems(displayedPath.id, items);
    toast({
      title: "Urutan materi diperbarui",
      description: "Susunan urutan belajar tersimpan ke penyimpanan lokal.",
      variant: "default",
    });
  };

  const handleStatusChangeForCourse = (
    entry: RecommendedCourseEntry,
    status: LearningItemStatus
  ) => {
    if (!displayedPath || !isPathMatchingSelectedRole) return;
    const existingItem = displayedPath.items.find(
      (it) => it.resourceId === entry.resource.id
    );
    if (!existingItem) return;
    handleStatusChange(existingItem.id, status);
  };

  const handleAddToPath = (entry: RecommendedCourseEntry) => {
    if (!displayedPath || !isPathMatchingSelectedRole) return;
    const primaryGap = entry.coveredGapSkills[0];
    if (!primaryGap) return;

    const newItem: LearningPathItem = {
      id: `lpi-${selectedRole.id.toLowerCase()}-${entry.resource.id.toLowerCase()}-${Date.now()}`,
      resourceId: entry.resource.id,
      skillId: primaryGap.skillId,
      coveredSkillIds: entry.coveredGapSkills.map((g) => g.skillId),
      phase: assignCoursePhase({
        resource: entry.resource,
        primaryGap,
        skillMap: SKILL_MAP,
      }),
      status: "Belum mulai",
      reason: entry.reason,
    };

    addCourseToLearningPath(displayedPath.id, newItem);
    toast({
      title: "Materi ditambahkan ke jalur",
      description: `${entry.resource.title} masuk ke Timeline Learning Path.`,
      variant: "success",
    });
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  // When opened directly without any analysis snapshot or learning path
  if (snapshots.length === 0 && !queryRoleId && !activeLearningPath) {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Belajar
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Rekomendasi jalur belajar akan disusun otomatis berdasarkan hasil
            analisis Skill Gap kamu.
          </p>
        </section>

        <EmptyState
          title="Belum ada hasil analisis Skill Gap"
          description="Jalankan analisis Skill Gap terlebih dahulu agar sistem dapat memetakan prioritas belajar yang sesuai."
          actionLabel="Buka Analisis Skill Gap"
          onAction={() => router.push("/skill-gap")}
        />
      </div>
    );
  }

  const effectiveHoursPerWeek =
    (isPathMatchingSelectedRole ? displayedPath?.hoursPerWeek : undefined) ??
    user?.preferences.hoursPerWeek ??
    4;

  return (
    <div className="space-y-6">
      {/* A. Header Halaman */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs lg:flex-row lg:items-center lg:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Jalur Pembelajaran Terarah
            </Badge>
            <AiBadge />
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Belajar
          </h1>

          <p className="max-w-2xl text-sm text-muted-foreground">
            Rencana belajar bertahap yang disusun otomatis dari hasil analisis
            Skill Gap kamu untuk menutup kesenjangan kompetensi secara terukur.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant="outline">Role tujuan: {selectedRole.name}</Badge>
            <Badge variant="soft">
              Readiness score: {analysis.readinessScore} ({analysis.scoreLabel})
            </Badge>
            <Badge variant={analysis.missingCount > 0 ? "warning" : "success"}>
              {analysis.missingCount > 0
                ? `${analysis.missingCount} skill perlu ditingkatkan`
                : "Tidak ada gap yang perlu ditutup"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="min-w-[205px]">
            <Select
              aria-label="Pilih role tujuan jalur belajar"
              value={selectedRole.id}
              onChange={(e) => handleRoleSwitch(e.target.value)}
            >
              {ROLES.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </Select>
          </div>

          {isPathMatchingSelectedRole && displayedPath ? (
            <div className="min-w-[165px]">
              <Select
                aria-label="Jam belajar per minggu"
                value={String(displayedPath.hoursPerWeek)}
                onChange={(e) => {
                  const nextHours = Number(e.target.value);
                  updateLearningHoursPerWeek(displayedPath.id, nextHours);
                  toast({
                    title: "Jam belajar diperbarui",
                    description: `Estimasi penyelesaian disesuaikan untuk ${nextHours} jam/minggu.`,
                    variant: "default",
                  });
                }}
              >
                {[2, 4, 6, 8, 10, 12, 16].map((hr) => (
                  <option key={hr} value={String(hr)}>
                    {hr} jam/minggu
                  </option>
                ))}
              </Select>
            </div>
          ) : null}

          <Button
            type="button"
            onClick={() => setComposeOpen(true)}
            disabled={isComposing}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Susun jalur belajar
          </Button>
        </div>
      </section>

      {/* Contextual Notice when navigated from Skill Gap for a role without active matching path */}
      {!isPathMatchingSelectedRole && !isComposing ? (
        <Card className="border-primary/30 bg-primary-soft/45">
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="font-heading text-sm font-bold text-foreground">
                Belum ada jalur belajar tersimpan untuk {selectedRole.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Klik tombol &ldquo;Susun jalur belajar&rdquo; untuk membuat
                rencana 3 fase berdasarkan hasil Skill Gap peran ini.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setComposeOpen(true)}
              className="shrink-0"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Susun jalur belajar
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Loading Skeleton during local deterministic composition (900-1400ms) */}
      {isComposing ? (
        <Card aria-busy="true">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-primary">Menyusun analisis...</CardTitle>
              <AiBadge />
            </div>
            <CardDescription>
              Memetakan prioritas skill gap {selectedRole.name} ke katalog
              kursus dan membentuk 3 fase belajar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </div>
            <Skeleton className="h-56 w-full rounded-2xl" />
          </CardContent>
        </Card>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedRole.id}-${displayedPath?.id ?? "none"}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="space-y-6"
          >
            {/* Deterministic Analysis Summary */}
            {narrative ? (
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Target
                        className="h-5 w-5 text-primary"
                        aria-hidden="true"
                      />
                      Ringkasan Jalur Pembelajaran
                    </CardTitle>
                    <CardDescription>
                      Dihitung secara deterministik dari profil kompetensi dan
                      katalog kursus
                    </CardDescription>
                  </div>
                  <AiBadge />
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="rounded-2xl border border-border bg-primary-soft/45 p-4 text-sm leading-relaxed text-foreground">
                    {narrative.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {narrative.highlights.map((hl) => (
                      <li key={hl}>• {hl}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}

            {/* B. Ringkasan Learning Path */}
            {isPathMatchingSelectedRole && displayedPath ? (
              <LearningSummaryCards
                stats={progressStats}
                hoursPerWeek={displayedPath.hoursPerWeek}
                totalWeeks={displayedPath.totalWeeks}
              />
            ) : null}

            {/* C. Timeline Learning Path (3 Fase) */}
            {analysis.missingCount === 0 ? (
              <EmptyState
                title="Tidak ada gap yang perlu ditutup"
                description={`Seluruh kompetensi pada ${selectedRole.name} sudah memenuhi standar. Kamu siap meninjau lowongan atau menambah bukti portofolio.`}
                icon={<CheckCircle2 className="h-7 w-7 text-success" />}
              />
            ) : isPathMatchingSelectedRole && displayedPath ? (
              displayedPath.items.length > 0 ? (
                <LearningTimeline
                  learningPath={displayedPath}
                  onStatusChange={handleStatusChange}
                  onUpdateItems={handleUpdateItems}
                />
              ) : (
                <EmptyState
                  title="Tidak ada gap yang perlu ditutup"
                  description="Tidak ada skill gap yang tersisa untuk dijadwalkan."
                  icon={<Compass className="h-7 w-7" />}
                />
              )
            ) : (
              <EmptyState
                title={`Jalur belajar untuk ${selectedRole.name} belum disusun`}
                description="Atur jam belajar mingguan dan prioritasmu untuk menyusun timeline 3 fase secara otomatis."
                actionLabel="Susun jalur belajar"
                onAction={() => setComposeOpen(true)}
              />
            )}

            {/* D. Rekomendasi Materi */}
            <CourseRecommendations
              recommendations={recommendations}
              allCatalogRecommendations={allCatalogRecommendations}
              activePath={isPathMatchingSelectedRole ? displayedPath : null}
              initialQuery={querySearch}
              onStatusChangeForCourse={handleStatusChangeForCourse}
              onAddToPath={handleAddToPath}
            />

            {/* H. Skill yang belum punya materi di katalog */}
            <MissingCourseSkills
              missingSkills={missingCourseSkills}
              roleName={selectedRole.name}
            />

            {/* Shortcut Links to Integrated Pages */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 text-xs">
              <span className="text-muted-foreground">
                Ingin memperbarui level skill atau melihat detail gap terbaru?
              </span>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/skill-gap?roleId=${encodeURIComponent(selectedRole.id)}`}
                  className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-primary hover:underline"
                >
                  Ke halaman Skill Gap
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/kompetensi"
                  className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-primary hover:underline"
                >
                  Ke Peta Kompetensi
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* E. Pengaturan Learning Path Dialog */}
      <ComposePathDialog
        open={composeOpen}
        onOpenChange={setComposeOpen}
        initialRoleId={selectedRole.id}
        initialHoursPerWeek={effectiveHoursPerWeek}
        initialPriorityMode={
          displayedPath?.priorityMode ?? "prioritas_tertinggi"
        }
        initialMaterialPreference={
          displayedPath?.materialPreference ?? "semua"
        }
        onConfirm={handleConfirmCompose}
      />

      {/* Completion Confirmation Dialog for Skill Level Boost */}
      <Dialog
        open={Boolean(pendingCompletion)}
        onOpenChange={(open) => {
          if (!open) setPendingCompletion(null);
        }}
      >
        <DialogContent onClose={() => setPendingCompletion(null)}>
          <DialogHeader>
            <DialogTitle>Konfirmasi Penyelesaian Materi</DialogTitle>
            <DialogDescription>
              Kamu menandai{" "}
              <strong className="text-foreground">
                {pendingCompletion?.resourceTitle}
              </strong>{" "}
              sebagai selesai.
            </DialogDescription>
          </DialogHeader>

          {pendingCompletion ? (
            <div className="rounded-2xl border border-border bg-primary-soft/45 p-4 text-sm">
              <p className="font-semibold text-foreground">
                Naikkan level skill {pendingCompletion.skillName}?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Level saat ini: <strong>{pendingCompletion.currentLevel}</strong>{" "}
                → Rekomendasi level baru:{" "}
                <strong className="text-primary">
                  {pendingCompletion.boostedLevel}
                </strong>{" "}
                {pendingCompletion.hasEvidence
                  ? "(didukung bukti portofolio/kuis sehingga mencapai target penuh kursus)."
                  : "(tanpa bukti portofolio/kuis mencapai level maksimal - 1)."}
              </p>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleConfirmCompletionBoost(false)}
            >
              Tandai selesai saja
            </Button>
            <Button
              type="button"
              onClick={() => handleConfirmCompletionBoost(true)}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Selesai &amp; naikkan level
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function BelajarPage() {
  return (
    <React.Suspense fallback={<PageSkeleton />}>
      <BelajarContent />
    </React.Suspense>
  );
}
