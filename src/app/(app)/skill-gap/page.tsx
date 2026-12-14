"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  History,
  Printer,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
} from "lucide-react";
import { GapBarChart } from "@/components/charts/gap-bar-chart";
import { ReadinessGauge } from "@/components/charts/readiness-gauge";
import { TrendLineChart, type TrendPoint } from "@/components/charts/trend-line-chart";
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
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ROLE_MAP, ROLES, SKILL_MAP } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";
import { cn, formatDateID, SKILL_LEVEL_DESCRIPTIONS } from "@/lib/utils";
import type { GapAnalysisResult, GapCategory, UserSkillEntry } from "@/types";

function getGapBadgeVariant(
  category: GapCategory | null
): "danger" | "warning" | "soft" | "success" {
  if (category === "Kritis") return "danger";
  if (category === "Sedang") return "warning";
  if (category === "Ringan") return "soft";
  return "success";
}

function getWeightLabel(weight: 1 | 2 | 3): string {
  if (weight === 3) return "Penting (3)";
  if (weight === 2) return "Cukup penting (2)";
  return "Pelengkap (1)";
}

interface DeterministicNarrative {
  summary: string;
  strengths: string[];
  criticalGaps: { skill: string; detail: string }[];
  nextSteps: string[];
}

function buildDeterministicGapNarrative(
  analysis: GapAnalysisResult
): DeterministicNarrative {
  const gaps = analysis.items.filter((i) => i.gap > 0);
  const strengthsList = analysis.items.filter((i) => i.status === "Sesuai");
  const topTwo = gaps.slice(0, 2);

  let summary = "";
  if (gaps.length === 0) {
    summary = `Skor kesiapan kamu untuk ${analysis.roleName} mencapai ${analysis.readinessScore} (${analysis.scoreLabel}). Seluruh ${analysis.items.length} kompetensi peran sudah memenuhi standar yang diminta.`;
  } else if (topTwo.length >= 2) {
    summary = `Kesiapan kamu untuk ${analysis.roleName} saat ini ${analysis.readinessScore} (${analysis.scoreLabel}) dengan total gap berbobot ${analysis.totalWeightedGap}. ${topTwo[0].skillName} dan ${topTwo[1].skillName} paling menahan skor kamu: masing-masing butuh level ${topTwo[0].requiredLevel} (kamu di level ${topTwo[0].currentLevel}) dan level ${topTwo[1].requiredLevel} (kamu di level ${topTwo[1].currentLevel}).`;
  } else {
    const onlyGap = topTwo[0];
    summary = `Kesiapan kamu untuk ${analysis.roleName} berada di skor ${analysis.readinessScore} (${analysis.scoreLabel}). Fokus utama yang tersisa adalah ${onlyGap.skillName}: butuh level ${onlyGap.requiredLevel}, kamu di level ${onlyGap.currentLevel}.`;
  }

  const strengths =
    strengthsList.length > 0
      ? strengthsList.map(
          (s) =>
            `${s.skillName} sudah memenuhi standar (level ${s.currentLevel} dari ${s.requiredLevel}).`
        )
      : ["Belum ada skill yang memenuhi standar penuh pada peran ini; mulai dari skill berbobot Penting."];

  const criticalGaps = gaps.slice(0, 3).map((g) => ({
    skill: g.skillName,
    detail: `Butuh level ${g.requiredLevel}, kamu di level ${g.currentLevel} (bobot ${g.weight}, gap berbobot ${g.weightedGap}).`,
  }));

  const nextSteps = [
    gaps[0]
      ? `Prioritaskan ${gaps[0].skillName} dari level ${gaps[0].currentLevel} ke ${gaps[0].requiredLevel} untuk dampak skor terbesar.`
      : "Pertahankan kompetensi inti melalui proyek portofolio terbaru.",
    gaps[1]
      ? `Lanjutkan penguatan ${gaps[1].skillName} (target level ${gaps[1].requiredLevel}) melalui latihan terstruktur.`
      : "Tinjau lowongan aktif yang sesuai dengan profil kompetensimu.",
    "Tambahkan proyek atau sertifikat tertaut di portofolio sebagai bukti kompetensi nyata.",
  ];

  return { summary, strengths, criticalGaps, nextSteps };
}

function SkillGapContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const skills = useKarieraStore((s) => s.skills);
  const snapshots = useKarieraStore((s) => s.snapshots);
  const portfolio = useKarieraStore((s) => s.portfolio);
  const runAndSaveAnalysis = useKarieraStore((s) => s.runAndSaveAnalysis);
  const updateSkillLevel = useKarieraStore((s) => s.updateSkillLevel);

  const queryRoleId = searchParams.get("roleId");
  const defaultRoleId =
    (queryRoleId && ROLE_MAP[queryRoleId] ? queryRoleId : null) ??
    user?.primaryRoleId ??
    "R01";

  const [selectedRoleId, setSelectedRoleId] = React.useState<string>(defaultRoleId);
  const [statusFilter, setStatusFilter] = React.useState<"Semua" | "Kurang" | "Sesuai">("Semua");
  const [categoryFilter, setCategoryFilter] = React.useState<"Semua" | GapCategory>("Semua");
  const [whatIfLevels, setWhatIfLevels] = React.useState<Record<string, number>>({});
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [latestAnalysisId, setLatestAnalysisId] = React.useState<string | null>(null);
  const analyzingLockRef = React.useRef(false);

  React.useEffect(() => {
    if (queryRoleId && ROLE_MAP[queryRoleId]) {
      setSelectedRoleId(queryRoleId);
    } else if (user?.primaryRoleId && ROLE_MAP[user.primaryRoleId]) {
      setSelectedRoleId(user.primaryRoleId);
    }
  }, [queryRoleId, user?.primaryRoleId]);

  // Reset "Bagaimana jika" sliders when switching roles or when base skills change
  React.useEffect(() => {
    setWhatIfLevels({});
  }, [selectedRoleId, skills]);

  const selectedRole = ROLE_MAP[selectedRoleId] ?? ROLES[0];

  const hasAnySkillFilled = React.useMemo(
    () => Object.keys(skills).length > 0,
    [skills]
  );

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

  const simulatedSkills = React.useMemo(() => {
    const merged: Record<string, UserSkillEntry> = { ...skills };
    const now = new Date().toISOString();
    for (const [skillId, level] of Object.entries(whatIfLevels)) {
      merged[skillId] = {
        skillId,
        selfLevel: level,
        quizLevel: skills[skillId]?.quizLevel,
        updatedAt: now,
      };
    }
    return merged;
  }, [skills, whatIfLevels]);

  const simulatedAnalysis = React.useMemo(
    () =>
      calculateGapAnalysis({
        role: selectedRole,
        userSkills: simulatedSkills,
        skillMap: SKILL_MAP,
        portfolio,
      }),
    [selectedRole, simulatedSkills, portfolio]
  );

  const hasWhatIfChanges = Object.keys(whatIfLevels).length > 0;

  const narrative = React.useMemo(
    () => buildDeterministicGapNarrative(analysis),
    [analysis]
  );

  const filteredItems = React.useMemo(() => {
    return analysis.items.filter((item) => {
      if (statusFilter !== "Semua" && item.status !== statusFilter) return false;
      if (categoryFilter !== "Semua" && item.gapCategory !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [analysis.items, statusFilter, categoryFilter]);

  const roleSnapshots = React.useMemo(() => {
    return snapshots.slice(-5);
  }, [snapshots]);

  const trendData = React.useMemo<TrendPoint[]>(() => {
    const filtered = roleSnapshots.filter((s) => s.roleId === selectedRoleId);
    const source = filtered.length > 0 ? filtered : roleSnapshots;
    if (source.length === 0) {
      return [{ label: "Saat ini", value: analysis.readinessScore }];
    }
    return source.map((s) => ({
      label: formatDateID(s.createdAt),
      value: s.readinessScore,
    }));
  }, [roleSnapshots, selectedRoleId, analysis.readinessScore]);

  const roleComparisons = React.useMemo(() => {
    return ROLES.map((role) =>
      calculateGapAnalysis({
        role,
        userSkills: skills,
        skillMap: SKILL_MAP,
        portfolio,
      })
    );
  }, [skills, portfolio]);

  const activeAnalysisId =
    latestAnalysisId ??
    [...snapshots].reverse().find((s) => s.roleId === selectedRoleId)?.id ??
    snapshots[snapshots.length - 1]?.id ??
    "current";

  const handleRunAnalysis = () => {
    if (!hasAnySkillFilled || analyzingLockRef.current) return;
    analyzingLockRef.current = true;
    setIsAnalyzing(true);

    window.setTimeout(() => {
      const saved = runAndSaveAnalysis(selectedRoleId, narrative.summary);
      if (saved) {
        setLatestAnalysisId(saved.id);
      }
      setIsAnalyzing(false);
      analyzingLockRef.current = false;
      toast({
        title: "Analisis gap selesai",
        description: `Skor ${selectedRole.name}: ${analysis.readinessScore} (${analysis.scoreLabel}). Snapshot tersimpan ke riwayat.`,
        variant: "success",
      });
    }, 1050);
  };

  const handleApplyWhatIf = () => {
    if (!hasWhatIfChanges) return;
    for (const [skillId, level] of Object.entries(whatIfLevels)) {
      updateSkillLevel(skillId, level);
    }
    setWhatIfLevels({});
    toast({
      title: "Level skill diperbarui",
      description: "Perubahan simulasi diterapkan ke profil skill kamu.",
      variant: "success",
    });
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs lg:flex-row lg:items-center lg:p-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">Analisis Skill Gap</Badge>
            <AiBadge />
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Pemetaan Gap — {selectedRole.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {selectedRole.description}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center print:hidden">
          <div className="min-w-[210px]">
            <Select
              aria-label="Pilih peran target"
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
            >
              {ROLES.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </Select>
          </div>

          <Button
            type="button"
            onClick={handleRunAnalysis}
            disabled={!hasAnySkillFilled || isAnalyzing}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {!hasAnySkillFilled
              ? "Isi level kamu dulu, minimal perkiraan"
              : isAnalyzing
                ? "Menyusun analisis..."
                : "Analisis gap"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              router.push(
                `/belajar?roleId=${encodeURIComponent(selectedRoleId)}&analysisId=${encodeURIComponent(activeAnalysisId)}`
              )
            }
          >
            Buat rencana belajar
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={() => window.print()}
            aria-label="Unduh laporan analisis gap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Unduh laporan
          </Button>
        </div>
      </section>

      {/* Score Gauge + Deterministic Narrative */}
      <section className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle>Skor Kesiapan</CardTitle>
            <CardDescription>
              Total bobot peran: {analysis.totalWeightedRequired}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-2">
            <ReadinessGauge
              score={analysis.readinessScore}
              label={analysis.scoreLabel}
              caption={`Gap berbobot: ${analysis.totalWeightedGap} dari ${analysis.totalWeightedRequired}`}
              isLoading={isAnalyzing}
            />
            <div className="mt-4 grid w-full grid-cols-2 gap-2 border-t border-border pt-4 text-center text-xs">
              <div className="rounded-xl bg-background/70 p-2.5">
                <p className="text-muted-foreground">Terpenuhi</p>
                <p className="mt-0.5 font-heading text-base font-bold text-success">
                  {analysis.fulfilledCount} skill
                </p>
              </div>
              <div className="rounded-xl bg-background/70 p-2.5">
                <p className="text-muted-foreground">Perlu ditingkatkan</p>
                <p className="mt-0.5 font-heading text-base font-bold text-danger">
                  {analysis.missingCount} skill
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Ringkasan Analisis</CardTitle>
              <CardDescription>
                Dihitung dari level skill kamu saat ini terhadap standar{" "}
                {selectedRole.name}
              </CardDescription>
            </div>
            <AiBadge />
          </CardHeader>
          <CardContent className="space-y-4">
            {isAnalyzing ? (
              <div className="space-y-3" aria-busy="true">
                <p className="text-sm font-semibold text-primary">
                  Menyusun analisis...
                </p>
                <Skeleton className="h-16 w-full" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              </div>
            ) : (
              <>
                <p className="rounded-2xl border border-border bg-primary-soft/45 p-4 text-sm leading-relaxed text-foreground">
                  {narrative.summary}
                </p>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-border p-4">
                    <p className="mb-2 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                      <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                      Kekuatan Saat Ini
                    </p>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                      {narrative.strengths.map((str) => (
                        <li key={str}>• {str}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-border p-4">
                    <p className="mb-2 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                      <Target className="h-4 w-4 text-primary" aria-hidden="true" />
                      3 Langkah Berikutnya
                    </p>
                    <ol className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                      {narrative.nextSteps.map((step, i) => (
                        <li key={step}>
                          {i + 1}. {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Gap Bar Chart + What-If Simulator */}
      <section className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Urutan Gap Berbobot</CardTitle>
                <CardDescription>
                  Diurutkan dari prioritas gap × bobot terbesar
                </CardDescription>
              </div>
              <BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent>
            <GapBarChart items={analysis.items} isLoading={isAnalyzing} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 print:hidden">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
                  Simulasi &ldquo;Bagaimana jika&rdquo;
                </CardTitle>
                <CardDescription>
                  Geser level untuk melihat perubahan skor secara langsung tanpa
                  memuat ulang
                </CardDescription>
              </div>
              {hasWhatIfChanges ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setWhatIfLevels({})}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-border bg-primary-soft/50 px-4 py-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Skor Simulasi
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-extrabold text-primary">
                    {simulatedAnalysis.readinessScore}
                  </span>
                  <Badge variant="soft">{simulatedAnalysis.scoreLabel}</Badge>
                </div>
              </div>
              <div className="text-right text-xs">
                <p className="text-muted-foreground">Selisih dari saat ini</p>
                <p className="font-heading text-base font-bold text-foreground">
                  {simulatedAnalysis.readinessScore - analysis.readinessScore >= 0
                    ? `+${simulatedAnalysis.readinessScore - analysis.readinessScore}`
                    : simulatedAnalysis.readinessScore - analysis.readinessScore}{" "}
                  poin
                </p>
              </div>
            </div>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {analysis.items.map((item) => {
                const simVal =
                  whatIfLevels[item.skillId] ?? item.currentLevel;
                return (
                  <div
                    key={item.skillId}
                    className="rounded-xl border border-border bg-background/50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-foreground">
                        {item.skillName}
                      </span>
                      <span className="text-muted-foreground">
                        Level{" "}
                        <strong className="text-primary">{simVal}</strong> /{" "}
                        {item.requiredLevel}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={5}
                      step={1}
                      value={simVal}
                      aria-label={`Simulasi level ${item.skillName}`}
                      onChange={(e) =>
                        setWhatIfLevels((prev) => ({
                          ...prev,
                          [item.skillId]: Number(e.target.value),
                        }))
                      }
                      className="mt-2 h-2 w-full cursor-pointer accent-primary"
                    />
                  </div>
                );
              })}
            </div>

            {hasWhatIfChanges ? (
              <Button
                type="button"
                onClick={handleApplyWhatIf}
                className="w-full"
              >
                Terapkan Perubahan ke Profil Skill
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </section>

      {/* Skill Gap Table / Mobile Cards */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Rincian Skill ({analysis.items.length})</CardTitle>
            <CardDescription>
              Perbandingan level kamu dan level diminta beserta prioritasnya
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <Select
              aria-label="Filter status skill"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "Semua" | "Kurang" | "Sesuai")
              }
            >
              <option value="Semua">Semua Status</option>
              <option value="Kurang">Status: Kurang</option>
              <option value="Sesuai">Status: Sesuai</option>
            </Select>

            <Select
              aria-label="Filter kategori gap"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as "Semua" | GapCategory)
              }
            >
              <option value="Semua">Semua Prioritas</option>
              <option value="Kritis">Kritis</option>
              <option value="Sedang">Sedang</option>
              <option value="Ringan">Ringan</option>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {analysis.readinessScore === 100 ? (
            <EmptyState
              title="Semua skill sudah memenuhi standar"
              description={`Selamat! Seluruh ${analysis.items.length} skill untuk ${analysis.roleName} telah mencapai level yang diminta.`}
              icon={<CheckCircle2 className="h-7 w-7 text-success" />}
            />
          ) : filteredItems.length === 0 ? (
            <EmptyState
              title="Tidak ada skill yang cocok dengan filter"
              description="Ubah filter status atau prioritas untuk menampilkan daftar skill."
              actionLabel="Reset filter"
              onAction={() => {
                setStatusFilter("Semua");
                setCategoryFilter("Semua");
              }}
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                      <th className="py-3 pr-4">Skill</th>
                      <th className="px-3 py-3">Level kamu</th>
                      <th className="px-3 py-3">Level diminta</th>
                      <th className="px-3 py-3">Gap</th>
                      <th className="px-3 py-3">Bobot</th>
                      <th className="px-3 py-3">Prioritas</th>
                      <th className="py-3 pl-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredItems.map((item) => (
                      <tr key={item.skillId} className="hover:bg-primary-soft/30">
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/kompetensi?skill=${item.skillId}`}
                              className="font-semibold text-foreground hover:text-primary hover:underline"
                            >
                              {item.skillName}
                            </Link>
                            {item.hasEvidence ? (
                              <Badge variant="success">
                                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                Didukung bukti
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {item.category}
                          </p>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="font-semibold text-foreground">
                            {item.currentLevel}
                          </span>
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({SKILL_LEVEL_DESCRIPTIONS[Math.round(item.currentLevel)]?.label ?? "-"})
                          </span>
                        </td>
                        <td className="px-3 py-3.5 font-semibold text-foreground">
                          {item.requiredLevel}
                        </td>
                        <td className="px-3 py-3.5 font-semibold text-foreground">
                          {item.gap}
                        </td>
                        <td className="px-3 py-3.5 text-xs text-muted-foreground">
                          {getWeightLabel(item.weight)}
                        </td>
                        <td className="px-3 py-3.5">
                          {item.gapCategory ? (
                            <Badge variant={getGapBadgeVariant(item.gapCategory)}>
                              {item.gapCategory} ({item.weightedGap})
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3.5 pl-3">
                          <Badge
                            variant={
                              item.status === "Sesuai" ? "success" : "warning"
                            }
                          >
                            {item.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {filteredItems.map((item) => (
                  <div
                    key={item.skillId}
                    className="rounded-2xl border border-border bg-background/50 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/kompetensi?skill=${item.skillId}`}
                          className="font-heading text-sm font-bold text-foreground hover:text-primary"
                        >
                          {item.skillName}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {item.category} · {getWeightLabel(item.weight)}
                        </p>
                      </div>
                      <Badge
                        variant={item.status === "Sesuai" ? "success" : "warning"}
                      >
                        {item.status}
                      </Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span>
                        Level kamu: <strong>{item.currentLevel}</strong> · Diminta:{" "}
                        <strong>{item.requiredLevel}</strong> · Gap:{" "}
                        <strong>{item.gap}</strong>
                      </span>
                      {item.gapCategory ? (
                        <Badge variant={getGapBadgeVariant(item.gapCategory)}>
                          {item.gapCategory}
                        </Badge>
                      ) : null}
                    </div>

                    {item.hasEvidence ? (
                      <div className="mt-2">
                        <Badge variant="success">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          Didukung bukti
                        </Badge>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Snapshot History + Multi-Role Comparison */}
      <section className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-4 w-4 text-primary" aria-hidden="true" />
                  Riwayat 5 Snapshot Terakhir
                </CardTitle>
                <CardDescription>
                  Tren skor kesiapan dari analisis yang tersimpan
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <TrendLineChart data={trendData} valueLabel="Skor kesiapan" />
            <div className="space-y-2">
              {[...roleSnapshots].reverse().map((snap) => (
                <div
                  key={snap.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {ROLE_MAP[snap.roleId]?.name ?? snap.roleId}
                    </p>
                    <p className="text-muted-foreground">
                      {formatDateID(snap.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-heading text-sm font-bold text-primary">
                      {snap.readinessScore}
                    </span>
                    <Badge variant="soft">{snap.scoreLabel}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Perbandingan Skor Antar-Peran</CardTitle>
            <CardDescription>
              Kesiapan profilmu saat ini pada seluruh peran standar industri
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {roleComparisons.map((comp) => {
              const isSelected = comp.roleId === selectedRoleId;
              return (
                <div
                  key={comp.roleId}
                  className={cn(
                    "rounded-2xl border p-4 transition-colors",
                    isSelected
                      ? "border-primary bg-primary-soft/45"
                      : "border-border bg-background/50"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-bold text-foreground">
                        {comp.roleName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {comp.fulfilledCount} dari {comp.items.length} skill
                        terpenuhi · Gap berbobot {comp.totalWeightedGap}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-xl font-extrabold text-primary">
                        {comp.readinessScore}
                      </span>
                      <Badge variant="soft">{comp.scoreLabel}</Badge>
                    </div>
                  </div>
                  {!isSelected ? (
                    <button
                      type="button"
                      onClick={() => setSelectedRoleId(comp.roleId)}
                      className="mt-2 inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      Analisis peran ini
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              );
            })}

            <div className="pt-2 text-xs text-muted-foreground">
              <Download className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              Gunakan tombol &ldquo;Unduh laporan&rdquo; di atas untuk mencetak
              atau menyimpan halaman ini sebagai PDF.
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export default function SkillGapPage() {
  return (
    <React.Suspense fallback={<PageSkeleton />}>
      <SkillGapContent />
    </React.Suspense>
  );
}
