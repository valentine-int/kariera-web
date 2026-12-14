"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  GitCompare,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { SkillRadarChart } from "@/components/charts/skill-radar-chart";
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
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { JOBS, RESOURCES, ROLE_MAP, ROLES, SKILL_MAP, SKILLS } from "@/lib/data";
import {
  calculateCategoryRadarData,
  calculateGapAnalysis,
  compareRoles,
  getEffectiveLevel,
  hasPortfolioEvidence,
} from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";
import { cn, SKILL_LEVEL_DESCRIPTIONS } from "@/lib/utils";
import type { SkillCategory } from "@/types";

const CATEGORY_OPTIONS: ("Semua" | SkillCategory)[] = [
  "Semua",
  "Teknis",
  "Tools",
  "Soft skill",
  "Bahasa",
];

function getHeatmapMeta(current: number, required: number) {
  if (current >= required) {
    return {
      label: "Terpenuhi",
      variant: "success" as const,
      boxClass: "border-success/30 bg-success-soft text-success",
      Icon: CheckCircle2,
    };
  }
  if (required - current === 1) {
    return {
      label: "Hampir",
      variant: "warning" as const,
      boxClass: "border-warning/30 bg-warning-soft text-warning",
      Icon: AlertTriangle,
    };
  }
  return {
    label: "Belum",
    variant: "danger" as const,
    boxClass: "border-danger/30 bg-danger-soft text-danger",
    Icon: XCircle,
  };
}

