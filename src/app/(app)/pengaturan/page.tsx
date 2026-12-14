"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  AlertTriangle,
  Cpu,
  Download,
  Moon,
  RotateCcw,
  Save,
  Settings,
  Sun,
  Trash2,
} from "lucide-react";
import { PageSkeleton } from "@/components/layout/page-states";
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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { ROLES } from "@/lib/data";
import { loadAppState } from "@/lib/storage";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { WorkMode } from "@/types";

export default function PengaturanPage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { toast } = useToast();

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const user = useKarieraStore((s) => s.user);
  const updateUserProfile = useKarieraStore((s) => s.updateUserProfile);
  const updatePreferences = useKarieraStore((s) => s.updatePreferences);
  const resetDemoData = useKarieraStore((s) => s.resetDemoData);
  const deleteAccount = useKarieraStore((s) => s.deleteAccount);

  const [mounted, setMounted] = React.useState(false);

  const [name, setName] = React.useState("");
  const [university, setUniversity] = React.useState("");
  const [major, setMajor] = React.useState("");
  const [semester, setSemester] = React.useState("6");
  const [bio, setBio] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [primaryRoleId, setPrimaryRoleId] = React.useState("R01");
  const [targetRoleIds, setTargetRoleIds] = React.useState<string[]>(["R01"]);

  const [budget, setBudget] = React.useState<"Gratis" | "Semua">("Gratis");
  const [hoursPerWeek, setHoursPerWeek] = React.useState("4");
  const [language, setLanguage] = React.useState<"Indonesia" | "Semua">(
    "Indonesia"
  );
  const [preferredWorkMode, setPreferredWorkMode] = React.useState<
    WorkMode | "Semua"
  >("Semua");
  const [preferredLocation, setPreferredLocation] = React.useState("Jakarta");

  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!user) return;
    setName(user.name);
    setUniversity(user.university);
    setMajor(user.major);
    setSemester(String(user.semester));
    setBio(user.bio);
    setUsername(user.username);
    setPrimaryRoleId(user.primaryRoleId || "R01");
    setTargetRoleIds(
      user.targetRoleIds.length > 0 ? user.targetRoleIds : [user.primaryRoleId || "R01"]
    );
    setBudget(user.preferences.budget);
    setHoursPerWeek(String(user.preferences.hoursPerWeek));
    setLanguage(user.preferences.language);
    setPreferredWorkMode(user.preferences.preferredWorkMode);
    setPreferredLocation(user.preferences.preferredLocation);
  }, [user]);

  const handleToggleTargetRole = (roleId: string) => {
    setTargetRoleIds((prev) => {
      if (prev.includes(roleId)) {
        if (prev.length === 1) return prev;
        const next = prev.filter((id) => id !== roleId);
        if (primaryRoleId === roleId) {
          setPrimaryRoleId(next[0]);
        }
        return next;
      }
      return [...prev, roleId];
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
    const nextTargets = targetRoleIds.includes(primaryRoleId)
      ? targetRoleIds
      : [primaryRoleId, ...targetRoleIds];

    updateUserProfile({
      name: name.trim() || user?.name || "Mahasiswa",
      university: university.trim(),
      major: major.trim(),
      semester: Math.max(1, Math.min(14, Number(semester) || 6)),
      bio: bio.trim(),
      username: cleanUsername || user?.username || "mahasiswa",
      primaryRoleId,
      targetRoleIds: nextTargets,
    });

    toast({
      title: "Profil diperbarui",
      description:
        "Perubahan profil dan peran target tersimpan (riwayat analisis lama tetap dipertahankan).",
      variant: "success",
    });
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    const safeHours = Math.max(1, Math.min(60, Number(hoursPerWeek) || 4));
    updatePreferences({
      budget,
      hoursPerWeek: safeHours,
      language,
      preferredWorkMode,
      preferredLocation: preferredLocation.trim() || "Jakarta",
    });
    toast({
      title: "Preferensi belajar & kerja disimpan",
      description: `Target belajar ${safeHours} jam/minggu · Anggaran ${budget}.`,
      variant: "success",
    });
  };

  const handleExportJson = () => {
    const stateSnapshot = loadAppState() ?? useKarieraStore.getState();
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      app: "Kariera",
      data: stateSnapshot,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kariera-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    toast({
      title: "Data diekspor",
      description: "Seluruh data penyimpanan lokal berhasil diunduh sebagai JSON.",
      variant: "success",
    });
  };

  const handleResetDemo = () => {
    resetDemoData();
    toast({
      title: "Data demo dikembalikan",
      description:
        "Kondisi awal akun Rani (skor 62, 3 snapshot, jalur belajar 40%, 3 portofolio, 2 lamaran, 6 aktivitas, streak 4 hari) telah dipulihkan.",
      variant: "success",
    });
  };

  const handleConfirmDeleteAccount = () => {
    if (deleteConfirmText.trim().toUpperCase() !== "HAPUS") return;
    deleteAccount();
    setDeleteDialogOpen(false);
    toast({
      title: "Akun dan data lokal dihapus",
      variant: "default",
    });
    router.push("/masuk");
  };

  if (!hasHydrated) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="soft">
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            Akun &amp; Preferensi
          </Badge>
          <Badge variant="outline">Penyimpanan Lokal Browser</Badge>
        </div>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Pengaturan
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kelola identitas profil, preferensi belajar, tema tampilan, dan
          pencadangan data akunmu.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Profil Mahasiswa</CardTitle>
            <CardDescription>
              Informasi ini tampil pada dashboard dan halaman profil publikmu
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="set-name">Nama lengkap</Label>
                  <Input
                    id="set-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-username">Username publik</Label>
                  <Input
                    id="set-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="rani-puspita"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-1">
                  <Label htmlFor="set-university">Kampus</Label>
                  <Input
                    id="set-university"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-1">
                  <Label htmlFor="set-major">Jurusan</Label>
                  <Input
                    id="set-major"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-1">
                  <Label htmlFor="set-semester">Semester</Label>
                  <Input
                    id="set-semester"
                    type="number"
                    min={1}
                    max={14}
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="set-bio">Bio singkat</Label>
                <Textarea
                  id="set-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="set-primary-role">Peran target utama</Label>
                  <Select
                    id="set-primary-role"
                    value={primaryRoleId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPrimaryRoleId(val);
                      if (!targetRoleIds.includes(val)) {
                        setTargetRoleIds((prev) => [...prev, val]);
                      }
                    }}
                  >
                    {ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Minat peran lainnya</Label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ROLES.map((r) => {
                      const selected = targetRoleIds.includes(r.id);
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleToggleTargetRole(r.id)}
                          className={cn(
                            "min-h-[38px] cursor-pointer rounded-xl border px-3 py-1 text-xs font-semibold transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-foreground hover:bg-primary-soft"
                          )}
                        >
                          {r.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <Button type="submit">
                <Save className="h-4 w-4" aria-hidden="true" />
                Simpan profil
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Preferences & Theme */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Preferensi Belajar &amp; Lowongan</CardTitle>
              <CardDescription>
                Dipakai saat menyusun jadwal belajar dan filter rekomendasi
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSavePreferences} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="pref-budget">Anggaran</Label>
                    <Select
                      id="pref-budget"
                      value={budget}
                      onChange={(e) =>
                        setBudget(e.target.value as "Gratis" | "Semua")
                      }
                    >
                      <option value="Gratis">Gratis</option>
                      <option value="Semua">Semua</option>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pref-hours">Jam / minggu</Label>
                    <Input
                      id="pref-hours"
                      type="number"
                      min={1}
                      max={60}
                      value={hoursPerWeek}
                      onChange={(e) => setHoursPerWeek(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="pref-lang">Bahasa materi</Label>
                    <Select
                      id="pref-lang"
                      value={language}
                      onChange={(e) =>
                        setLanguage(e.target.value as "Indonesia" | "Semua")
                      }
                    >
                      <option value="Indonesia">Indonesia</option>
                      <option value="Semua">Semua</option>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pref-mode">Mode kerja</Label>
                    <Select
                      id="pref-mode"
                      value={preferredWorkMode}
                      onChange={(e) =>
                        setPreferredWorkMode(
                          e.target.value as WorkMode | "Semua"
                        )
                      }
                    >
                      <option value="Semua">Semua</option>
                      <option value="WFO">WFO</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pref-location">Lokasi prioritas</Label>
                  <Input
                    id="pref-location"
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Simpan preferensi
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Tema &amp; Status Mode AI</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mounted ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/60 p-3">
                  <span className="text-sm font-medium text-foreground">
                    Tema tampilan
                  </span>
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={resolvedTheme === "light" ? "default" : "outline"}
                      onClick={() => setTheme("light")}
                    >
                      <Sun className="h-4 w-4" aria-hidden="true" />
                      Terang
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={resolvedTheme === "dark" ? "default" : "outline"}
                      onClick={() => setTheme("dark")}
                    >
                      <Moon className="h-4 w-4" aria-hidden="true" />
                      Gelap
                    </Button>
                  </div>
                </div>
              ) : null}

              <div className="flex items-start gap-3 rounded-xl border border-border bg-primary-soft/45 p-3 text-xs">
                <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-foreground">
                    Status Mode AI: Mode simulasi aktif
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    Seluruh analisis, saran teks, dan rekomendasi dihitung
                    secara deterministik di browser tanpa layanan AI eksternal.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Data Backup, Reset Demo, Delete Account */}
      <Card>
        <CardHeader>
          <CardTitle>Manajemen Data Lokal</CardTitle>
          <CardDescription>
            Unduh cadangan data JSON, pulihkan kondisi demo awal Rani, atau
            hapus akun dari penyimpanan browser ini
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={handleExportJson}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Ekspor data JSON
          </Button>

          <Button type="button" variant="secondary" onClick={handleResetDemo}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset data demo
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              setDeleteConfirmText("");
              setDeleteDialogOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Hapus akun
          </Button>
        </CardContent>
      </Card>

      {/* Delete Account Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent onClose={() => setDeleteDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-danger">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              Konfirmasi Hapus Akun
            </DialogTitle>
            <DialogDescription>
              Tindakan ini akan menghapus seluruh data akun, skill, portofolio,
              lamaran, dan jalur belajar dari penyimpanan lokal browser.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="confirm-delete-input">
              Ketik <strong>HAPUS</strong> untuk mengonfirmasi:
            </Label>
            <Input
              id="confirm-delete-input"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="HAPUS"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteConfirmText.trim().toUpperCase() !== "HAPUS"}
              onClick={handleConfirmDeleteAccount}
            >
              Hapus akun secara permanen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
