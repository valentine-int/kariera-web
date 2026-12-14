"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  FileText,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { AiBadge, PageSkeleton } from "@/components/layout/page-states";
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
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ROLE_MAP, ROLES, SKILL_MAP, SKILLS } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";
import { cn, SKILL_LEVEL_DESCRIPTIONS } from "@/lib/utils";
import type { UserSkillEntry } from "@/types";

const INTEREST_OPTIONS = [
  "Frontend Engineering",
  "Data & Analitik",
  "Desain UI/UX",
  "Riset Pengguna",
  "Pengembangan Produk",
  "Rekayasa Perangkat Lunak",
];

interface CvSuggestion {
  skillId: string;
  suggestedLevel: number;
  reason: string;
  status: "pending" | "accepted" | "rejected";
}

function simulateDeterministicCvExtract(file: File): CvSuggestion[] {
  const nameLower = file.name.toLowerCase();
  const sizeSeed = file.size % 10;

  const candidates: CvSuggestion[] = [];
  if (nameLower.includes("data") || nameLower.includes("analis")) {
    candidates.push(
      {
        skillId: "S09",
        suggestedLevel: 3,
        reason: `Terdeteksi kata kunci analitik pada berkas "${file.name}".`,
        status: "pending",
      },
      {
        skillId: "S11",
        suggestedLevel: 3,
        reason: "Keterampilan olah tabel sering muncul pada profil data entry-level.",
        status: "pending",
      },
      {
        skillId: "S12",
        suggestedLevel: 2,
        reason: "Direkomendasikan untuk pelaporan metrik visual.",
        status: "pending",
      }
    );
  } else if (nameLower.includes("ui") || nameLower.includes("ux") || nameLower.includes("desain")) {
    candidates.push(
      {
        skillId: "S13",
        suggestedLevel: 3,
        reason: `Terdeteksi kata kunci desain pada berkas "${file.name}".`,
        status: "pending",
      },
      {
        skillId: "S14",
        suggestedLevel: 2,
        reason: "Mendukung alur riset pengguna awal.",
        status: "pending",
      },
      {
        skillId: "S06",
        suggestedLevel: 3,
        reason: "Relevan dengan perancangan layar multi-perangkat.",
        status: "pending",
      }
    );
  } else {
    candidates.push(
      {
        skillId: "S01",
        suggestedLevel: sizeSeed >= 5 ? 3 : 2,
        reason: `Estimasi fondasi web dari profil berkas "${file.name}".`,
        status: "pending",
      },
      {
        skillId: "S02",
        suggestedLevel: 2,
        reason: "Sering menyertai proyek web mahasiswa informatika.",
        status: "pending",
      },
      {
        skillId: "S05",
        suggestedLevel: 2,
        reason: "Pengelolaan repositori proyek kuliah.",
        status: "pending",
      },
      {
        skillId: "S15",
        suggestedLevel: 3,
        reason: "Komunikasi proyek dan dokumentasi tim.",
        status: "pending",
      }
    );
  }

  return candidates;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const isAuthenticated = useKarieraStore((s) => s.isAuthenticated);
  const draft = useKarieraStore((s) => s.onboardingDraft);
  const hydrate = useKarieraStore((s) => s.hydrate);
  const updateOnboardingDraft = useKarieraStore((s) => s.updateOnboardingDraft);
  const completeOnboarding = useKarieraStore((s) => s.completeOnboarding);
  const runAndSaveAnalysis = useKarieraStore((s) => s.runAndSaveAnalysis);

  const [stepError, setStepError] = React.useState<string | null>(null);
  const [showAllSkills, setShowAllSkills] = React.useState(false);
  const [cvLoading, setCvLoading] = React.useState(false);
  const [cvSuggestions, setCvSuggestions] = React.useState<CvSuggestion[]>([]);
  const [cvError, setCvError] = React.useState<string | null>(null);
  const nameInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!hasHydrated) {
      hydrate();
    }
  }, [hasHydrated, hydrate]);

  React.useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/masuk");
    }
  }, [hasHydrated, isAuthenticated, router]);

  const activeSkills = React.useMemo(() => {
    const primaryRole = ROLE_MAP[draft.primaryRoleId] ?? ROLES[0];
    const roleSkillIds = new Set(primaryRole.requirements.map((r) => r.skillId));
    if (showAllSkills) return SKILLS;
    const prioritized = SKILLS.filter((s) => roleSkillIds.has(s.id));
    return prioritized.length > 0 ? prioritized : SKILLS;
  }, [draft.primaryRoleId, showAllSkills]);

  const filledSkillCount = React.useMemo(
    () => Object.keys(draft.skills).length,
    [draft.skills]
  );

  const previewAnalysis = React.useMemo(() => {
    const primaryRole = ROLE_MAP[draft.primaryRoleId] ?? ROLES[0];
    const now = new Date().toISOString();
    const mappedSkills: Record<string, UserSkillEntry> = {};
    for (const [skillId, level] of Object.entries(draft.skills)) {
      mappedSkills[skillId] = { skillId, selfLevel: level, updatedAt: now };
    }
    return calculateGapAnalysis({
      role: primaryRole,
      userSkills: mappedSkills,
      skillMap: SKILL_MAP,
    });
  }, [draft.primaryRoleId, draft.skills]);

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <PageSkeleton />
      </div>
    );
  }

  const progressPercent = (draft.step / 4) * 100;

  const handleNextStep = () => {
    setStepError(null);

    if (draft.step === 1) {
      if (!draft.name.trim()) {
        setStepError("Nama wajib diisi");
        nameInputRef.current?.focus();
        return;
      }
      updateOnboardingDraft({ step: 2 });
      return;
    }

    if (draft.step === 2) {
      if (draft.targetRoleIds.length === 0) {
        setStepError("Pilih minimal 1 peran target untuk melanjutkan.");
        return;
      }
      updateOnboardingDraft({ step: 3 });
      return;
    }

    if (draft.step === 3) {
      if (filledSkillCount < 5) {
        setStepError(
          `Isi minimal 5 skill terlebih dahulu (${filledSkillCount}/5 terisi).`
        );
        return;
      }
      updateOnboardingDraft({ step: 4 });
    }
  };

  const handleBackStep = () => {
    setStepError(null);
    if (draft.step > 1) {
      updateOnboardingDraft({ step: (draft.step - 1) as 1 | 2 | 3 | 4 });
    }
  };

  const toggleInterest = (interest: string) => {
    const exists = draft.interests.includes(interest);
    updateOnboardingDraft({
      interests: exists
        ? draft.interests.filter((i) => i !== interest)
        : [...draft.interests, interest],
    });
  };

  const toggleTargetRole = (roleId: string) => {
    const exists = draft.targetRoleIds.includes(roleId);
    let nextIds: string[];

    if (exists) {
      nextIds = draft.targetRoleIds.filter((id) => id !== roleId);
    } else {
      if (draft.targetRoleIds.length >= 3) {
        setStepError("Maksimal 3 peran target dapat dipilih.");
        return;
      }
      nextIds = [...draft.targetRoleIds, roleId];
    }

    const nextPrimary = nextIds.includes(draft.primaryRoleId)
      ? draft.primaryRoleId
      : nextIds[0] ?? "";

    setStepError(null);
    updateOnboardingDraft({
      targetRoleIds: nextIds,
      primaryRoleId: nextPrimary,
    });
  };

  const handleSkillChange = (skillId: string, level: number) => {
    setStepError(null);
    updateOnboardingDraft({
      skills: {
        ...draft.skills,
        [skillId]: level,
      },
    });
  };

  const handleCvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCvError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setCvError("Unggah berkas dalam format PDF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCvError("Ukuran berkas maksimal 5 MB.");
      return;
    }

    updateOnboardingDraft({ cvFileName: file.name });
    setCvLoading(true);
    window.setTimeout(() => {
      setCvSuggestions(simulateDeterministicCvExtract(file));
      setCvLoading(false);
    }, 950);
  };

  const handleCvSuggestionAction = (
    skillId: string,
    action: "accepted" | "rejected",
    level: number
  ) => {
    setCvSuggestions((prev) =>
      prev.map((item) =>
        item.skillId === skillId ? { ...item, status: action } : item
      )
    );
    if (action === "accepted") {
      handleSkillChange(skillId, level);
    }
  };

  const handleFinish = () => {
    completeOnboarding();
    const targetRoleId = draft.primaryRoleId || draft.targetRoleIds[0] || "R01";
    const topGap = previewAnalysis.items.find((i) => i.gap > 0);
    const summary = topGap
      ? `Skor kesiapan awal untuk ${previewAnalysis.roleName} adalah ${previewAnalysis.readinessScore} (${previewAnalysis.scoreLabel}). Fokus utama dimulai dari ${topGap.skillName} (level ${topGap.currentLevel} dari target ${topGap.requiredLevel}).`
      : `Seluruh kompetensi untuk peran ${previewAnalysis.roleName} sudah memenuhi standar (${previewAnalysis.readinessScore}).`;

    runAndSaveAnalysis(targetRoleId, summary);

    toast({
      title: "Profil onboarding tersimpan",
      description: `Skor kesiapan awal kamu: ${previewAnalysis.readinessScore} (${previewAnalysis.scoreLabel}).`,
      variant: "success",
    });

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-extrabold text-primary">
              Kariera
            </span>
          </Link>
          <span className="text-xs font-semibold text-muted-foreground sm:text-sm">
            Langkah {draft.step} dari 4
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 space-y-2">
          <Progress value={progressPercent} />
          <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold sm:text-xs">
            {[
              { n: 1, label: "Data Diri" },
              { n: 2, label: "Peran Target" },
              { n: 3, label: "Nilai Skill" },
              { n: 4, label: "Review" },
            ].map((item) => (
              <span
                key={item.n}
                className={cn(
                  draft.step >= item.n ? "text-primary" : "text-muted-foreground"
                )}
              >
                {item.n}. {item.label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl sm:text-2xl">
                  {draft.step === 1 && "Kenalan dulu, yuk"}
                  {draft.step === 2 && "Karier apa yang ingin kamu tuju?"}
                  {draft.step === 3 && "Nilai kemampuanmu saat ini (0–5)"}
                  {draft.step === 4 && "Cek kembali profilmu sebelum mulai"}
                </CardTitle>
                <CardDescription>
                  {draft.step === 1 &&
                    "Isianmu tersimpan otomatis di browser, jadi aman kalau halaman dimuat ulang."}
                  {draft.step === 2 &&
                    "Pilih 1 sampai 3 peran yang kamu minati, lalu tandai satu sebagai tujuan utama."}
                  {draft.step === 3 &&
                    "Nilai minimal 5 kemampuan, atau unggah CV PDF (simulasi) untuk mengisi lebih cepat."}
                  {draft.step === 4 &&
                    "Pastikan data diri dan level awalmu sudah pas sebelum masuk ke halaman utama."}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {stepError ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
                  >
                    {stepError}
                  </div>
                ) : null}

                {/* Step 1 */}
                {draft.step === 1 ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="onb-name">Nama lengkap *</Label>
                      <Input
                        ref={nameInputRef}
                        id="onb-name"
                        value={draft.name}
                        onChange={(e) => {
                          setStepError(null);
                          updateOnboardingDraft({ name: e.target.value });
                        }}
                        placeholder="Contoh: Rani Puspita"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="onb-univ">Perguruan tinggi</Label>
                        <Input
                          id="onb-univ"
                          value={draft.university}
                          onChange={(e) =>
                            updateOnboardingDraft({ university: e.target.value })
                          }
                          placeholder="Contoh: UPNVJ"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="onb-major">Program studi / Jurusan</Label>
                        <Input
                          id="onb-major"
                          value={draft.major}
                          onChange={(e) =>
                            updateOnboardingDraft({ major: e.target.value })
                          }
                          placeholder="Contoh: S1 Informatika"
                        />
                      </div>
                    </div>

                    <div className="max-w-xs space-y-1.5">
                      <Label htmlFor="onb-semester">Semester saat ini</Label>
                      <Select
                        id="onb-semester"
                        value={String(draft.semester)}
                        onChange={(e) =>
                          updateOnboardingDraft({
                            semester: Number(e.target.value),
                          })
                        }
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((sem) => (
                          <option key={sem} value={sem}>
                            Semester {sem}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                ) : null}

                {/* Step 2 */}
                {draft.step === 2 ? (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label>Minat bidang (opsional)</Label>
                      <div className="flex flex-wrap gap-2">
                        {INTEREST_OPTIONS.map((interest) => {
                          const active = draft.interests.includes(interest);
                          return (
                            <button
                              key={interest}
                              type="button"
                              onClick={() => toggleInterest(interest)}
                              aria-pressed={active}
                              className={cn(
                                "min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                active
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-surface text-foreground hover:bg-primary-soft/60"
                              )}
                            >
                              {interest}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label>Pilih 1–3 peran target</Label>
                      <div className="grid gap-3">
                        {ROLES.map((role) => {
                          const selected = draft.targetRoleIds.includes(role.id);
                          const isPrimary = draft.primaryRoleId === role.id;
                          return (
                            <div
                              key={role.id}
                              className={cn(
                                "rounded-2xl border p-4 transition-colors",
                                selected
                                  ? "border-primary bg-primary-soft/45"
                                  : "border-border bg-surface"
                              )}
                            >
                              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <button
                                  type="button"
                                  onClick={() => toggleTargetRole(role.id)}
                                  className="flex min-h-[44px] flex-1 cursor-pointer items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <span
                                    className={cn(
                                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                                      selected
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-input bg-surface"
                                    )}
                                  >
                                    {selected ? <Check className="h-3.5 w-3.5" /> : null}
                                  </span>
                                  <span>
                                    <span className="block font-heading text-sm font-bold text-foreground">
                                      {role.name}
                                    </span>
                                    <span className="mt-0.5 block text-xs text-muted-foreground">
                                      {role.description}
                                    </span>
                                  </span>
                                </button>

                                {selected ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={isPrimary ? "default" : "outline"}
                                    onClick={() =>
                                      updateOnboardingDraft({
                                        primaryRoleId: role.id,
                                      })
                                    }
                                  >
                                    {isPrimary ? "Peran Utama" : "Jadikan Utama"}
                                  </Button>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Step 3 */}
                {draft.step === 3 ? (
                  <div className="space-y-6">
                    {/* Optional CV Upload Simulation */}
                    <div className="rounded-2xl border border-dashed border-primary/40 bg-primary-soft/35 p-4">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-foreground">
                              Unggah CV PDF (Opsional, Simulasi)
                            </span>
                            <AiBadge />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Ekstrak saran skill awal secara deterministik tanpa
                            mengirim berkas ke server.
                          </p>
                        </div>

                        <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-primary shadow-xs hover:bg-primary-soft">
                          <Upload className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {draft.cvFileName ? "Ganti PDF" : "Pilih File PDF"}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={handleCvUpload}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {cvError ? (
                        <p className="mt-2 text-xs font-semibold text-danger">
                          {cvError}
                        </p>
                      ) : null}

                      {draft.cvFileName ? (
                        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-foreground">
                          <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>Berkas: {draft.cvFileName}</span>
                        </div>
                      ) : null}

                      {cvLoading ? (
                        <div className="mt-3 space-y-2 rounded-xl bg-surface p-3">
                          <p className="text-xs font-semibold text-primary">
                            Menyusun analisis...
                          </p>
                          <Skeleton className="h-10 w-full" />
                          <Skeleton className="h-10 w-full" />
                        </div>
                      ) : null}

                      {!cvLoading && cvSuggestions.length > 0 ? (
                        <div className="mt-3 space-y-2 rounded-xl border border-border bg-surface p-3">
                          <p className="text-xs font-bold text-foreground">
                            Saran skill dari berkas CV (terima atau tolak per item):
                          </p>
                          {cvSuggestions.map((item) => {
                            const skill = SKILL_MAP[item.skillId];
                            return (
                              <div
                                key={item.skillId}
                                className="flex flex-col justify-between gap-2 rounded-xl border border-border p-2.5 sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-foreground">
                                    {skill?.name ?? item.skillId} — Level{" "}
                                    {item.suggestedLevel}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground">
                                    {item.reason}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                  {item.status === "pending" ? (
                                    <>
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={() =>
                                          handleCvSuggestionAction(
                                            item.skillId,
                                            "accepted",
                                            item.suggestedLevel
                                          )
                                        }
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                        Terima
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          handleCvSuggestionAction(
                                            item.skillId,
                                            "rejected",
                                            item.suggestedLevel
                                          )
                                        }
                                      >
                                        <X className="h-3.5 w-3.5" />
                                        Tolak
                                      </Button>
                                    </>
                                  ) : (
                                    <Badge
                                      variant={
                                        item.status === "accepted"
                                          ? "success"
                                          : "muted"
                                      }
                                    >
                                      {item.status === "accepted"
                                        ? "Diterima"
                                        : "Ditolak"}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>

                    {/* Skill Sliders */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={filledSkillCount >= 5 ? "success" : "warning"}>
                        {filledSkillCount} / 5 skill minimal terisi
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setShowAllSkills((prev) => !prev)}
                      >
                        {showAllSkills
                          ? "Tampilkan skill peran target"
                          : "Lihat semua 17 skill"}
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {activeSkills.map((skill) => {
                        const isSet = Object.prototype.hasOwnProperty.call(
                          draft.skills,
                          skill.id
                        );
                        const level = draft.skills[skill.id] ?? 0;
                        const levelInfo = SKILL_LEVEL_DESCRIPTIONS[level];

                        return (
                          <div
                            key={skill.id}
                            className="rounded-2xl border border-border bg-background/50 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-heading text-sm font-bold text-foreground">
                                  {skill.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {skill.category} · {skill.definition}
                                </p>
                              </div>
                              <Badge variant={isSet ? "soft" : "outline"}>
                                {isSet
                                  ? `Level ${level}: ${levelInfo.label}`
                                  : "Belum dinilai"}
                              </Badge>
                            </div>

                            <div className="mt-3 space-y-1.5">
                              <input
                                type="range"
                                min={0}
                                max={5}
                                step={1}
                                value={level}
                                aria-label={`Level skill ${skill.name}`}
                                onChange={(e) =>
                                  handleSkillChange(
                                    skill.id,
                                    Number(e.target.value)
                                  )
                                }
                                className="h-2 w-full cursor-pointer accent-primary"
                              />
                              <div className="flex justify-between text-[11px] text-muted-foreground">
                                {[0, 1, 2, 3, 4, 5].map((num) => (
                                  <button
                                    key={num}
                                    type="button"
                                    onClick={() => handleSkillChange(skill.id, num)}
                                    className={cn(
                                      "min-h-[32px] min-w-[32px] cursor-pointer rounded-lg px-1.5 font-semibold",
                                      isSet && level === num
                                        ? "bg-primary text-primary-foreground"
                                        : "hover:bg-primary-soft"
                                    )}
                                  >
                                    {num}
                                  </button>
                                ))}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {levelInfo.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Step 4 */}
                {draft.step === 4 ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-border bg-background/50 p-4 space-y-2 text-sm">
                      <p className="font-heading font-bold text-foreground">
                        Ringkasan Data Diri
                      </p>
                      <p>
                        <span className="text-muted-foreground">Nama:</span>{" "}
                        <strong>{draft.name}</strong>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Kampus & Jurusan:</span>{" "}
                        <strong>
                          {draft.university || "Belum diisi"} —{" "}
                          {draft.major || "Belum diisi"} (Semester{" "}
                          {draft.semester})
                        </strong>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Peran Utama:</span>{" "}
                        <strong className="text-primary">
                          {ROLE_MAP[draft.primaryRoleId]?.name ?? "Frontend Developer"}
                        </strong>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-background/50 p-4">
                      <p className="mb-3 font-heading text-sm font-bold text-foreground">
                        Skill yang Dinilai ({filledSkillCount})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(draft.skills).map(([skillId, level]) => (
                          <Badge key={skillId} variant="soft">
                            {SKILL_MAP[skillId]?.name ?? skillId}: Level {level}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Wizard Footer Navigation */}
                <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">
                  {draft.step > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBackStep}
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Kembali
                    </Button>
                  ) : (
                    <div />
                  )}

                  {draft.step < 4 ? (
                    <Button type="button" onClick={handleNextStep}>
                      Lanjut
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button type="button" onClick={handleFinish}>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Simpan & Buka Dashboard
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Preview Column */}
          <div className="lg:col-span-4">
            <Card className="sticky top-6">
              <CardHeader>
                <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Pratinjau Kesiapan Sementara
                </div>
                <CardTitle>{previewAnalysis.roleName}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl border border-border bg-primary-soft/50 p-4 text-center">
                  <p className="font-heading text-4xl font-extrabold text-primary">
                    {previewAnalysis.readinessScore}
                  </p>
                  <Badge variant="soft" className="mt-1">
                    {previewAnalysis.scoreLabel}
                  </Badge>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {previewAnalysis.fulfilledCount} dari{" "}
                    {previewAnalysis.items.length} skill memenuhi standar
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="font-semibold text-foreground">
                    Top gap sementara:
                  </p>
                  {previewAnalysis.items.slice(0, 3).map((item) => (
                    <div
                      key={item.skillId}
                      className="flex items-center justify-between rounded-xl border border-border px-3 py-2"
                    >
                      <span className="truncate font-medium">
                        {item.skillName}
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {item.currentLevel} / {item.requiredLevel}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