function KompetensiContent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const skills = useKarieraStore((s) => s.skills);
  const portfolio = useKarieraStore((s) => s.portfolio);
  const updateSkillLevel = useKarieraStore((s) => s.updateSkillLevel);

  const [selectedRoleId, setSelectedRoleId] = React.useState<string>("R01");
  const [compareRoleId, setCompareRoleId] = React.useState<string>("R02");
  const [showComparison, setShowComparison] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState<string>("radar");
  const [categoryFilter, setCategoryFilter] =
    React.useState<"Semua" | SkillCategory>("Semua");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeSkillId, setActiveSkillId] = React.useState<string | null>(null);
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (user?.primaryRoleId && ROLE_MAP[user.primaryRoleId]) {
      setSelectedRoleId(user.primaryRoleId);
    }
  }, [user?.primaryRoleId]);

  React.useEffect(() => {
    const querySkill = searchParams.get("skill");
    if (querySkill && SKILL_MAP[querySkill]) {
      setActiveSkillId(querySkill);
    }
  }, [searchParams]);

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const selectedRole = ROLE_MAP[selectedRoleId] ?? ROLES[0];
  const compareRole = ROLE_MAP[compareRoleId] ?? ROLES[1];
  const isSameCompareRole = selectedRole.id === compareRole.id;

  React.useEffect(() => {
    if (isSameCompareRole) {
      setShowComparison(false);
    }
  }, [isSameCompareRole]);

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

  const radarData = React.useMemo(
    () =>
      calculateCategoryRadarData({
        role: selectedRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
      }),
    [selectedRole, skills]
  );

  const roleReqMap = React.useMemo(
    () =>
      new Map(
        selectedRole.requirements.map((req) => [req.skillId, req])
      ),
    [selectedRole]
  );

  const filteredRoleItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analysis.items.filter((item) => {
      if (categoryFilter !== "Semua" && item.category !== categoryFilter) {
        return false;
      }
      if (q && !item.skillName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [analysis.items, categoryFilter, searchQuery]);

  const allFilteredSkills = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SKILLS.filter((skill) => {
      if (categoryFilter !== "Semua" && skill.category !== categoryFilter) {
        return false;
      }
      if (q && !skill.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [categoryFilter, searchQuery]);

  const comparisonResult = React.useMemo(() => {
    if (isSameCompareRole) return null;
    return compareRoles({
      roleA: selectedRole,
      roleB: compareRole,
      userSkills: skills,
      skillMap: SKILL_MAP,
    });
  }, [isSameCompareRole, selectedRole, compareRole, skills]);

  const marketDemand = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const job of JOBS) {
      for (const req of job.requirements) {
        counts.set(req.skillId, (counts.get(req.skillId) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([skillId, count]) => ({
        skillId,
        skillName: SKILL_MAP[skillId]?.name ?? skillId,
        count,
        percent: Math.round((count / JOBS.length) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, []);

  const activeSkill = activeSkillId ? SKILL_MAP[activeSkillId] ?? null : null;
  const activeSkillCurrentLevel = activeSkill
    ? getEffectiveLevel(skills[activeSkill.id])
    : 0;
  const activeSkillReq = activeSkill ? roleReqMap.get(activeSkill.id) : undefined;
  const activeSkillResources = React.useMemo(() => {
    if (!activeSkill) return [];
    return RESOURCES.filter((res) =>
      res.skills.some((s) => s.skillId === activeSkill.id)
    );
  }, [activeSkill]);

  const activeSkillPortfolio = React.useMemo(() => {
    if (!activeSkill) return [];
    return portfolio.filter((pf) => pf.skillIds.includes(activeSkill.id));
  }, [activeSkill, portfolio]);

  const handleDetailLevelChange = (skillId: string, newLevel: number) => {
    updateSkillLevel(skillId, newLevel);
    toast({
      title: "Level kompetensi diperbarui",
      description: `${SKILL_MAP[skillId]?.name ?? skillId} sekarang berada di level ${newLevel}.`,
      variant: "success",
    });
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs lg:flex-row lg:items-center lg:p-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">Peta Kompetensi</Badge>
            <Badge variant="outline">
              Skor {selectedRole.name}: {analysis.readinessScore} ({analysis.scoreLabel})
            </Badge>
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Pemetaan Kompetensi Industri
          </h1>
          <p className="text-sm text-muted-foreground">
            Klik skill mana saja untuk melihat definisi, bukti portofolio, dan
            memperbarui levelmu secara langsung.
          </p>
        </div>

        <div className="min-w-[220px]">
          <Select
            aria-label="Pilih peran acuan kompetensi"
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
          >
            {ROLES.map((role) => (
              <option key={role.id} value={role.id}>
                Acuan: {role.name}
              </option>
            ))}
          </Select>
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_OPTIONS.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "min-h-[40px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background/60 text-foreground hover:bg-primary-soft/60"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama skill..."
            aria-label="Cari kompetensi"
            className="pl-10"
          />
        </div>
      </section>

      {/* Main Tabs: Radar, Heatmap, Daftar */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="radar">Radar</TabsTrigger>
          <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
          <TabsTrigger value="daftar">Daftar</TabsTrigger>
        </TabsList>

        {/* Tab 1: Radar */}
        <TabsContent value="radar">
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Radar 4 Kategori Kompetensi</CardTitle>
                <CardDescription>
                  Perbandingan rata-rata level kamu terhadap standar{" "}
                  {selectedRole.name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SkillRadarChart data={radarData} />
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Ringkasan Per Kategori</CardTitle>
                <CardDescription>
                  Rata-rata level kamu vs standar industri (skala 0–5)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {radarData.map((point) => (
                  <div
                    key={point.category}
                    className="rounded-xl border border-border bg-background/50 p-3.5"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-heading font-bold text-foreground">
                        {point.category}
                      </span>
                      <Badge
                        variant={
                          point.userAverage >= point.requiredAverage
                            ? "success"
                            : "soft"
                        }
                      >
                        {point.userAverage} / {point.requiredAverage}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {point.requiredAverage === 0
                        ? "Kategori ini tidak diwajibkan pada peran terpilih."
                        : point.userAverage >= point.requiredAverage
                          ? "Rata-rata sudah memenuhi standar kategori."
                          : `Selisih rata-rata ${(point.requiredAverage - point.userAverage).toFixed(2)} level lagi.`}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Heatmap */}
        <TabsContent value="heatmap">
          <Card>
            <CardHeader>
              <CardTitle>Matriks Status Kompetensi</CardTitle>
              <CardDescription>
                Menampilkan ikon, teks status, serta perbandingan level untuk
                setiap skill pada {selectedRole.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredRoleItems.length === 0 ? (
                <EmptyState
                  title="Tidak ada skill ditemukan"
                  description="Ubah filter kategori atau kata kunci pencarian."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredRoleItems.map((item) => {
                    const meta = getHeatmapMeta(
                      item.currentLevel,
                      item.requiredLevel
                    );
                    const StatusIcon = meta.Icon;
                    return (
                      <button
                        key={item.skillId}
                        type="button"
                        onClick={() => setActiveSkillId(item.skillId)}
                        className={cn(
                          "flex min-h-[104px] cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-shadow hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          meta.boxClass
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-heading text-sm font-bold text-foreground">
                            {item.skillName}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold">
                            <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            {meta.label}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs text-foreground">
                          <span>
                            Kamu: <strong>{item.currentLevel}</strong> · Diminta:{" "}
                            <strong>{item.requiredLevel}</strong>
                          </span>
                          {item.hasEvidence ? (
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              Bukti
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Daftar */}
        <TabsContent value="daftar">
          <Card>
            <CardHeader>
              <CardTitle>
                Daftar Kompetensi ({allFilteredSkills.length} skill)
              </CardTitle>
              <CardDescription>
                Menampilkan seluruh katalog skill dan indikator level penguasaan
                kamu saat ini
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {allFilteredSkills.length === 0 ? (
                <EmptyState
                  title="Skill tidak ditemukan"
                  description="Coba kata kunci pencarian lain."
                />
              ) : (
                allFilteredSkills.map((skill) => {
                  const userLevel = getEffectiveLevel(skills[skill.id]);
                  const req = roleReqMap.get(skill.id);
                  const hasEvidence = hasPortfolioEvidence(skill.id, portfolio);
                  const levelDesc =
                    SKILL_LEVEL_DESCRIPTIONS[Math.round(userLevel)]?.label ??
                    "Belum tahu";

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setActiveSkillId(skill.id)}
                      className="flex w-full cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-border bg-background/50 p-4 text-left transition-colors hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-sm font-bold text-foreground">
                            {skill.name}
                          </span>
                          <Badge variant="outline">{skill.category}</Badge>
                          {hasEvidence ? (
                            <Badge variant="success">
                              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                              Didukung bukti
                            </Badge>
                          ) : null}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {skill.definition}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-4">
                        <div className="text-right text-xs">
                          <p className="font-semibold text-foreground">
                            Level {userLevel} ({levelDesc})
                          </p>
                          <p className="text-muted-foreground">
                            {req
                              ? `Standar ${selectedRole.name}: ${req.requiredLevel}`
                              : "Skill lintas peran"}
                          </p>
                        </div>
                        <div className="flex gap-1" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((dot) => (
                            <span
                              key={dot}
                              className={cn(
                                "h-2.5 w-2.5 rounded-full",
                                userLevel >= dot ? "bg-primary" : "bg-primary-soft"
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Role Comparison + Market Demand */}
      <section className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-primary" aria-hidden="true" />
              Bandingkan Dua Peran
            </CardTitle>
            <CardDescription>
              Lihat selisih standar level dan skill khusus antara peran acuan dan
              peran pembanding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <Select
                  aria-label="Pilih peran pembanding"
                  value={compareRoleId}
                  onChange={(e) => setCompareRoleId(e.target.value)}
                >
                  {ROLES.map((role) => (
                    <option key={role.id} value={role.id}>
                      Pembanding: {role.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Button
                type="button"
                disabled={isSameCompareRole}
                onClick={() => setShowComparison((prev) => !prev)}
              >
                {isSameCompareRole
                  ? "Pilih peran yang berbeda"
                  : showComparison
                    ? "Sembunyikan perbandingan"
                    : "Bandingkan peran"}
              </Button>
            </div>

            {showComparison && comparisonResult ? (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
                    <p className="font-bold text-foreground">
                      Khusus {comparisonResult.roleA.name}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {comparisonResult.onlyInRoleA.length > 0
                        ? comparisonResult.onlyInRoleA.join(", ")
                        : "Tidak ada"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/50 p-3 text-xs">
                    <p className="font-bold text-foreground">
                      Khusus {comparisonResult.roleB.name}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {comparisonResult.onlyInRoleB.length > 0
                        ? comparisonResult.onlyInRoleB.join(", ")
                        : "Tidak ada"}
                    </p>
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto rounded-xl border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-primary-soft/50 font-semibold text-foreground">
                      <tr>
                        <th className="px-3 py-2.5">Skill</th>
                        <th className="px-3 py-2.5">
                          {comparisonResult.roleA.name}
                        </th>
                        <th className="px-3 py-2.5">
                          {comparisonResult.roleB.name}
                        </th>
                        <th className="px-3 py-2.5">Kamu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {comparisonResult.rows.map((row) => (
                        <tr key={row.skillId}>
                          <td className="px-3 py-2 font-medium text-foreground">
                            {row.skillName}
                          </td>
                          <td className="px-3 py-2 text-muted-foreground">
                            {row.roleALevel ?? "—"}
                          </td>
                          <td className="px-3 py-2 text-muted-foreground">
                            {row.roleBLevel ?? "—"}
                          </td>
                          <td className="px-3 py-2 font-semibold text-primary">
                            {row.userLevel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
              Permintaan Skill di Lowongan
            </CardTitle>
            <CardDescription>
              Skill yang paling sering muncul pada katalog lowongan simulasi
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {marketDemand.map((item) => (
              <button
                key={item.skillId}
                type="button"
                onClick={() => setActiveSkillId(item.skillId)}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2 text-left text-xs transition-colors hover:bg-primary-soft/50"
              >
                <span className="font-semibold text-foreground">
                  {item.skillName}
                </span>
                <Badge variant="soft">
                  {item.count}/{JOBS.length} lowongan ({item.percent}%)
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Skill Detail Sheet (Right on Desktop, Bottom on Mobile) */}
      <Sheet
        open={Boolean(activeSkill)}
        onOpenChange={(open) => {
          if (!open) setActiveSkillId(null);
        }}
        side={isMobile ? "bottom" : "right"}
        title={activeSkill?.name ?? "Detail Kompetensi"}
        description={
          activeSkill
            ? `${activeSkill.category}${activeSkillReq ? ` · Standar ${selectedRole.name}: Level ${activeSkillReq.requiredLevel}` : ""}`
            : undefined
        }
      >
        {activeSkill ? (
          <div className="space-y-5">
            <div>
              <h3 className="font-heading text-xs font-bold tracking-wider text-primary uppercase">
                Definisi
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {activeSkill.definition}
              </p>
            </div>

            <div>
              <h3 className="font-heading text-xs font-bold tracking-wider text-primary uppercase">
                Mengapa Penting
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {activeSkill.whyItMatters}
              </p>
            </div>

            <div>
              <h3 className="font-heading text-xs font-bold tracking-wider text-primary uppercase">
                Contoh Tugas di Dunia Kerja
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-sm text-muted-foreground">
                {activeSkill.sampleTasks.map((task) => (
                  <li key={task}>• {task}</li>
                ))}
              </ul>
            </div>

            {/* Interactive Level Editor */}
            <div className="rounded-2xl border border-border bg-primary-soft/45 p-4">
              <div className="flex items-center justify-between">
                <span className="font-heading text-sm font-bold text-foreground">
                  Level Kamu Saat Ini
                </span>
                <Badge variant="soft">
                  Level {activeSkillCurrentLevel}:{" "}
                  {SKILL_LEVEL_DESCRIPTIONS[Math.round(activeSkillCurrentLevel)]?.label}
                </Badge>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={1}
                value={Math.round(activeSkillCurrentLevel)}
                aria-label={`Ubah level ${activeSkill.name}`}
                onChange={(e) =>
                  handleDetailLevelChange(
                    activeSkill.id,
                    Number(e.target.value)
                  )
                }
                className="mt-3 h-2 w-full cursor-pointer accent-primary"
              />
              <div className="mt-2 flex justify-between gap-1">
                {[0, 1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleDetailLevelChange(activeSkill.id, lvl)}
                    className={cn(
                      "min-h-[36px] flex-1 cursor-pointer rounded-lg text-xs font-semibold transition-colors",
                      Math.round(activeSkillCurrentLevel) === lvl
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface text-foreground hover:bg-primary-soft"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {
                  SKILL_LEVEL_DESCRIPTIONS[Math.round(activeSkillCurrentLevel)]
                    ?.description
                }
              </p>
            </div>

            {/* Related Courses */}
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 font-heading text-xs font-bold tracking-wider text-primary uppercase">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Kursus Terkait
              </h3>
              {activeSkillResources.length > 0 ? (
                <div className="space-y-2">
                  {activeSkillResources.map((res) => (
                    <Link
                      key={res.id}
                      href={`/belajar?roleId=${encodeURIComponent(selectedRoleId)}&q=${encodeURIComponent(res.title)}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/60 p-3 text-xs transition-colors hover:bg-primary-soft/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {res.title}
                        </p>
                        <p className="text-muted-foreground">
                          {res.provider} · {res.format} · {res.hours} jam
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
                  Belum ada kursus untuk skill ini di katalog saat ini.
                </p>
              )}
            </div>

            {/* Portfolio Evidence */}
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 font-heading text-xs font-bold tracking-wider text-primary uppercase">
                <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                Bukti Portofolio Tertaut
              </h3>
              {activeSkillPortfolio.length > 0 ? (
                <div className="space-y-2">
                  {activeSkillPortfolio.map((pf) => (
                    <Link
                      key={pf.id}
                      href={`/portofolio/${pf.id}`}
                      className="block rounded-xl border border-border bg-background/60 p-3 text-xs transition-colors hover:bg-primary-soft/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {pf.title}
                        </span>
                        <Badge variant="success">{pf.type}</Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-muted-foreground">
                        {pf.description}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
                  Belum ada bukti
                </p>
              )}
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}

export default function KompetensiPage() {
  return (
    <React.Suspense fallback={<PageSkeleton />}>
      <KompetensiContent />
    </React.Suspense>
  );
}
