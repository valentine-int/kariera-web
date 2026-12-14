"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SkillGapItem } from "@/types";

interface GapBarChartProps {
  items: SkillGapItem[];
  isLoading?: boolean;
  className?: string;
}

function getBarColor(item: SkillGapItem): string {
  if (item.gapCategory === "Kritis") return "#B91C1C";
  if (item.gapCategory === "Sedang") return "#B45309";
  if (item.gapCategory === "Ringan") return "#1F3A6E";
  return "#0F4C81";
}

interface TooltipPayloadEntry {
  payload?: SkillGapItem;
}

function GapTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-xl border border-border bg-surface p-3 text-xs text-foreground shadow-md">
      <p className="font-heading font-bold">{item.skillName}</p>
      <p className="mt-1 text-muted-foreground">
        Level kamu: <span className="font-semibold text-foreground">{item.currentLevel}</span> / Diminta:{" "}
        <span className="font-semibold text-foreground">{item.requiredLevel}</span>
      </p>
      <p className="text-muted-foreground">
        Gap berbobot: <span className="font-semibold text-foreground">{item.weightedGap}</span> ({item.gapCategory ?? "Sesuai"})
      </p>
    </div>
  );
}

export function GapBarChart({
  items,
  isLoading = false,
  className,
}: GapBarChartProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (isLoading || !mounted) {
    return <Skeleton className={cn("h-72 w-full rounded-2xl", className)} />;
  }

  const chartHeight = Math.max(240, items.length * 38);

  return (
    <div
      className={cn("w-full", className)}
      style={{ height: chartHeight }}
      role="img"
      aria-label="Grafik batang gap berbobot per skill terurut dari prioritas tertinggi"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={items}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EAF4" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: "#6B7280", fontSize: 11 }}
          />
          <YAxis
            type="category"
            dataKey="skillName"
            width={136}
            tick={{ fill: "#1E2530", fontSize: 12 }}
          />
          <Tooltip content={<GapTooltip />} cursor={{ fill: "#E4EAF4", opacity: 0.45 }} />
          <Bar dataKey="weightedGap" name="Gap berbobot" radius={[0, 8, 8, 0]} barSize={20}>
            {items.map((item) => (
              <Cell key={item.skillId} fill={getBarColor(item)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
