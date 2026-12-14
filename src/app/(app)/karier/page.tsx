"use client";

import * as React from "react";
import {
  Activity as ActivityIcon,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  GripVertical,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { TrendLineChart, type TrendPoint } from "@/components/charts/trend-line-chart";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { ROLE_MAP, ROLES, SKILL_MAP } from "@/lib/data";
import { calculatePortfolioCompleteness, formatPortfolioSummaryText } from "@/lib/portfolio";
import { calculateGapAnalysis } from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";
import { cn, formatDateID } from "@/lib/utils";
import type { ActivityType, ApplicationStatus, CareerMilestone } from "@/types";

const APPLICATION_COLUMNS: ApplicationStatus[] = [
  "Disimpan",
  "Dilamar",
  "Tes/Assessment",
  "Wawancara",
  "Penawaran",
  "Ditolak",
];

const ACTIVITY_TYPES: Array<{ value: "Semua" | ActivityType; label: string }> = [
  { value: "Semua", label: "Semua" },
  { value: "analisis", label: "Analisis" },
  { value: "belajar", label: "Belajar" },
  { value: "portofolio", label: "Portofolio" },
  { value: "lamaran", label: "Lamaran" },
  { value: "goal", label: "Goal" },
];

export default function KarierPage() {
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const skills = useKarieraStore((s) => s.skills);
  const snapshots = useKarieraStore((s) => s.snapshots);
  const portfolio = useKarieraStore((s) => s.portfolio);
  const applications = useKarieraStore((s) => s.applications);
  const careerGoal = useKarieraStore((s) => s.careerGoal);
  const activities = useKarieraStore((s) => s.activities);
  const learningPaths = useKarieraStore((s) => s.learningPaths);
  const activeLearningPathId = useKarieraStore((s) => s.activeLearningPathId);

  const addMilestone = useKarieraStore((s) => s.addMilestone);
  const updateMilestone = useKarieraStore((s) => s.updateMilestone);
  const toggleMilestone = useKarieraStore((s) => s.toggleMilestone);
  const deleteMilestone = useKarieraStore((s) => s.deleteMilestone);
  const updateGoalDeadline = useKarieraStore((s) => s.updateGoalDeadline);
  const updateGoalRole = useKarieraStore((s) => s.updateGoalRole);
  const syncGoalMilestonesFromPath = useKarieraStore(
    (s) => s.syncGoalMilestonesFromPath
  );
  const updateApplicationStatus = useKarieraStore(
    (s) => s.updateApplicationStatus
  );
  const updateApplicationNotes = useKarieraStore(
    (s) => s.updateApplicationNotes
  );

  const [activeTab, setActiveTab] = React.useState("goal");
  const [activityFilter, setActivityFilter] = React.useState<
    "Semua" | ActivityType
  >("Semua");
  const [milestoneModalOpen, setMilestoneModalOpen] = React.useState(false);
  const [editingMilestone, setEditingMilestone] =
    React.useState<CareerMilestone | null>(null);
  const [msTitle, setMsTitle] = React.useState("");
  const [msDueDate, setMsDueDate] = React.useState("2027-02-15");

  const [draggedAppId, setDraggedAppId] = React.useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] =
    React.useState<ApplicationStatus | null>(null);
  const [notesDrafts, setNotesDrafts] = React.useState<Record<string, string>>(
    {}
  );

  const activeLearningPath = React.useMemo(() => {
    if (learningPaths.length === 0) return null;
    return (
      learningPaths.find((lp) => lp.id === activeLearningPathId) ??
      learningPaths[0]
    );
  }, [learningPaths, activeLearningPathId]);

  const targetRoleId = careerGoal?.roleId ?? user?.primaryRoleId ?? "R01";
  const targetRole = ROLE_MAP[targetRoleId] ?? ROLES[0];

  const analysis = React.useMemo(
    () =>
      calculateGapAnalysis({
        role: targetRole,
        userSkills: skills,
        skillMap: SKILL_MAP,
        portfolio,
      }),
    [targetRole, skills, portfolio]
  );

  const portfolioCompleteness = React.useMemo(
    () => calculatePortfolioCompleteness(portfolio),
    [portfolio]
  );

  const milestones = React.useMemo(
    () => careerGoal?.milestones ?? [],
    [careerGoal]
  );
  const doneMilestonesCount = milestones.filter((m) => m.done).length;
  const goalProgressPercent =
    milestones.length > 0
      ? Math.round((doneMilestonesCount / milestones.length) * 100)
      : 0;

  const trendData = React.useMemo<TrendPoint[]>(() => {
    const filtered = snapshots.filter((s) => s.roleId === targetRole.id);
    const source = filtered.length > 0 ? filtered : snapshots;
    if (source.length === 0) {
      return [{ label: "Saat ini", value: analysis.readinessScore }];
    }
    return source.map((s) => ({
      label: formatDateID(s.createdAt),
      value: s.readinessScore,
    }));
  }, [snapshots, targetRole.id, analysis.readinessScore]);

  const filteredActivities = React.useMemo(() => {
    if (activityFilter === "Semua") return activities;
    return activities.filter((act) => act.type === activityFilter);
  }, [activities, activityFilter]);

  const handleOpenAddMilestone = () => {
    setEditingMilestone(null);
    setMsTitle("");
    setMsDueDate("2027-02-15");
    setMilestoneModalOpen(true);
  };

  const handleOpenEditMilestone = (ms: CareerMilestone) => {
    setEditingMilestone(ms);
    setMsTitle(ms.title);
    setMsDueDate(ms.dueDate);
    setMilestoneModalOpen(true);
  };

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = msTitle.trim();
    if (!cleanTitle) return;

    if (editingMilestone) {
      updateMilestone(editingMilestone.id, {
        title: cleanTitle,
        dueDate: msDueDate,
      });
      toast({
        title: "Milestone diperbarui",
        description: cleanTitle,
        variant: "success",
      });
    } else {
      addMilestone({
        title: cleanTitle,
        dueDate: msDueDate,
        done: false,
      });
      toast({
        title: "Milestone ditambahkan",
        description: cleanTitle,
        variant: "success",
      });
    }
    setMilestoneModalOpen(false);
  };

  const handleGenerateFromPath = () => {
    if (!activeLearningPath) {
      toast({
        title: "Belum ada jalur belajar",
        description: "Susun jalur belajar terlebih dahulu di halaman Belajar.",
        variant: "warning",
      });
      return;
    }
    syncGoalMilestonesFromPath(activeLearningPath);
    toast({
      title: "Milestone diperbarui dari jalur belajar",
      description: `${activeLearningPath.items.length} milestone dibuat otomatis.`,
      variant: "success",
    });
  };

  const handleCopyCareerSummary = async () => {
    const portfolioSummary = formatPortfolioSummaryText({
      userName: user?.name,
      portfolio,
      skillMap: SKILL_MAP,
    });
    const careerHeader = [
      `Ringkasan Karier — ${user?.name ?? "Mahasiswa"}`,
      `Peran Target: ${targetRole.name} (Skor Kesiapan: ${analysis.readinessScore} - ${analysis.scoreLabel})`,
      `Progres Goal: ${goalProgressPercent}% (${doneMilestonesCount}/${milestones.length} milestone)`,
      `Total Lamaran Dilacak: ${applications.length}`,
      "",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(`${careerHeader}${portfolioSummary}`);
      toast({
        title: "Ringkasan karier disalin",
        description:
          "Memuat seluruh item portofolio dan daftar skill berbekas bukti terbaru.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Gagal menyalin ringkasan",
        description: "Izinkan akses clipboard pada browser.",
        variant: "warning",
      });
    }
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  const weeklyHours =
    activeLearningPath?.hoursPerWeek ?? user?.preferences.hoursPerWeek ?? 4;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs lg:flex-row lg:items-center lg:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Career Tracker
            </Badge>
            <Badge variant="outline">{targetRole.name}</Badge>
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Karier
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Kelola target karier, milestone belajar, kanban lamaran kerja, dan
            riwayat aktivitas dalam satu tempat.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleCopyCareerSummary}
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          Salin ringkasan karier
        </Button>
      </section>

      {/* Metrics & Charts Row */}
      <section className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle>Tren Skor Kesiapan</CardTitle>
            <CardDescription>
              Perkembangan kesiapan pada peran {targetRole.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrendLineChart data={trendData} valueLabel="Skor kesiapan" />
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                Skill Terpenuhi &amp; Bukti Portofolio
              </CardTitle>
              <CardDescription>
                Dihitung langsung dari profil skill dan portofolio terbaru
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="font-heading text-2xl font-extrabold text-primary">
                  {analysis.fulfilledCount} / {analysis.items.length} skill
                </span>
                <Badge variant="soft">Skor {analysis.readinessScore}</Badge>
              </div>
              <Progress
                value={
                  analysis.items.length > 0
                    ? Math.round(
                        (analysis.fulfilledCount / analysis.items.length) * 100
                      )
                    : 0
                }
              />
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-muted-foreground">
                  Bukti portofolio ({portfolioCompleteness.coveredSkillIds.length}):
                </span>
                {portfolioCompleteness.coveredSkillIds.length > 0 ? (
                  portfolioCompleteness.coveredSkillIds.map((skillId) => (
                    <Badge key={skillId} variant="success">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      {SKILL_MAP[skillId]?.name ?? skillId}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground">Belum ada</span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                Jam Belajar per Minggu
              </CardTitle>
              <CardDescription>
                Target waktu mingguan yang dialokasikan untuk menutup gap
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-heading text-2xl font-extrabold text-primary">
                  {weeklyHours} jam / minggu
                </span>
                <Badge variant="outline">
                  <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {activeLearningPath
                    ? `${activeLearningPath.totalHours} jam total`
                    : "Belum terjadwal"}
                </Badge>
              </div>
              <Progress value={Math.min(100, Math.round((weeklyHours / 16) * 100))} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Tabs: Goal, Lamaran, Aktivitas */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="goal">Goal</TabsTrigger>
          <TabsTrigger value="lamaran">
            Lamaran ({applications.length})
          </TabsTrigger>
          <TabsTrigger value="aktivitas">
            Aktivitas ({activities.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Goal */}
        <TabsContent value="goal">
          <Card>
            <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" aria-hidden="true" />
                  Goal &amp; Milestone Karier
                </CardTitle>
                <CardDescription>
                  Atur peran target, tenggat waktu, dan langkah pencapaian
                </CardDescription>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateFromPath}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Buat dari jalur belajar
                </Button>
                <Button type="button" onClick={handleOpenAddMilestone}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah milestone
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="goal-role">Peran target</Label>
                  <Select
                    id="goal-role"
                    value={targetRoleId}
                    onChange={(e) => {
                      updateGoalRole(e.target.value);
                      toast({
                        title: "Peran target goal diperbarui",
                        variant: "success",
                      });
                    }}
                  >
                    {ROLES.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="goal-deadline">Tenggat target</Label>
                  <Input
                    id="goal-deadline"
                    type="date"
                    value={careerGoal?.deadline ?? "2027-06-30"}
                    onChange={(e) => {
                      updateGoalDeadline(e.target.value);
                      toast({
                        title: "Tenggat goal diperbarui",
                        variant: "default",
                      });
                    }}
                  />
                </div>

                <div className="rounded-2xl border border-border bg-primary-soft/45 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      Progres Goal
                    </span>
                    <span className="font-heading text-base font-extrabold text-primary">
                      {goalProgressPercent}%
                    </span>
                  </div>
                  <Progress value={goalProgressPercent} className="mt-2" />
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {doneMilestonesCount} dari {milestones.length} milestone
                    selesai
                  </p>
                </div>
              </div>

              {milestones.length === 0 ? (
                <EmptyState
                  title="Belum ada milestone karier"
                  description="Tambahkan milestone manual atau buat otomatis dari jalur belajar aktifmu."
                  actionLabel="Tambah milestone"
                  onAction={handleOpenAddMilestone}
                />
              ) : (
                <div className="space-y-2.5">
                  {milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background/50 p-3.5 sm:flex-row sm:items-center"
                    >
                      <button
                        type="button"
                        onClick={() => toggleMilestone(ms.id)}
                        className="flex min-h-[44px] flex-1 cursor-pointer items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {ms.done ? (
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
                        <div>
                          <p
                            className={cn(
                              "text-sm font-semibold",
                              ms.done
                                ? "text-muted-foreground line-through"
                                : "text-foreground"
                            )}
                          >
                            {ms.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            Target: {formatDateID(ms.dueDate)}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleOpenEditMilestone(ms)}
                          aria-label={`Edit milestone ${ms.title}`}
                          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-primary-soft hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteMilestone(ms.id);
                            toast({
                              title: "Milestone dihapus",
                              variant: "default",
                            });
                          }}
                          aria-label={`Hapus milestone ${ms.title}`}
                          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Lamaran Kanban */}
        <TabsContent value="lamaran">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
                Pelacak Lamaran (Kanban 6 Tahap)
              </CardTitle>
              <CardDescription>
                Seret kartu antar kolom di desktop atau ubah status lewat
                dropdown pada setiap kartu
              </CardDescription>
            </CardHeader>

            <CardContent>
              {applications.length === 0 ? (
                <EmptyState
                  title="Belum ada lamaran yang dilacak"
                  description="Simpan atau lamar lowongan dari halaman Lowongan untuk melacak progres rekrutmen di sini."
                />
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {APPLICATION_COLUMNS.map((columnStatus) => {
                    const columnApps = applications.filter(
                      (app) => app.status === columnStatus
                    );
                    const isOver = dragOverColumn === columnStatus;

                    return (
                      <div
                        key={columnStatus}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverColumn(columnStatus);
                        }}
                        onDragLeave={() => {
                          if (dragOverColumn === columnStatus) {
                            setDragOverColumn(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedAppId) {
                            updateApplicationStatus(draggedAppId, columnStatus);
                            toast({
                              title: "Status lamaran diperbarui",
                              description: `Dipindahkan ke kolom ${columnStatus}.`,
                              variant: "success",
                            });
                          }
                          setDraggedAppId(null);
                          setDragOverColumn(null);
                        }}
                        className={cn(
                          "flex min-h-[180px] flex-col gap-3 rounded-2xl border p-3.5 transition-colors",
                          isOver
                            ? "border-primary bg-primary-soft/50"
                            : "border-border bg-background/50"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-heading text-sm font-bold text-foreground">
                            {columnStatus}
                          </h3>
                          <Badge variant="soft">{columnApps.length}</Badge>
                        </div>

                        {columnApps.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-border bg-surface/60 px-3 py-6 text-center text-xs text-muted-foreground">
                            Kosong
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {columnApps.map((app) => {
                              const noteVal =
                                notesDrafts[app.id] ?? app.notes ?? "";
                              return (
                                <div
                                  key={app.id}
                                  draggable
                                  onDragStart={(e) => {
                                    setDraggedAppId(app.id);
                                    e.dataTransfer.effectAllowed = "move";
                                  }}
                                  onDragEnd={() => {
                                    setDraggedAppId(null);
                                    setDragOverColumn(null);
                                  }}
                                  className="space-y-2.5 rounded-xl border border-border bg-surface p-3 shadow-2xs"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="truncate font-heading text-sm font-bold text-foreground">
                                        {app.position}
                                      </p>
                                      <p className="truncate text-xs text-muted-foreground">
                                        {app.company} ·{" "}
                                        {formatDateID(app.appliedAt)}
                                      </p>
                                    </div>
                                    <GripVertical
                                      className="hidden h-4 w-4 shrink-0 cursor-grab text-muted-foreground lg:block"
                                      aria-hidden="true"
                                    />
                                  </div>

                                  <Select
                                    aria-label={`Ubah status lamaran ${app.position}`}
                                    value={app.status}
                                    onChange={(e) => {
                                      const nextStatus =
                                        e.target.value as ApplicationStatus;
                                      updateApplicationStatus(
                                        app.id,
                                        nextStatus
                                      );
                                      toast({
                                        title: "Status lamaran diperbarui",
                                        description: `${app.company} → ${nextStatus}.`,
                                        variant: "success",
                                      });
                                    }}
                                  >
                                    {APPLICATION_COLUMNS.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </Select>

                                  <div className="space-y-1.5">
                                    <Textarea
                                      rows={2}
                                      value={noteVal}
                                      aria-label={`Catatan lamaran ${app.position}`}
                                      placeholder="Tambahkan catatan wawancara atau tindak lanjut..."
                                      onChange={(e) =>
                                        setNotesDrafts((prev) => ({
                                          ...prev,
                                          [app.id]: e.target.value,
                                        }))
                                      }
                                      onBlur={() => {
                                        if (noteVal !== app.notes) {
                                          updateApplicationNotes(
                                            app.id,
                                            noteVal
                                          );
                                          toast({
                                            title: "Catatan lamaran disimpan",
                                            variant: "default",
                                          });
                                        }
                                      }}
                                      className="min-h-[64px] text-xs"
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Aktivitas */}
        <TabsContent value="aktivitas">
          <Card>
            <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ActivityIcon
                    className="h-5 w-5 text-primary"
                    aria-hidden="true"
                  />
                  Riwayat Aktivitas
                </CardTitle>
                <CardDescription>
                  Catatan pembaruan analisis, pembelajaran, portofolio, lamaran,
                  dan goal
                </CardDescription>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ACTIVITY_TYPES.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setActivityFilter(opt.value)}
                    className={cn(
                      "min-h-[40px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                      activityFilter === opt.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-primary-soft"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent>
              {filteredActivities.length === 0 ? (
                <EmptyState
                  title="Belum ada aktivitas pada filter ini"
                  description="Coba pilih jenis aktivitas lain untuk melihat riwayat lengkapmu."
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredActivities.map((act) => (
                    <div
                      key={act.id}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-background/50 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="soft" className="capitalize">
                            {act.type}
                          </Badge>
                          <p className="font-semibold text-foreground text-sm">
                            {act.title}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {act.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatDateID(act.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add / Edit Milestone Dialog */}
      <Dialog open={milestoneModalOpen} onOpenChange={setMilestoneModalOpen}>
        <DialogContent onClose={() => setMilestoneModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editingMilestone ? "Edit Milestone" : "Tambah Milestone"}
            </DialogTitle>
            <DialogDescription>
              Tetapkan langkah konkret dan tanggal target pencapaian.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveMilestone} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ms-title">Judul milestone</Label>
              <Input
                id="ms-title"
                required
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="Contoh: Bangun 1 proyek React + TypeScript"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ms-due">Target selesai</Label>
              <Input
                id="ms-due"
                type="date"
                required
                value={msDueDate}
                onChange={(e) => setMsDueDate(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setMilestoneModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">Simpan milestone</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
