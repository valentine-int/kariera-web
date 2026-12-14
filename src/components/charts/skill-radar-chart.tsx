"use client";

import * as React from "react";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import type { CategoryRadarPoint } from "@/lib/scoring";
import { cn } from "@/lib/utils";

interface SkillRadarChartProps {
  data: CategoryRadarPoint[];
  isLoading?: boolean;
  className?: string;
}

export function SkillRadarChart({
  data,
  isLoading = false,
  className,
}: SkillRadarChartProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (isLoading || !mounted) {
    return <Skeleton className={cn("h-72 w-full rounded-2xl", className)} />;
  }

  return (
    <div
      className={cn("h-72 w-full sm:h-80", className)}
      role="img"
      aria-label="Grafik radar perbandingan rata-rata level skill kamu terhadap standar industri per kategori"
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="#D6E0F0" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: "#1E2530", fontSize: 12, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 5]}
            tickCount={6}
            tick={{ fill: "#6B7280", fontSize: 10 }}
          />
          <Radar
            name="Standar industri"
            dataKey="requiredAverage"
            stroke="#6B7280"
            fill="#E4EAF4"
            fillOpacity={0.55}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <Radar
            name="Level kamu"
            dataKey="userAverage"
            stroke="#1F3A6E"
            fill="#1F3A6E"
            fillOpacity={0.35}
            strokeWidth={2.5}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#E4EAF4",
              borderRadius: "12px",
              color: "#1E2530",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
