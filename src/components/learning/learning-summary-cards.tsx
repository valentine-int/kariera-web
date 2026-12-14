"use client";

import * as React from "react";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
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
  const metricItems = [
    {
      label: "Total materi",
      value: `${stats.total} kursus`,
      sub: `${stats.totalHours} jam total`,
      icon: Layers,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Materi selesai",
      value: `${stats.completed} selesai`,
      sub: `${stats.completedHours} jam tuntas`,
      icon: CheckCircle2,
      tone: "bg-success-soft text-success",
    },
    {
      label: "Sedang dipelajari",
      value: `${stats.inProgress} materi`,
      sub: "Aktif berjalan",
      icon: PlayCircle,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "Belum dimulai",
      value: `${stats.notStarted} materi`,
      sub: `${stats.remainingHours} jam tersisa`,
      icon: BookOpen,
      tone: "bg-primary-soft text-muted-foreground",
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Ringkasan Learning Path</CardTitle>
          <CardDescription>
            Progres belajar otomatis diperbarui saat kamu mengubah status materi
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="soft">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Total durasi: {stats.totalHours} jam
          </Badge>
          <Badge variant="outline">
            <CalendarClock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Estimasi: {stats.total > 0 ? totalWeeks : 0} minggu ({hoursPerWeek} jam/minggu)
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-2xl border border-border bg-background/60 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Persentase Progres Belajar
            </span>
            <span className="font-heading text-xl font-extrabold text-primary">
              {stats.percent}%
            </span>
          </div>
          <Progress value={stats.percent} aria-label="Persentase progres learning path" />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              {stats.completed} dari {stats.total} materi selesai
            </span>
            <span>
              {stats.completedHours} dari {stats.totalHours} jam diselesaikan
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metricItems.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="flex items-start gap-3 rounded-2xl border border-border bg-background/50 p-4"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${metric.tone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 font-heading text-lg font-extrabold text-foreground">
                    {metric.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{metric.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
