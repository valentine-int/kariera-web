"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  GripVertical,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { RESOURCE_MAP, SKILL_MAP } from "@/lib/data";
import {
  getLearningStatusLabel,
  LEARNING_PHASES,
} from "@/lib/learning-path";
import { getEffectiveResourceHours, scheduleItemsIntoWeeks } from "@/lib/recommend";
import { cn } from "@/lib/utils";
import type { LearningItemStatus, LearningPath, LearningPathItem } from "@/types";

interface LearningTimelineProps {
  learningPath: LearningPath;
  onStatusChange: (itemId: string, status: LearningItemStatus) => void;
  onUpdateItems: (items: LearningPathItem[]) => void;
}

function getStatusBadgeVariant(
  status: LearningItemStatus
): "success" | "warning" | "outline" {
  if (status === "Selesai") return "success";
  if (status === "Sedang") return "warning";
  return "outline";
}

export function LearningTimeline({
  learningPath,
  onStatusChange,
  onUpdateItems,
}: LearningTimelineProps) {
  const [draggedItemId, setDraggedItemId] = React.useState<string | null>(null);
  const [dragOverItemId, setDragOverItemId] = React.useState<string | null>(
    null
  );
  const [dragOverPhase, setDragOverPhase] = React.useState<1 | 2 | 3 | null>(
    null
  );

  const safeHoursPerWeek =
    learningPath.hoursPerWeek > 0 ? learningPath.hoursPerWeek : 4;

  const weekByItemId = React.useMemo(() => {
    const scheduled = scheduleItemsIntoWeeks(
      learningPath.items,
      safeHoursPerWeek,
      RESOURCE_MAP
    );
    return new Map(scheduled.map((entry) => [entry.item.id, entry]));
  }, [learningPath.items, safeHoursPerWeek]);

  const moveItemWithinPhase = (
    phase: 1 | 2 | 3,
    itemId: string,
    direction: "up" | "down"
  ) => {
    const phaseItems = learningPath.items.filter((it) => it.phase === phase);
    const localIdx = phaseItems.findIndex((it) => it.id === itemId);
    if (localIdx === -1) return;

    const targetIdx = direction === "up" ? localIdx - 1 : localIdx + 1;
    if (targetIdx < 0 || targetIdx >= phaseItems.length) return;

    const reorderedPhase = [...phaseItems];
    const [moved] = reorderedPhase.splice(localIdx, 1);
    reorderedPhase.splice(targetIdx, 0, moved);

    // Reconstruct full item list preserving positions of other phases
    let cursor = 0;
    const nextItems = learningPath.items.map((item) => {
      if (item.phase !== phase) return item;
      const replacement = reorderedPhase[cursor];
      cursor += 1;
      return replacement;
    });

    onUpdateItems(nextItems);
  };

  const handleDropOnItem = (targetItem: LearningPathItem) => {
    if (!draggedItemId || draggedItemId === targetItem.id) {
      setDraggedItemId(null);
      setDragOverItemId(null);
      setDragOverPhase(null);
      return;
    }

    const draggedItem = learningPath.items.find(
      (it) => it.id === draggedItemId
    );
    if (!draggedItem) return;

    const remaining = learningPath.items.filter(
      (it) => it.id !== draggedItemId
    );
    const targetIndex = remaining.findIndex((it) => it.id === targetItem.id);
    if (targetIndex === -1) return;

    const updatedDragged: LearningPathItem = {
      ...draggedItem,
      phase: targetItem.phase,
    };
    remaining.splice(targetIndex, 0, updatedDragged);
    onUpdateItems(remaining);

    setDraggedItemId(null);
    setDragOverItemId(null);
    setDragOverPhase(null);
  };

  const handleDropOnPhase = (phase: 1 | 2 | 3) => {
    if (!draggedItemId) return;
    const draggedItem = learningPath.items.find(
      (it) => it.id === draggedItemId
    );
    if (!draggedItem) return;

    const remaining = learningPath.items.filter(
      (it) => it.id !== draggedItemId
    );
    remaining.push({ ...draggedItem, phase });
    onUpdateItems(remaining);

    setDraggedItemId(null);
    setDragOverItemId(null);
    setDragOverPhase(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Timeline Learning Path (3 Fase)</CardTitle>
            <CardDescription>
              Seret kartu di desktop atau gunakan tombol naik/turun untuk
              menyesuaikan urutan belajar
            </CardDescription>
          </div>
          <Badge variant="soft" className="self-start sm:self-auto">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {learningPath.items.length} materi terjadwal
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="relative space-y-6">
          {LEARNING_PHASES.map((phaseMeta, phaseIdx) => {
            const phaseItems = learningPath.items.filter(
              (item) => item.phase === phaseMeta.phase
            );
            const phaseHours = phaseItems.reduce(
              (sum, item) =>
                sum + getEffectiveResourceHours(RESOURCE_MAP[item.resourceId]),
              0
            );
            const phaseWeeks =
              phaseItems.length > 0
                ? Math.max(1, Math.ceil(phaseHours / safeHoursPerWeek))
                : 0;
            const phaseCompleted = phaseItems.filter(
              (i) => i.status === "Selesai"
            ).length;
            const isPhaseDropTarget = dragOverPhase === phaseMeta.phase;

            return (
              <div
                key={phaseMeta.phase}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverPhase(phaseMeta.phase);
                }}
                onDragLeave={() => {
                  if (dragOverPhase === phaseMeta.phase) {
                    setDragOverPhase(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!dragOverItemId) {
                    handleDropOnPhase(phaseMeta.phase);
                  }
                }}
                className={cn(
                  "relative rounded-2xl border bg-background/50 p-4 transition-colors sm:p-5",
                  isPhaseDropTarget
                    ? "border-primary bg-primary-soft/40"
                    : "border-border"
                )}
              >
                {/* Phase Header */}
                <div className="mb-4 flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary font-heading text-sm font-extrabold text-primary-foreground">
                      {phaseIdx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
                          Fase {phaseMeta.phase}: {phaseMeta.title}
                        </h3>
                        <Badge variant="soft">
                          {phaseCompleted}/{phaseItems.length} selesai
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {phaseMeta.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Badge variant="outline">
                      <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {phaseHours} jam ·{" "}
                      {phaseWeeks > 0 ? `~${phaseWeeks} minggu` : "0 minggu"}
                    </Badge>
                  </div>
                </div>

                {/* Phase Courses */}
                {phaseItems.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border bg-surface/60 px-4 py-5 text-center text-xs text-muted-foreground">
                    Tidak ada materi pada fase ini untuk profil skill saat ini.
                    Kamu bisa menyeret materi dari fase lain ke sini jika perlu.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {phaseItems.map((item, idx) => {
                      const resource = RESOURCE_MAP[item.resourceId];
                      if (!resource) return null;

                      const effectiveHours = getEffectiveResourceHours(resource);
                      const weekSchedule = weekByItemId.get(item.id);
                      const weekLabel = weekSchedule
                        ? weekSchedule.weekStart === weekSchedule.weekEnd
                          ? `Minggu ${weekSchedule.weekStart}`
                          : `Minggu ${weekSchedule.weekStart}–${weekSchedule.weekEnd}`
                        : null;

                      const skillIdsToShow =
                        item.coveredSkillIds && item.coveredSkillIds.length > 0
                          ? item.coveredSkillIds
                          : Array.from(
                              new Set([
                                item.skillId,
                                ...resource.skills.map((s) => s.skillId),
                              ])
                            );

                      const isDragging = draggedItemId === item.id;
                      const isDragOver = dragOverItemId === item.id;

                      return (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedItemId(item.id);
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", item.id);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setDragOverItemId(item.id);
                            setDragOverPhase(phaseMeta.phase);
                          }}
                          onDragLeave={() => {
                            if (dragOverItemId === item.id) {
                              setDragOverItemId(null);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDropOnItem(item);
                          }}
                          onDragEnd={() => {
                            setDraggedItemId(null);
                            setDragOverItemId(null);
                            setDragOverPhase(null);
                          }}
                          className={cn(
                            "flex flex-col justify-between gap-4 rounded-2xl border bg-surface p-4 shadow-2xs transition-all lg:flex-row lg:items-center",
                            isDragging && "opacity-50",
                            isDragOver
                              ? "border-primary ring-2 ring-primary/30"
                              : "border-border"
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span
                              aria-hidden="true"
                              title="Seret untuk mengubah urutan"
                              className="mt-0.5 hidden h-10 w-8 shrink-0 cursor-grab items-center justify-center rounded-lg text-muted-foreground hover:bg-primary-soft hover:text-primary active:cursor-grabbing lg:inline-flex"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>

                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-heading text-sm font-bold text-foreground sm:text-base">
                                  {resource.title}
                                </span>
                                <Badge variant={getStatusBadgeVariant(item.status)}>
                                  {item.status === "Selesai" ? (
                                    <CheckCircle2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  ) : item.status === "Sedang" ? (
                                    <PlayCircle
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  ) : null}
                                  {getLearningStatusLabel(item.status)}
                                </Badge>
                              </div>

                              <p className="text-xs leading-relaxed text-muted-foreground">
                                {item.reason}
                              </p>

                              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                {weekLabel ? (
                                  <Badge variant="outline">{weekLabel}</Badge>
                                ) : null}
                                <Badge variant="outline">
                                  <Clock
                                    className="h-3 w-3 text-primary"
                                    aria-hidden="true"
                                  />
                                  {effectiveHours} jam
                                </Badge>
                                <Badge variant="outline">
                                  {resource.provider}
                                </Badge>
                                {skillIdsToShow.map((skillId) => (
                                  <Badge key={skillId} variant="soft">
                                    {SKILL_MAP[skillId]?.name ?? skillId}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Reorder & Status Controls */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
                            <div className="flex items-center gap-1.5 lg:hidden">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  moveItemWithinPhase(
                                    phaseMeta.phase,
                                    item.id,
                                    "up"
                                  )
                                }
                                aria-label={`Naikkan urutan ${resource.title}`}
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <ArrowUp className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === phaseItems.length - 1}
                                onClick={() =>
                                  moveItemWithinPhase(
                                    phaseMeta.phase,
                                    item.id,
                                    "down"
                                  )
                                }
                                aria-label={`Turunkan urutan ${resource.title}`}
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <ArrowDown className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="min-w-[175px] flex-1 sm:flex-initial">
                              <Select
                                aria-label={`Status pembelajaran ${resource.title}`}
                                value={item.status}
                                onChange={(e) =>
                                  onStatusChange(
                                    item.id,
                                    e.target.value as LearningItemStatus
                                  )
                                }
                              >
                                <option value="Belum mulai">Belum mulai</option>
                                <option value="Sedang">Sedang dipelajari</option>
                                <option value="Selesai">Selesai</option>
                              </Select>
                            </div>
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
      </CardContent>
    </Card>
  );
}
