"use client";

import * as React from "react";
import { CalendarClock, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { LearningProgressStats } from "@/lib/learning-path";

interface LearningSummaryCardsProps {
  stats: LearningProgressStats;
  hoursPerWeek: number;
  totalWeeks: number;
}

export function LearningSummaryCards({
  stats,
  hoursPerWeek,
  totalWeeks,
}: LearningSummaryCardsProps) {
  const metrics = [
    {
      label: "Total materi",
      value: `${stats.total}`,
      unit: "kursus",
      sub: `${stats.totalHours} jam total`,
    },
    {
      label: "Materi selesai",
      value: `${stats.completed}`,
      unit: "tuntas",
      sub: `${stats.completedHours} jam selesai`,
    },
    {
      label: "Sedang dipelajari",
      value: `${stats.inProgress}`,
      unit: "berjalan",
      sub: "Fokus saat ini",
    },
    {
      label: "Belum dimulai",
      value: `${stats.notStarted}`,
      unit: "tersisa",
      sub: `${stats.remainingHours} jam tersisa`,
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Progres belajarmu</CardTitle>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Kamu sudah menyelesaikan {stats.completed} dari {stats.total} materi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 tabular-nums text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <strong>{stats.totalHours} jam</strong> total belajar
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums text-foreground">
            <CalendarClock
              className="h-3.5 w-3.5 text-primary"
              aria-hidden="true"
            />
            Sekitar <strong>{stats.total > 0 ? totalWeeks : 0} minggu</strong> ({hoursPerWeek}{" "}
            jam/minggu)
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Progres belajarmu saat ini
            </span>
            <span className="tabular-nums text-2xl font-bold text-primary">
              {stats.percent}%
            </span>
          </div>
          <Progress
            value={stats.percent}
            aria-label="Persentase progres learning path"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 tabular-nums text-xs text-muted-foreground">
            <span>
              {stats.completed} dari {stats.total} materi selesai
            </span>
            <span>
              {stats.completedHours} / {stats.totalHours} jam diselesaikan
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-y divide-border rounded-lg border border-border bg-background/45 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {metrics.map((metric) => (
            <div key={metric.label} className="p-4">
              <p className="text-[11px] font-medium text-muted-foreground">
                {metric.label}
              </p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <span className="tabular-nums text-xl font-bold text-foreground">
                  {metric.value}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {metric.unit}
                </span>
              </p>
              <p className="mt-0.5 tabular-nums text-[11px] text-muted-foreground">
                {metric.sub}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
