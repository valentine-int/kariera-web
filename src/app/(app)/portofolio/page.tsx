"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AiBadge, EmptyState, PageSkeleton } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { SKILL_MAP, SKILLS } from "@/lib/data";
import { improveText } from "@/lib/mock-ai";
import {
  calculatePortfolioCompleteness,
  formatPortfolioSummaryText,
  PORTFOLIO_TYPES,
} from "@/lib/portfolio";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PortfolioItem, PortfolioItemType } from "@/types";

const MAX_PORTFOLIO_ITEMS = 20;
const MAX_DESCRIPTION_CHARS = 500;

interface PortfolioFormState {
  title: string;
  type: PortfolioItemType;
  description: string;
  startYear: string;
  endYear: string;
  url: string;
  imageUrl: string;
  skillIds: string[];
}

function createInitialFormState(item?: PortfolioItem | null): PortfolioFormState {
  if (item) {
    return {
      title: item.title,
      type: item.type,
      description: item.description,
      startYear: String(item.startYear),
      endYear: String(item.endYear ?? item.startYear),
      url: item.url,
      imageUrl: item.imageUrl ?? "",
      skillIds: [...item.skillIds],
    };
  }
  return {
    title: "",
    type: "Proyek",
    description: "",
    startYear: "2026",
    endYear: "2026",
    url: "",
    imageUrl: "",
    skillIds: [],
  };
}

