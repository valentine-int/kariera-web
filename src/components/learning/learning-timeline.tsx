"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  GripVertical,
  PlayCircle,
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
import { LEARNING_PHASES } from "@/lib/learning-path";
import { getEffectiveResourceHours, scheduleItemsIntoWeeks } from "@/lib/recommend";
import { cn } from "@/lib/utils";
import type { LearningItemStatus, LearningPath, LearningPathItem } from "@/types";

interface LearningTimelineProps {
  learningPath: LearningPath;
  onStatusChange: (itemId: string, status: LearningItemStatus) => void;
  onUpdateItems: (items: LearningPathItem[]) => void;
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

    remaining.splice(targetIndex, 0, {
      ...draggedItem,
      phase: targetItem.phase,
    });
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
      <CardHeader className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Tahapan belajarmu</CardTitle>
          <CardDescription>
            Mulai dari dasar, lalu lanjut ke materi berikutnya. Kamu bisa
            menggeser atau mengubah urutan kapan saja.
          </CardDescription>
        </div>
        <span className="tabular-nums text-xs font-semibold text-primary">
          {learningPath.items.length} materi terjadwal
        </span>
      </CardHeader>

      <CardContent className="pt-6">
        <div className="relative space-y-8 before:absolute before:top-4 before:bottom-4 before:left-4 before:hidden before:w-px before:bg-border sm:before:block">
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
                  "relative rounded-xl border bg-background/40 p-4 transition-colors sm:ml-10 sm:p-5",
                  isPhaseDropTarget
                    ? "border-primary bg-primary-soft/35"
                    : "border-border"
                )}
              >
                {/* Phase Marker on Timeline Rail */}
                <span
                  aria-hidden="true"
                  className="hidden sm:flex absolute top-5 -left-14 h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-surface font-heading tabular-nums text-xs font-bold text-primary shadow-2xs"
                >
                  0{phaseIdx + 1}
                </span>

                {/* Phase Header */}
                <div className="mb-3 flex flex-col justify-between gap-2 border-b border-border pb-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                        Fase {phaseMeta.phase}
                      </span>
                      <span className="text-muted-foreground" aria-hidden="true">
                        ·
                      </span>
                      <h3 className="font-heading text-base font-bold text-foreground">
                        {phaseMeta.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {phaseMeta.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs">
                    <Badge variant="soft" className="tabular-nums">
                      {phaseCompleted}/{phaseItems.length} selesai
                    </Badge>
                    <Badge variant="outline" className="tabular-nums">
                      <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
                      {phaseHours} jam ·{" "}
                      {phaseWeeks > 0 ? `~${phaseWeeks} mgg` : "0 mgg"}
                    </Badge>
                  </div>
                </div>

                {/* Phase Courses List (Clean Editorial Rows) */}
                {phaseItems.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Tidak ada materi pada fase ini untuk profil saat ini. Seret
                    materi dari fase lain jika diperlukan.
                  </p>
                ) : (
                  <div className="divide-y divide-border rounded-lg border border-border bg-surface">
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
                            "flex flex-col justify-between gap-3 p-4 transition-colors lg:flex-row lg:items-center",
                            isDragging && "opacity-50",
                            isDragOver && "bg-primary-soft/45"
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span
                              aria-hidden="true"
                              title="Seret untuk mengubah urutan"
                              className="mt-0.5 hidden h-9 w-7 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-primary-soft hover:text-primary active:cursor-grabbing lg:inline-flex"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                {item.status === "Selesai" ? (
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-success"
                                    aria-hidden="true"
                                  />
                                ) : item.status === "Sedang" ? (
                                  <PlayCircle
                                    className="h-4 w-4 shrink-0 text-warning"
                                    aria-hidden="true"
                                  />
                                ) : null}
                                <span
                                  className={cn(
                                    "font-heading text-sm font-semibold sm:text-[15px]",
                                    item.status === "Selesai"
                                      ? "text-muted-foreground line-through"
                                      : "text-foreground"
                                  )}
                                >
                                  {resource.title}
                                </span>
                              </div>

                              <p className="line-clamp-1 text-xs text-muted-foreground">
                                {item.reason}
                              </p>

                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
                                {weekLabel ? (
                                  <span className="font-semibold text-primary">
                                    {weekLabel}
                                  </span>
                                ) : null}
                                <span className="tabular-nums">
                                  {effectiveHours} jam
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {skillIdsToShow
                                    .map(
                                      (skillId) =>
                                        SKILL_MAP[skillId]?.name ?? skillId
                                    )
                                    .join(", ")}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 lg:justify-end lg:pt-0">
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
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
