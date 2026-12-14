"use client";

import * as React from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getScoreLabel } from "@/lib/scoring";
import { clamp, cn } from "@/lib/utils";
import type { ScoreLabel } from "@/types";

interface ReadinessGaugeProps {
  score: number;
  label?: ScoreLabel;
  caption?: string;
  size?: "sm" | "md";
  isLoading?: boolean;
  className?: string;
}

function getScoreTone(score: number): {
  fill: string;
  badgeVariant: "danger" | "warning" | "soft" | "success";
} {
  if (score <= 39) return { fill: "#B91C1C", badgeVariant: "danger" };
  if (score <= 69) return { fill: "#B45309", badgeVariant: "warning" };
  if (score <= 89) return { fill: "#1F3A6E", badgeVariant: "soft" };
  return { fill: "#0F4C81", badgeVariant: "success" };
}

export function ReadinessGauge({
  score,
  label,
  caption = "Skor kesiapan",
  size = "md",
  isLoading = false,
  className,
}: ReadinessGaugeProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (isLoading) {
    return (
      <div className={cn("flex flex-col items-center gap-3", className)}>
        <Skeleton className={size === "sm" ? "h-32 w-32 rounded-full" : "h-44 w-44 rounded-full"} />
        <Skeleton className="h-5 w-28" />
      </div>
    );
  }

  const safeScore = clamp(Math.round(score), 0, 100);
  const resolvedLabel = label ?? getScoreLabel(safeScore);
  const tone = getScoreTone(safeScore);

  const data = [{ name: caption, value: safeScore, fill: tone.fill }];
  const boxSize = size === "sm" ? "h-32 w-32" : "h-44 w-44";

  return (
    <div
      className={cn("flex flex-col items-center", className)}
      aria-label={`${caption}: ${safeScore} dari 100 (${resolvedLabel})`}
    >
      <div className={cn("relative flex items-center justify-center", boxSize)}>
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="74%"
              outerRadius="96%"
              barSize={size === "sm" ? 10 : 14}
              data={data}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, 100]}
                angleAxisId={0}
                tick={false}
              />
              <RadialBar
                background={{ fill: "#E4EAF4" }}
                dataKey="value"
                cornerRadius={12}
              />
            </RadialBarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-full border-8 border-primary-soft" />
        )}

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={cn(
              "font-heading tabular-nums font-bold tracking-tight text-foreground",
              size === "sm" ? "text-2xl" : "text-4xl"
            )}
          >
            {safeScore}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            dari 100
          </span>
        </div>
      </div>

      <div className="mt-2 flex flex-col items-center gap-1 text-center">
        <Badge variant={tone.badgeVariant}>{resolvedLabel}</Badge>
        {caption ? (
          <span className="text-xs text-muted-foreground">{caption}</span>
        ) : null}
      </div>
    </div>
  );
}