export default function PortofolioPage() {
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const portfolio = useKarieraStore((s) => s.portfolio);
  const addPortfolioItem = useKarieraStore((s) => s.addPortfolioItem);
  const updatePortfolioItem = useKarieraStore((s) => s.updatePortfolioItem);
  const deletePortfolioItem = useKarieraStore((s) => s.deletePortfolioItem);

  const [typeFilter, setTypeFilter] = React.useState<"Semua" | PortfolioItemType>(
    "Semua"
  );
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<PortfolioItem | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PortfolioItem | null>(
    null
  );

  const [form, setForm] = React.useState<PortfolioFormState>(() =>
    createInitialFormState(null)
  );
  const [errors, setErrors] = React.useState<{
    title?: string;
    url?: string;
    years?: string;
    imageUrl?: string;
  }>({});

  const [isImprovingAi, setIsImprovingAi] = React.useState(false);
  const [aiSuggestion, setAiSuggestion] = React.useState<{
    suggestion: string;
    note: string;
  } | null>(null);

  const titleInputRef = React.useRef<HTMLInputElement>(null);
  const aiTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, []);

  const completeness = React.useMemo(
    () => calculatePortfolioCompleteness(portfolio),
    [portfolio]
  );

  const filteredItems = React.useMemo(() => {
    if (typeFilter === "Semua") return portfolio;
    return portfolio.filter((item) => item.type === typeFilter);
  }, [portfolio, typeFilter]);

  const isAtLimit = portfolio.length >= MAX_PORTFOLIO_ITEMS;
  const descriptionCount = form.description.length;
  const isDescriptionOverLimit = descriptionCount > MAX_DESCRIPTION_CHARS;

  const openCreateDialog = () => {
    if (isAtLimit) return;
    setEditingItem(null);
    setForm(createInitialFormState(null));
    setErrors({});
    setAiSuggestion(null);
    setFormOpen(true);
  };

  const openEditDialog = (item: PortfolioItem) => {
    setEditingItem(item);
    setForm(createInitialFormState(item));
    setErrors({});
    setAiSuggestion(null);
    setFormOpen(true);
  };

  const toggleSkillTag = (skillId: string) => {
    setForm((prev) => ({
      ...prev,
      skillIds: prev.skillIds.includes(skillId)
        ? prev.skillIds.filter((id) => id !== skillId)
        : [...prev.skillIds, skillId],
    }));
  };

  const handleImproveWithAi = () => {
    if (isImprovingAi) return;
    setIsImprovingAi(true);
    setAiSuggestion(null);

    const skillNames = form.skillIds.map((id) => SKILL_MAP[id]?.name ?? id);
    aiTimerRef.current = window.setTimeout(() => {
      const result = improveText({
        text: form.description,
        title: form.title,
        type: form.type,
        skillNames,
      });
      setAiSuggestion(result);
      setIsImprovingAi(false);
    }, 950);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDescriptionOverLimit) return;

    const nextErrors: typeof errors = {};
    const trimmedTitle = form.title.trim();
    const trimmedUrl = form.url.trim();
    const trimmedImage = form.imageUrl.trim();
    const startYearNum = Number(form.startYear);
    const endYearNum = Number(form.endYear);

    if (!trimmedTitle) {
      nextErrors.title = "Judul item wajib diisi.";
    }
    if (!/^https?:\/\/\S+/i.test(trimmedUrl)) {
      nextErrors.url = "Tautan wajib diawali http:// atau https://.";
    }
    if (
      !Number.isFinite(startYearNum) ||
      !Number.isFinite(endYearNum) ||
      endYearNum < startYearNum
    ) {
      nextErrors.years = "Tahun selesai tidak boleh lebih kecil dari tahun mulai.";
    }
    if (trimmedImage && !/^https?:\/\/\S+/i.test(trimmedImage)) {
      nextErrors.imageUrl = "Tautan gambar harus diawali http:// atau https://.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    const dateLabel =
      startYearNum === endYearNum
        ? String(startYearNum)
        : `${startYearNum} – ${endYearNum}`;

    if (editingItem) {
      updatePortfolioItem(editingItem.id, {
        title: trimmedTitle,
        type: form.type,
        description: form.description.trim(),
        startYear: startYearNum,
        endYear: endYearNum,
        dateLabel,
        url: trimmedUrl,
        imageUrl: trimmedImage || undefined,
        skillIds: form.skillIds,
      });
      setFormOpen(false);
      toast({
        title: "Item portofolio diperbarui",
        description: `"${trimmedTitle}" berhasil disimpan.`,
        variant: "success",
      });
      return;
    }

    const created = addPortfolioItem({
      title: trimmedTitle,
      type: form.type,
      description: form.description.trim(),
      startYear: startYearNum,
      endYear: endYearNum,
      dateLabel,
      url: trimmedUrl,
      imageUrl: trimmedImage || undefined,
      skillIds: form.skillIds,
    });

    if (!created) {
      toast({
        title: "Batas item tercapai",
        description: "Batas 20 item tercapai untuk v1.",
        variant: "warning",
      });
      return;
    }

    setFormOpen(false);
    toast({
      title: "Item ditambahkan",
      description: `"${trimmedTitle}" muncul di urutan teratas portofolio.`,
      variant: "success",
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const deletedTitle = deleteTarget.title;
    deletePortfolioItem(deleteTarget.id);
    setDeleteTarget(null);
    toast({
      title: "Item dihapus",
      description: `"${deletedTitle}" dihapus beserta tautan bukti skill-nya.`,
      variant: "default",
    });
  };

  const handleCopySummary = async () => {
    const summaryText = formatPortfolioSummaryText({
      userName: user?.name,
      portfolio,
      skillMap: SKILL_MAP,
    });
    try {
      await navigator.clipboard.writeText(summaryText);
      toast({
        title: "Ringkasan disalin",
        description:
          "Daftar item portofolio dan skill berbekas bukti telah disalin.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Tidak dapat mengakses clipboard",
        description: "Izinkan akses clipboard browser untuk menyalin ringkasan.",
        variant: "warning",
      });
    }
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs lg:flex-row lg:items-center lg:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">
              <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
              Portofolio &amp; Bukti Kompetensi
            </Badge>
            <Badge variant="outline">
              {portfolio.length} / {MAX_PORTFOLIO_ITEMS} item
            </Badge>
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Portofolio
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Dokumentasikan proyek, sertifikat, pengalaman, pendidikan, dan
            publikasi yang terhubung ke badge &ldquo;Didukung bukti&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopySummary}
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Salin ringkasan
          </Button>

          {user?.username ? (
            <Link
              href={`/u/${user.username}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Pratinjau
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}

          <Button
            type="button"
            disabled={isAtLimit}
            onClick={openCreateDialog}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {isAtLimit ? "Batas 20 item tercapai untuk v1" : "Tambah item"}
          </Button>
        </div>
      </section>

      {/* Portfolio Completeness Meter */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Meter Kelengkapan Portofolio</CardTitle>
              <CardDescription>
                {completeness.coveredSkillIds.length} skill saat ini memiliki
                bukti tertaut
              </CardDescription>
            </div>
            <span className="font-heading text-2xl font-extrabold text-primary">
              {completeness.percent}%
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress
            value={completeness.percent}
            aria-label="Persentase kelengkapan portofolio"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-background/50 p-4">
              <p className="mb-2 text-xs font-semibold text-foreground">
                Skill Berbekas Bukti ({completeness.coveredSkillIds.length})
              </p>
              {completeness.coveredSkillIds.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {completeness.coveredSkillIds.map((skillId) => (
                    <Badge key={skillId} variant="success">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      {SKILL_MAP[skillId]?.name ?? skillId}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Belum ada skill yang ditautkan ke item portofolio.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-background/50 p-4">
              <p className="mb-2 text-xs font-semibold text-foreground">
                Saran Pelengkapan
              </p>
              {completeness.missingSuggestions.length > 0 ? (
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {completeness.missingSuggestions.map((sug) => (
                    <li key={sug}>• {sug}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-success">
                  Portofolio kamu sudah lengkap dan beragam. Pertahankan kualitas
                  tautan bukti!
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter by Type */}
      {portfolio.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {(["Semua", ...PORTFOLIO_TYPES] as const).map((type) => {
            const active = typeFilter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={cn(
                  "min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-foreground hover:bg-primary-soft"
                )}
              >
                {type}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Portfolio List / Empty State */}
      {portfolio.length === 0 ? (
        <EmptyState
          title="Portofolio masih kosong. Tambahkan proyek pertama kamu."
          description="Setiap item yang ditautkan ke skill akan memunculkan badge Didukung bukti di Kompetensi dan Skill Gap."
          actionLabel={isAtLimit ? undefined : "Tambah item"}
          onAction={isAtLimit ? undefined : openCreateDialog}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title={`Belum ada item bertipe ${typeFilter}`}
          description="Pilih filter tipe lain atau tambahkan item baru."
          actionLabel="Tampilkan semua"
          onAction={() => setTypeFilter("Semua")}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="soft">{item.type}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.dateLabel ||
                          `${item.startYear}${
                            item.endYear && item.endYear !== item.startYear
                              ? ` – ${item.endYear}`
                              : ""
                          }`}
                      </span>
                    </div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditDialog(item)}
                      aria-label={`Edit ${item.title}`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Hapus ${item.title}`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <CardDescription className="text-xs leading-relaxed">
                  {item.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {item.imageUrl ? (
                  <div className="overflow-hidden rounded-xl border border-border">
                    <Image
                      src={item.imageUrl}
                      alt={`Pratinjau ${item.title}`}
                      width={640}
                      height={360}
                      unoptimized
                      className="h-44 w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-1.5">
                  {item.skillIds.map((skillId) => (
                    <Badge key={skillId} variant="success">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      {SKILL_MAP[skillId]?.name ?? skillId}
                    </Badge>
                  ))}
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-background/60 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft"
                >
                  Buka tautan
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Portfolio Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent
          onClose={() => setFormOpen(false)}
          className="max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Item Portofolio" : "Tambah Item Portofolio"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi detail karya atau sertifikat beserta skill yang terbukti.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pf-title">Judul</Label>
                <Input
                  ref={titleInputRef}
                  id="pf-title"
                  value={form.title}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, title: e.target.value }));
                    if (errors.title) {
                      setErrors((prev) => ({ ...prev, title: undefined }));
                    }
                  }}
                  placeholder="Contoh: Aplikasi Jadwal Kuliah"
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title ? (
                  <p className="text-xs font-medium text-danger">
                    {errors.title}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pf-type">Tipe</Label>
                <Select
                  id="pf-type"
                  value={form.type}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      type: e.target.value as PortfolioItemType,
                    }))
                  }
                >
                  {PORTFOLIO_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="pf-description">Deskripsi</Label>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      isDescriptionOverLimit
                        ? "text-danger"
                        : "text-muted-foreground"
                    )}
                  >
                    {descriptionCount} / {MAX_DESCRIPTION_CHARS}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleImproveWithAi}
                    disabled={isImprovingAi}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Perbaiki dengan AI
                  </Button>
                </div>
              </div>

              <Textarea
                id="pf-description"
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Jelaskan kontribusi, teknologi yang dipakai, dan hasil yang dicapai..."
              />
              {isDescriptionOverLimit ? (
                <p className="text-xs font-medium text-danger">
                  Deskripsi melebihi batas maksimal 500 karakter.
                </p>
              ) : null}

              {isImprovingAi ? (
                <div className="space-y-2 rounded-xl border border-border bg-primary-soft/40 p-3">
                  <p className="text-xs font-semibold text-primary">
                    Menyusun saran perbaikan...
                  </p>
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : aiSuggestion ? (
                <div className="space-y-2 rounded-xl border border-primary/30 bg-primary-soft/45 p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-primary">
                      Saran Perbaikan Deskripsi
                    </span>
                    <AiBadge />
                  </div>
                  <p className="leading-relaxed text-foreground">
                    {aiSuggestion.suggestion}
                  </p>
                  <p className="text-muted-foreground">{aiSuggestion.note}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          description: aiSuggestion.suggestion,
                        }));
                        setAiSuggestion(null);
                      }}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Terima saran
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setAiSuggestion(null)}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Tolak saran
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pf-start-year">Tahun mulai</Label>
                <Input
                  id="pf-start-year"
                  type="number"
                  min={2000}
                  max={2035}
                  value={form.startYear}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, startYear: e.target.value }));
                    if (errors.years) {
                      setErrors((prev) => ({ ...prev, years: undefined }));
                    }
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pf-end-year">Tahun selesai</Label>
                <Input
                  id="pf-end-year"
                  type="number"
                  min={2000}
                  max={2035}
                  value={form.endYear}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, endYear: e.target.value }));
                    if (errors.years) {
                      setErrors((prev) => ({ ...prev, years: undefined }));
                    }
                  }}
                />
              </div>
            </div>
            {errors.years ? (
              <p className="text-xs font-medium text-danger">{errors.years}</p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pf-url">Tautan bukti (http/https)</Label>
                <Input
                  id="pf-url"
                  type="text"
                  value={form.url}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, url: e.target.value }));
                    if (errors.url) {
                      setErrors((prev) => ({ ...prev, url: undefined }));
                    }
                  }}
                  placeholder="https://github.com/..."
                />
                {errors.url ? (
                  <p className="text-xs font-medium text-danger">{errors.url}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pf-image">Tautan gambar (opsional)</Label>
                <Input
                  id="pf-image"
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, imageUrl: e.target.value }));
                    if (errors.imageUrl) {
                      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
                    }
                  }}
                  placeholder="https://..."
                />
                {errors.imageUrl ? (
                  <p className="text-xs font-medium text-danger">
                    {errors.imageUrl}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tag skill tertaut ({form.skillIds.length} dipilih)</Label>
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-border bg-background/50 p-3">
                {SKILLS.map((skill) => {
                  const selected = form.skillIds.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => toggleSkillTag(skill.id)}
                      className={cn(
                        "min-h-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface text-foreground hover:bg-primary-soft"
                      )}
                    >
                      {skill.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isDescriptionOverLimit}>
                {editingItem ? "Simpan perubahan" : "Simpan item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent onClose={() => setDeleteTarget(null)}>
          <DialogHeader>
            <DialogTitle>Hapus Item Portofolio</DialogTitle>
            <DialogDescription>
              Apakah kamu yakin ingin menghapus{" "}
              <strong className="text-foreground">
                &ldquo;{deleteTarget?.title}&rdquo;
              </strong>
              ? Tautan bukti skill dari item ini akan ikut dilepas, tanpa
              mengubah level skill kamu.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Hapus item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
