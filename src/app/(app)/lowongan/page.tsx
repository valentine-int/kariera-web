"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Filter,
  LayoutGrid,
  Search,
  Sparkles,
  Table2,
  X,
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
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { JOBS, RESOURCES, ROLE_MAP, ROLES, SKILL_MAP } from "@/lib/data";
import { matchAllJobs } from "@/lib/matching";
import { useKarieraStore } from "@/lib/store";
import { cn, formatSalaryMillions } from "@/lib/utils";
import type { JobMatchResult, JobType, WorkMode } from "@/types";

function MatchRing({ score }: { score: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center"
      aria-label={`Skor kecocokan ${score} persen`}
    >
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-primary-soft"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={score >= 70 ? "text-success" : score >= 40 ? "text-primary" : "text-warning"}
        />
      </svg>
      <span className="absolute font-heading text-xs font-extrabold text-foreground">
        {score}%
      </span>
    </div>
  );
}

function LowonganContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const skills = useKarieraStore((s) => s.skills);
  const savedJobIds = useKarieraStore((s) => s.savedJobIds);
  const applications = useKarieraStore((s) => s.applications);
  const toggleSavedJob = useKarieraStore((s) => s.toggleSavedJob);
  const applyToJob = useKarieraStore((s) => s.applyToJob);

  const [viewMode, setViewMode] = React.useState<"kartu" | "tabel">("kartu");
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);
  const [appliedDialogMatch, setAppliedDialogMatch] =
    React.useState<JobMatchResult | null>(null);

  // Read filters directly from URL query string
  const q = searchParams.get("q") ?? "";
  const roleFilter = searchParams.get("roleId") ?? "Semua";
  const locationFilter = searchParams.get("lokasi") ?? "Semua";
  const workModeFilter =
    (searchParams.get("mode") as "Semua" | WorkMode | null) ?? "Semua";
  const typeFilter =
    (searchParams.get("tipe") as "Semua" | JobType | null) ?? "Semua";
  const minSalaryFilter = Number(searchParams.get("gajiMin") ?? "0") || 0;
  const minScoreFilter = Number(searchParams.get("skorMin") ?? "0") || 0;

  const updateQueryParam = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "Semua" || val === "0") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearAllFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const allMatches = React.useMemo(
    () =>
      matchAllJobs({
        jobs: JOBS,
        userSkills: skills,
        skillMap: SKILL_MAP,
        resources: RESOURCES,
      }),
    [skills]
  );

  const locations = React.useMemo(
    () => Array.from(new Set(JOBS.map((j) => j.location))).sort(),
    []
  );

  const filteredMatches = React.useMemo(() => {
    const queryLower = q.trim().toLowerCase();
    return allMatches.filter((m) => {
      const { job } = m;
      if (roleFilter !== "Semua" && job.roleId !== roleFilter) return false;
      if (locationFilter !== "Semua" && job.location !== locationFilter) {
        return false;
      }
      if (workModeFilter !== "Semua" && job.workMode !== workModeFilter) {
        return false;
      }
      if (typeFilter !== "Semua" && job.type !== typeFilter) return false;
      if (minSalaryFilter > 0 && job.salaryMaxMillion < minSalaryFilter) {
        return false;
      }
      if (minScoreFilter > 0 && m.matchScore < minScoreFilter) return false;
      if (queryLower) {
        const matchesText =
          job.title.toLowerCase().includes(queryLower) ||
          job.company.toLowerCase().includes(queryLower) ||
          job.description.toLowerCase().includes(queryLower);
        if (!matchesText) return false;
      }
      return true;
    });
  }, [
    allMatches,
    q,
    roleFilter,
    locationFilter,
    workModeFilter,
    typeFilter,
    minSalaryFilter,
    minScoreFilter,
  ]);

  const nearMatches = React.useMemo(
    () => allMatches.filter((m) => m.isNearMatch && m.job.status === "buka"),
    [allMatches]
  );

  const appliedJobIds = React.useMemo(
    () =>
      new Set(
        applications
          .filter((app) => app.status !== "Disimpan")
          .map((app) => app.jobId)
      ),
    [applications]
  );

  const hasActiveFilters =
    Boolean(q.trim()) ||
    roleFilter !== "Semua" ||
    locationFilter !== "Semua" ||
    workModeFilter !== "Semua" ||
    typeFilter !== "Semua" ||
    minSalaryFilter > 0 ||
    minScoreFilter > 0;

  const handleApply = (match: JobMatchResult) => {
    if (match.job.status === "tutup" || appliedJobIds.has(match.job.id)) return;
    const ok = applyToJob(match.job.id);
    if (ok) {
      setAppliedDialogMatch(match);
      toast({
        title: "Lamaran dicatat",
        description: `${match.job.title} di ${match.job.company} masuk ke Career Tracker (Dilamar).`,
        variant: "success",
      });
    }
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  const filterFormContent = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div className="space-y-1">
        <Label htmlFor="filter-q" className="text-xs">
          Pencarian
        </Label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="filter-q"
            type="search"
            value={q}
            onChange={(e) => updateQueryParam({ q: e.target.value })}
            placeholder="Cari posisi atau perusahaan..."
            className="pl-9"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="filter-role" className="text-xs">
          Bidang / Peran
        </Label>
        <Select
          id="filter-role"
          value={roleFilter}
          onChange={(e) => updateQueryParam({ roleId: e.target.value })}
        >
          <option value="Semua">Semua Bidang</option>
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="filter-location" className="text-xs">
          Lokasi
        </Label>
        <Select
          id="filter-location"
          value={locationFilter}
          onChange={(e) => updateQueryParam({ lokasi: e.target.value })}
        >
          <option value="Semua">Semua Lokasi</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="filter-mode" className="text-xs">
          Mode Kerja
        </Label>
        <Select
          id="filter-mode"
          value={workModeFilter}
          onChange={(e) => updateQueryParam({ mode: e.target.value })}
        >
          <option value="Semua">Semua Mode</option>
          <option value="WFO">WFO</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Remote">Remote</option>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="filter-type" className="text-xs">
          Tipe Pekerjaan
        </Label>
        <Select
          id="filter-type"
          value={typeFilter}
          onChange={(e) => updateQueryParam({ tipe: e.target.value })}
        >
          <option value="Semua">Semua Tipe</option>
          <option value="Full time">Full time</option>
          <option value="Magang">Magang</option>
          <option value="Kontrak">Kontrak</option>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label htmlFor="filter-salary" className="text-xs">
            Gaji min.
          </Label>
          <Select
            id="filter-salary"
            value={String(minSalaryFilter)}
            onChange={(e) => updateQueryParam({ gajiMin: e.target.value })}
          >
            <option value="0">Semua</option>
            <option value="3">≥ Rp3 jt</option>
            <option value="5">≥ Rp5 jt</option>
            <option value="7">≥ Rp7 jt</option>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="filter-score" className="text-xs">
            Skor min.
          </Label>
          <Select
            id="filter-score"
            value={String(minScoreFilter)}
            onChange={(e) => updateQueryParam({ skorMin: e.target.value })}
          >
            <option value="0">Semua</option>
            <option value="40">≥ 40%</option>
            <option value="60">≥ 60%</option>
            <option value="80">≥ 80%</option>
          </Select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs lg:flex-row lg:items-center lg:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              Job Matching
            </Badge>
            <Badge variant="outline">
              Menampilkan {filteredMatches.length} dari {JOBS.length} lowongan
            </Badge>
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Lowongan Kerja &amp; Magang
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Diurutkan otomatis dari skor kecocokan tertinggi terhadap profil
            skill kamu saat ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden"
          >
            <Filter className="h-4 w-4" aria-hidden="true" />
            Filter
          </Button>

          <div className="inline-flex rounded-xl border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => setViewMode("kartu")}
              aria-label="Tampilan kartu"
              className={cn(
                "inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold",
                viewMode === "kartu"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-muted-foreground"
              )}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              Kartu
            </button>
            <button
              type="button"
              onClick={() => setViewMode("tabel")}
              aria-label="Tampilan tabel"
              className={cn(
                "inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold",
                viewMode === "tabel"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-muted-foreground"
              )}
            >
              <Table2 className="h-4 w-4" aria-hidden="true" />
              Tabel
            </button>
          </div>
        </div>
      </section>

      {/* Desktop Filter Panel */}
      <Card className="hidden lg:block">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base">Filter Lowongan</CardTitle>
            <CardDescription>
              Filter tersimpan di URL sehingga dapat dibagikan atau dimuat ulang
            </CardDescription>
          </div>
          {hasActiveFilters ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={clearAllFilters}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Hapus filter
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>{filterFormContent}</CardContent>
      </Card>

      {/* Mobile active filter clear bar */}
      {hasActiveFilters ? (
        <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-2.5 text-xs lg:hidden">
          <span className="font-medium text-foreground">
            Filter aktif ({filteredMatches.length} hasil)
          </span>
          <button
            type="button"
            onClick={clearAllFilters}
            className="min-h-[36px] font-semibold text-primary hover:underline"
          >
            Hapus filter
          </button>
        </div>
      ) : null}

      {/* Main Job List (Cards or Table) */}
      {filteredMatches.length === 0 ? (
        <EmptyState
          title="Tidak ada lowongan yang cocok dengan filter"
          description="Coba ubah kata kunci pencarian atau hapus beberapa filter untuk melihat lowongan lainnya."
          actionLabel="Hapus filter"
          onAction={clearAllFilters}
        />
      ) : viewMode === "kartu" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredMatches.map((match) => {
            const { job } = match;
            const isSaved = savedJobIds.includes(job.id);
            const isApplied = appliedJobIds.has(job.id);
            const isClosed = job.status === "tutup";
            const salaryText = formatSalaryMillions(
              job.salaryMinMillion,
              job.salaryMaxMillion
            );

            return (
              <Card key={job.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="soft">
                          {ROLE_MAP[job.roleId]?.name ?? job.roleId}
                        </Badge>
                        {isClosed ? (
                          <Badge variant="danger">Ditutup</Badge>
                        ) : null}
                      </div>
                      <CardTitle className="text-lg">
                        <Link
                          href={`/lowongan/${job.id}`}
                          className="hover:text-primary hover:underline"
                        >
                          {job.title}
                        </Link>
                      </CardTitle>
                      <CardDescription>{job.company}</CardDescription>
                    </div>

                    <MatchRing score={match.matchScore} />
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 text-xs">
                    <Badge variant="outline">{job.location}</Badge>
                    <Badge variant="outline">{job.workMode}</Badge>
                    <Badge variant="outline">{job.type}</Badge>
                    <Badge variant="outline">{job.level}</Badge>
                  </div>

                  {salaryText ? (
                    <p className="text-xs font-semibold text-foreground">
                      {salaryText}{" "}
                      <span className="font-normal text-muted-foreground">
                        / bulan
                      </span>
                    </p>
                  ) : null}

                  {match.matchScore < 40 ? (
                    <p className="rounded-xl border border-warning/30 bg-warning-soft/45 px-3 py-2 text-xs text-warning">
                      Banyak persyaratan belum terpenuhi, pertimbangkan
                      menyiapkan skill prioritas dulu
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        toggleSavedJob(job.id);
                        toast({
                          title: isSaved
                            ? "Lowongan dihapus dari simpanan"
                            : "Lowongan disimpan",
                          variant: "default",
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
                      onClick={() => handleApply(match)}
                    >
                      {isClosed
                        ? "Ditutup"
                        : isApplied
                          ? "Sudah dilamar"
                          : "Lamar"}
                    </Button>

                    <Link
                      href={`/lowongan/${job.id}`}
                      className="ml-auto inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-primary hover:underline"
                    >
                      Detail
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                  <th className="px-4 py-3">Posisi &amp; Perusahaan</th>
                  <th className="px-3 py-3">Kecocokan</th>
                  <th className="px-3 py-3">Lokasi / Mode</th>
                  <th className="px-3 py-3">Tipe &amp; Gaji</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredMatches.map((match) => {
                  const { job } = match;
                  const isApplied = appliedJobIds.has(job.id);
                  const isClosed = job.status === "tutup";
                  const salaryText = formatSalaryMillions(
                    job.salaryMinMillion,
                    job.salaryMaxMillion
                  );
                  return (
                    <tr key={job.id} className="hover:bg-primary-soft/30">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/lowongan/${job.id}`}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {job.company}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge
                          variant={match.matchScore >= 70 ? "success" : "soft"}
                        >
                          {match.matchScore}%
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 text-xs text-muted-foreground">
                        {job.location} · {job.workMode}
                      </td>
                      <td className="px-3 py-3.5 text-xs">
                        <p className="font-medium text-foreground">{job.type}</p>
                        {salaryText ? (
                          <p className="text-muted-foreground">{salaryText}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={isClosed || isApplied}
                            onClick={() => handleApply(match)}
                          >
                            {isClosed
                              ? "Ditutup"
                              : isApplied
                                ? "Sudah dilamar"
                                : "Lamar"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Near Match Section ("Hampir cocok") */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
            Hampir cocok
          </CardTitle>
          <CardDescription>
            Lowongan yang hanya membutuhkan peningkatan 1–2 skill beserta
            estimasi jam belajar dari katalog kursus
          </CardDescription>
        </CardHeader>
        <CardContent>
          {nearMatches.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Belum ada lowongan dengan kategori 1–2 skill kurang untuk profil
              saat ini.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {nearMatches.map((match) => (
                <div
                  key={match.job.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/lowongan/${match.job.id}`}
                        className="font-heading text-sm font-bold text-foreground hover:text-primary hover:underline"
                      >
                        {match.job.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {match.job.company} · Kecocokan {match.matchScore}%
                      </p>
                    </div>
                    <Badge variant="soft">
                      <Clock className="h-3 w-3" aria-hidden="true" />~
                      {match.estimatedCatchUpHours} jam kejar
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">
                      Perlu ditingkatkan:
                    </span>
                    {match.missingSkills.map((s) => (
                      <Badge key={s.skillId} variant="warning">
                        {s.skillName} ({s.userLevel} → {s.requiredLevel})
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mobile Bottom Sheet for Filters */}
      <Sheet
        open={mobileFilterOpen}
        onOpenChange={setMobileFilterOpen}
        side="bottom"
        title="Filter Lowongan"
        description="Sesuaikan kriteria pencarian lowongan"
      >
        <div className="space-y-4">
          {filterFormContent}
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => {
                clearAllFilters();
                setMobileFilterOpen(false);
              }}
            >
              Hapus filter
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={() => setMobileFilterOpen(false)}
            >
              Terapkan ({filteredMatches.length})
            </Button>
          </div>
        </div>
      </Sheet>

      {/* Post-Apply Priority Skills Dialog */}
      <Dialog
        open={Boolean(appliedDialogMatch)}
        onOpenChange={(open) => {
          if (!open) setAppliedDialogMatch(null);
        }}
      >
        <DialogContent onClose={() => setAppliedDialogMatch(null)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
              Lamaran Berhasil Dicatat
            </DialogTitle>
            <DialogDescription>
              Lamaran untuk{" "}
              <strong className="text-foreground">
                {appliedDialogMatch?.job.title}
              </strong>{" "}
              di {appliedDialogMatch?.job.company} telah masuk ke Career Tracker
              dengan status Dilamar.
            </DialogDescription>
          </DialogHeader>

          {appliedDialogMatch ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-foreground">
                3 Skill Prioritas untuk Persiapan:
              </p>
              {appliedDialogMatch.missingSkills.length > 0 ? (
                <div className="space-y-2">
                  {appliedDialogMatch.missingSkills.slice(0, 3).map((sk) => (
                    <div
                      key={sk.skillId}
                      className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-foreground">
                        {sk.skillName}
                      </span>
                      <Badge variant="warning">
                        Level {sk.userLevel} → {sk.requiredLevel}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-border bg-primary-soft/45 p-3 text-xs text-foreground">
                  Seluruh persyaratan skill inti lowongan ini sudah kamu penuhi!
                </p>
              )}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAppliedDialogMatch(null)}
            >
              Tutup
            </Button>
            <Button
              type="button"
              onClick={() => {
                const roleId = appliedDialogMatch?.job.roleId ?? "R01";
                setAppliedDialogMatch(null);
                router.push(`/belajar?roleId=${encodeURIComponent(roleId)}`);
              }}
            >
              Siapkan di halaman Belajar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function LowonganPage() {
  return (
    <React.Suspense fallback={<PageSkeleton />}>
      <LowonganContent />
    </React.Suspense>
  );
}
