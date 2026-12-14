"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface TrendPoint {
  label: string;
  value: number;
  secondaryLabel?: string;
}

interface TrendLineChartProps {
  data: TrendPoint[];
  valueLabel?: string;
  domainMax?: number;
  isLoading?: boolean;
  className?: string;
}

export function TrendLineChart({
  data,
  valueLabel = "Skor",
  domainMax = 100,
  isLoading = false,
  className,
}: TrendLineChartProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (isLoading || !mounted) {
    return <Skeleton className={cn("h-56 w-full rounded-2xl", className)} />;
  }

  return (
    <div
      className={cn("h-56 w-full", className)}
      role="img"
      aria-label={`Grafik tren ${valueLabel}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
          <defs>
            <linearGradient id="karieraNavyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1F3A6E" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#1F3A6E" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EAF4" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, domainMax]}
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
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
          <Area
            type="monotone"
            dataKey="value"
            name={valueLabel}
            stroke="#1F3A6E"
            strokeWidth={2.5}
            fill="url(#karieraNavyGradient)"
            activeDot={{ r: 5, fill: "#1F3A6E" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
