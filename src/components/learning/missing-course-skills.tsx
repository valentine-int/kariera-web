"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { MissingCourseSkillInfo } from "@/lib/learning-path";

interface MissingCourseSkillsProps {
  missingSkills: MissingCourseSkillInfo[];
  roleName: string;
}

export function MissingCourseSkills({
  missingSkills,
  roleName,
}: MissingCourseSkillsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle
                className="h-5 w-5 text-warning"
                aria-hidden="true"
              />
              Skill yang belum memiliki materi belajar
            </CardTitle>
            <CardDescription>
              Kemampuan yang perlu kamu tingkatkan untuk {roleName}, tetapi
              materinya belum tersedia di daftar belajar saat ini
            </CardDescription>
          </div>
          <Badge variant={missingSkills.length > 0 ? "warning" : "success"}>
            {missingSkills.length} skill tanpa materi
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        {missingSkills.length === 0 ? (
          <div className="flex items-start gap-3 rounded-2xl border border-border bg-primary-soft/45 p-4 text-sm">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-success"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-foreground">
                Semua kemampuan yang perlu ditingkatkan untuk {roleName} sudah
                punya materi belajar
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Kalau kamu memilih peran lain yang membutuhkan kemampuan tanpa
                materi di katalog (misalnya Kolaborasi tim), daftarnya akan
                muncul di sini beserta kata kunci pencariannya.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {missingSkills.map((skill) => (
              <div
                key={skill.skillId}
                className="space-y-3 rounded-2xl border border-warning/30 bg-warning-soft/35 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-bold text-foreground">
                      {skill.skillName}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      ID: {skill.skillId} · Bobot {skill.weight}
                    </p>
                  </div>
                  <Badge variant="warning">
                    Prioritas {skill.gapCategory ?? "Tinggi"} (skor{" "}
                    {skill.weightedGap})
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface p-3 text-center text-xs">
                  <div>
                    <p className="text-muted-foreground">Level kamu</p>
                    <p className="mt-0.5 font-heading text-base font-bold text-foreground">
                      {skill.currentLevel}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Dibutuhkan</p>
                    <p className="mt-0.5 font-heading text-base font-bold text-foreground">
                      {skill.requiredLevel}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Gap</p>
                    <p className="mt-0.5 font-heading text-base font-bold text-warning">
                      {skill.gap} level
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Search className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Saran kata kunci pencarian materi:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {skill.suggestedKeywords.map((kw) => (
                      <Badge key={kw} variant="outline" className="bg-surface">
                        &ldquo;{kw}&rdquo;
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
