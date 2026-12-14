"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { ROLES } from "@/lib/data";
import type {
  LearningMaterialPreference,
  LearningPriorityMode,
} from "@/types";

export interface ComposePathConfig {
  roleId: string;
  hoursPerWeek: number;
  priorityMode: LearningPriorityMode;
  materialPreference: LearningMaterialPreference;
}

interface ComposePathDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialRoleId: string;
  initialHoursPerWeek: number;
  initialPriorityMode?: LearningPriorityMode;
  initialMaterialPreference?: LearningMaterialPreference;
  onConfirm: (config: ComposePathConfig) => void;
}

export function ComposePathDialog({
  open,
  onOpenChange,
  initialRoleId,
  initialHoursPerWeek,
  initialPriorityMode = "prioritas_tertinggi",
  initialMaterialPreference = "semua",
  onConfirm,
}: ComposePathDialogProps) {
  const [roleId, setRoleId] = React.useState(initialRoleId);
  const [hoursInput, setHoursInput] = React.useState(
    String(initialHoursPerWeek > 0 ? initialHoursPerWeek : 4)
  );
  const [priorityMode, setPriorityMode] =
    React.useState<LearningPriorityMode>(initialPriorityMode);
  const [materialPreference, setMaterialPreference] =
    React.useState<LearningMaterialPreference>(initialMaterialPreference);

  React.useEffect(() => {
    if (open) {
      setRoleId(initialRoleId);
      setHoursInput(String(initialHoursPerWeek > 0 ? initialHoursPerWeek : 4));
      setPriorityMode(initialPriorityMode);
      setMaterialPreference(initialMaterialPreference);
    }
  }, [
    open,
    initialRoleId,
    initialHoursPerWeek,
    initialPriorityMode,
    initialMaterialPreference,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(hoursInput);
    const safeHours =
      Number.isFinite(parsed) && parsed >= 1
        ? Math.min(60, Math.round(parsed))
        : initialHoursPerWeek > 0
          ? initialHoursPerWeek
          : 4;

    onConfirm({
      roleId,
      hoursPerWeek: safeHours,
      priorityMode,
      materialPreference,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Buat rencana belajarmu</DialogTitle>
          <DialogDescription>
            Atur waktu belajar sesuai kesibukanmu, lalu kami susunkan materi
            yang paling cocok untuk kemampuan yang perlu kamu tingkatkan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="compose-role">Role tujuan</Label>
            <Select
              id="compose-role"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
            >
              {ROLES.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="compose-hours">Jam belajar per minggu</Label>
            <Input
              id="compose-hours"
              type="number"
              min={1}
              max={60}
              step={1}
              value={hoursInput}
              onChange={(e) => setHoursInput(e.target.value)}
              placeholder="Contoh: 4"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[2, 4, 6, 8, 12].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setHoursInput(String(preset))}
                  className="min-h-[36px] cursor-pointer rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {preset} jam/minggu
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Jika dikosongkan, sistem menggunakan preferensi bawaan (
              {initialHoursPerWeek > 0 ? initialHoursPerWeek : 4} jam/minggu).
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="compose-priority">Prioritas pembelajaran</Label>
            <Select
              id="compose-priority"
              value={priorityMode}
              onChange={(e) =>
                setPriorityMode(e.target.value as LearningPriorityMode)
              }
            >
              <option value="prioritas_tertinggi">
                Prioritas gap tertinggi (gap × bobot terbesar)
              </option>
              <option value="cepat_selesai">
                Cepat selesai (tutup gap terkecil dulu)
              </option>
              <option value="seimbang">
                Seimbang (kombinasi tools dan kompetensi inti)
              </option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="compose-preference">Preferensi materi</Label>
            <Select
              id="compose-preference"
              value={materialPreference}
              onChange={(e) =>
                setMaterialPreference(
                  e.target.value as LearningMaterialPreference
                )
              }
            >
              <option value="semua">Semua format (video, artikel, proyek)</option>
              <option value="video">Utamakan format video</option>
              <option value="artikel">Utamakan format artikel</option>
              <option value="proyek">Utamakan format proyek praktik</option>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Buat rencana belajarmu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
