"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { EmptyState, PageSkeleton } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SKILL_MAP } from "@/lib/data";
import { useKarieraStore } from "@/lib/store";

export default function PortofolioDetailPage() {
  const params = useParams<{ id: string }>();
  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const portfolio = useKarieraStore((s) => s.portfolio);

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  const item = portfolio.find((pf) => pf.id === params.id);

  if (!item) {
    return (
      <div className="space-y-4">
        <Link
          href="/portofolio"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Portofolio
        </Link>
        <EmptyState
          title="Item portofolio tidak ditemukan"
          description="Item yang kamu cari mungkin sudah dihapus atau belum tersedia."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/portofolio"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Portofolio
      </Link>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">{item.type}</Badge>
            <span className="text-xs text-muted-foreground">
              {item.dateLabel}
            </span>
          </div>
          <CardTitle className="mt-2 text-2xl">{item.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {item.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {item.imageUrl ? (
            <div className="overflow-hidden rounded-2xl border border-border">
              <Image
                src={item.imageUrl}
                alt={`Pratinjau ${item.title}`}
                width={800}
                height={450}
                unoptimized
                className="max-h-80 w-full object-cover"
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Skill yang dibuktikan:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {item.skillIds.map((skillId) => (
                <Badge key={skillId} variant="success">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {SKILL_MAP[skillId]?.name ?? skillId}
                </Badge>
              ))}
            </div>
          </div>

          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-dark"
          >
            Buka tautan bukti
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
