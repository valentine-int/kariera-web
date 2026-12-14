"use client";

import * as React from "react";
import { AlertCircle, Cpu, FolderOpen, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat halaman">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <Skeleton key={idx} className="h-44 rounded-2xl" />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <Card className={cn("border-dashed", className)}>
      <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          {icon ?? <FolderOpen className="h-7 w-7" aria-hidden="true" />}
        </div>
        <h3 className="font-heading text-base font-bold text-foreground">
          {title}
        </h3>
        {description ? (
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
        {actionLabel && onAction ? (
          <Button onClick={onAction} className="mt-5">
            {actionLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Bagian ini belum bisa dimuat",
  description = "Terjadi kendala saat menyiapkan tampilan. Coba muat ulang sebentar lagi.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <Card className={cn("border-danger/30", className)}>
      <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="font-heading text-base font-bold text-foreground">
          {title}
        </h3>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
        {onRetry ? (
          <Button variant="outline" onClick={onRetry} className="mt-4">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Coba lagi
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function AiBadge({ className }: { className?: string }) {
  return (
    <Tooltip content="Hasil dihitung otomatis berdasarkan data profil dan progresmu">
      <span
        tabIndex={0}
        className={cn(
          "inline-flex cursor-help items-center gap-1.5 rounded-md border border-border bg-primary-soft/75 px-2.5 py-0.5 text-[11px] font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <Cpu className="h-3 w-3" aria-hidden="true" />
        Analisis otomatis
      </span>
    </Tooltip>
  );
}
