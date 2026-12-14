"use client";

import * as React from "react";
import {
  BookOpen,
  Clock,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { EmptyState } from "@/components/layout/page-states";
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
import { SKILL_MAP } from "@/lib/data";
import {
  filterRecommendedCourses,
  getLearningStatusLabel,
  type RecommendedCourseEntry,
} from "@/lib/learning-path";
import { getEffectiveResourceHours } from "@/lib/recommend";
import { cn, formatCurrencyIDR } from "@/lib/utils";
import type {
  CourseDifficultyLevel,
  LearningItemStatus,
  LearningPath,
} from "@/types";

interface CourseRecommendationsProps {
  recommendations: RecommendedCourseEntry[];
  allCatalogRecommendations?: RecommendedCourseEntry[];
  activePath: LearningPath | null;
  initialQuery?: string;
  onStatusChangeForCourse: (
    entry: RecommendedCourseEntry,
    status: LearningItemStatus
  ) => void;
  onAddToPath: (entry: RecommendedCourseEntry) => void;
}

export function CourseRecommendations({
  recommendations,
  allCatalogRecommendations,
  activePath,
  initialQuery = "",
  onStatusChangeForCourse,
  onAddToPath,
}: CourseRecommendationsProps) {
  const [scope, setScope] = React.useState<"semua" | "gap">("semua");
  const [costFilter, setCostFilter] = React.useState<
    "Semua" | "Gratis" | "Berbayar"
  >("Semua");
  const [durationFilter, setDurationFilter] = React.useState<
    "Semua" | "Singkat" | "Sedang" | "Panjang"
  >("Semua");
  const [levelFilter, setLevelFilter] = React.useState<
    "Semua" | CourseDifficultyLevel
  >("Semua");
  const [providerFilter, setProviderFilter] = React.useState<string>("Semua");
  const [query, setQuery] = React.useState<string>(initialQuery);

  React.useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const sourceList =
    scope === "semua" && allCatalogRecommendations
      ? allCatalogRecommendations
      : recommendations;

  const providers = React.useMemo(() => {
    return Array.from(
      new Set(sourceList.map((r) => r.resource.provider))
    ).sort();
  }, [sourceList]);

  const filtered = React.useMemo(
    () =>
      filterRecommendedCourses(
        sourceList,
        {
          costFilter,
          durationFilter,
          levelFilter,
          providerFilter,
          query,
        },
        SKILL_MAP
      ),
    [
      sourceList,
      costFilter,
      durationFilter,
      levelFilter,
      providerFilter,
      query,
    ]
  );

  const pathItemByResourceId = React.useMemo(() => {
    const map = new Map<string, LearningItemStatus>();
    for (const item of activePath?.items ?? []) {
      map.set(item.resourceId, item.status);
    }
    return map;
  }, [activePath]);

  const hasActiveFilters =
    costFilter !== "Semua" ||
    durationFilter !== "Semua" ||
    levelFilter !== "Semua" ||
    providerFilter !== "Semua" ||
    query.trim().length > 0;

  const resetFilters = () => {
    setCostFilter("Semua");
    setDurationFilter("Semua");
    setLevelFilter("Semua");
    setProviderFilter("Semua");
    setQuery("");
  };

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle>
              Rekomendasi &amp; Katalog Materi ({filtered.length} dari{" "}
              {sourceList.length})
            </CardTitle>
            <CardDescription>
              Daftar 16 kursus seed dan materi yang dipetakan ke skill gap peran
              tujuanmu
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            {allCatalogRecommendations ? (
              <button
                type="button"
                onClick={() =>
                  setScope((prev) => (prev === "semua" ? "gap" : "semua"))
                }
                className={cn(
                  "min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  scope === "gap"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-primary-soft"
                )}
              >
                {scope === "gap" ? "Fokus Gap Peran" : "Semua Katalog"}
              </button>
            ) : null}
            <button
              type="button"
              onClick={resetFilters}
              className={cn(
                "min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !hasActiveFilters
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-primary-soft"
              )}
            >
              Semua materi
            </button>
            <button
              type="button"
              onClick={() =>
                setCostFilter((prev) => (prev === "Gratis" ? "Semua" : "Gratis"))
              }
              className={cn(
                "min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                costFilter === "Gratis"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-primary-soft"
              )}
            >
              Gratis
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul kursus atau skill..."
              aria-label="Cari materi belajar"
              className="pl-10"
            />
          </div>

          <Select
            aria-label="Filter durasi materi"
            value={durationFilter}
            onChange={(e) =>
              setDurationFilter(
                e.target.value as "Semua" | "Singkat" | "Sedang" | "Panjang"
              )
            }
          >
            <option value="Semua">Semua Durasi</option>
            <option value="Singkat">Singkat (≤ 4 jam)</option>
            <option value="Sedang">Sedang (5–8 jam)</option>
            <option value="Panjang">Panjang (&gt; 8 jam)</option>
          </Select>

          <Select
            aria-label="Filter level kesulitan"
            value={levelFilter}
            onChange={(e) =>
              setLevelFilter(
                e.target.value as "Semua" | CourseDifficultyLevel
              )
            }
          >
            <option value="Semua">Semua Level</option>
            <option value="Pemula">Pemula</option>
            <option value="Menengah">Menengah</option>
            <option value="Lanjutan">Lanjutan</option>
          </Select>

          <Select
            aria-label="Filter penyedia kursus"
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
          >
            <option value="Semua">Semua Penyedia</option>
            {providers.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {recommendations.length === 0 ? (
          <EmptyState
            title="Tidak ada gap skill yang membutuhkan kursus"
            description="Semua skill untuk peran ini sudah memenuhi standar yang diminta."
            icon={<Sparkles className="h-7 w-7" />}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Tidak ada materi yang sesuai filter"
            description="Ubah filter durasi, level, penyedia, atau kata kunci pencarian untuk melihat kursus lainnya."
            actionLabel="Reset filter"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((entry) => {
              const { resource } = entry;
              const currentStatus =
                pathItemByResourceId.get(resource.id) ?? "Belum mulai";
              const isInPath = pathItemByResourceId.has(resource.id);

              return (
                <article
                  key={resource.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/50 p-4 sm:p-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="soft">{entry.difficulty}</Badge>
                          <Badge variant={resource.cost === 0 ? "success" : "warning"}>
                            {resource.cost === 0
                              ? "Gratis"
                              : formatCurrencyIDR(resource.cost)}
                          </Badge>
                          {isInPath ? (
                            <Badge variant="outline">Di jalur belajar</Badge>
                          ) : null}
                        </div>
                        <h3 className="font-heading text-base font-bold text-foreground">
                          {resource.title}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {resource.provider} · {resource.format} ·{" "}
                          {resource.language}
                        </p>
                      </div>

                      <Badge variant="outline" className="shrink-0">
                        <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
                        {getEffectiveResourceHours(resource)} jam
                      </Badge>
                    </div>

                    <div className="rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed text-foreground">
                      <span className="font-semibold text-primary">
                        Alasan direkomendasikan:{" "}
                      </span>
                      {entry.reason}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-muted-foreground">
                        Skill terkait:
                      </span>
                      {resource.skills.map((s) => (
                        <Badge key={s.skillId} variant="soft">
                          {SKILL_MAP[s.skillId]?.name ?? s.skillId}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge
                        variant={
                          currentStatus === "Selesai"
                            ? "success"
                            : currentStatus === "Sedang"
                              ? "warning"
                              : "outline"
                        }
                      >
                        {getLearningStatusLabel(currentStatus)}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isInPath ? (
                        <div className="min-w-[165px] flex-1 sm:flex-initial">
                          <Select
                            aria-label={`Ubah status ${resource.title}`}
                            value={currentStatus}
                            onChange={(e) =>
                              onStatusChangeForCourse(
                                entry,
                                e.target.value as LearningItemStatus
                              )
                            }
                          >
                            <option value="Belum mulai">Belum mulai</option>
                            <option value="Sedang">Sedang dipelajari</option>
                            <option value="Selesai">Selesai</option>
                          </Select>
                        </div>
                      ) : activePath ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-h-[44px]"
                          onClick={() => onAddToPath(entry)}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Tambah ke jalur
                        </Button>
                      ) : null}

                      {resource.url.trim().length > 0 ? (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Buka materi
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
