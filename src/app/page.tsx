"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  FolderKanban,
  GraduationCap,
  Menu,
  Moon,
  Radar,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { AiBadge } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/toast";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PROBLEM_STATS = [
  {
    source: "BPS (Sakernas)",
    tag: "Data Simulasi Demo",
    metric: "1 dari 3",
    title: "Lulusan perlu penyesuaian kompetensi awal",
    detail:
      "Ilustrasi ketidakcocokan antara materi kuliah umum dan keterampilan teknis yang diminta posisi entry-level. Rujuk rilis resmi Sakernas BPS untuk angka laporan.",
  },
  {
    source: "Komdigi",
    tag: "Data Simulasi Demo",
    metric: "600 rb+",
    title: "Kebutuhan talenta digital terampil per tahun",
    detail:
      "Ilustrasi proyeksi kebutuhan SDM digital lintas sektor. Rujuk publikasi resmi Kementerian Komunikasi dan Digital untuk data aktual.",
  },
  {
    source: "Survei Kesiapan Karier",
    tag: "Data Simulasi Demo",
    metric: "68%",
    title: "Mahasiswa belajar tanpa peta prioritas gap",
    detail:
      "Ilustrasi kecenderungan belajar acak tanpa pemetaan peran target, sehingga waktu belajar tidak fokus menutup kekurangan terbesar.",
  },
];

const FEATURE_CARDS = [
  {
    icon: BarChart3,
    title: "Analisis Skill Gap Terukur",
    description:
      "Hitung skor kesiapan 0–100 secara deterministik dan lihat skill mana yang paling menahan kesiapanmu.",
  },
  {
    icon: Radar,
    title: "Peta Kompetensi Visual",
    description:
      "Bandingkan profilmu dengan standar industri melalui radar 4 kategori dan heatmap status yang jelas.",
  },
  {
    icon: BookOpen,
    title: "Jalur Belajar Terjadwal",
    description:
      "Susun jadwal belajar 3 fase yang menyesuaikan ketersediaan jam belajarmu per minggu.",
  },
  {
    icon: FolderKanban,
    title: "Portofolio & Pelacak Karier",
    description:
      "Dokumentasikan proyek serta sertifikat sebagai bukti skill dan pantau progres lamaranmu di kanban.",
  },
  {
    icon: Briefcase,
    title: "Pencocokan Lowongan",
    description:
      "Temukan lowongan dengan skor kecocokan transparan serta daftar skill kurang yang bisa langsung ditutup.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Isi profil & nilai skill",
    description:
      "Pilih 1–3 peran target dan nilai penguasaan skill saat ini pada skala 0–5 dengan panduan level yang jelas.",
  },
  {
    step: "02",
    title: "Pahami skor & gap prioritas",
    description:
      "Lihat skor kesiapan, rincian bobot gap dari yang paling kritis, serta simulasi perubahan skor secara langsung.",
  },
  {
    step: "03",
    title: "Tutup gap & lamar lowongan",
    description:
      "Ikuti jalur belajar terstruktur, tambahkan bukti portofolio, dan lamar lowongan dengan kecocokan tertinggi.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara Kariera menghitung skor kesiapan?",
    a: "Skor kesiapan dihitung secara transparan dari rasio level skill yang kamu miliki terhadap standar peran target dengan bobot kepentingan (Penting = 3, Cukup penting = 2, Pelengkap = 1).",
  },
  {
    q: "Apakah perlu menyiapkan CV atau akun khusus untuk mencoba?",
    a: "Tidak wajib. Kamu bisa langsung menekan tombol 'Coba Demo' untuk masuk menggunakan akun contoh Rani Puspita dengan data lengkap yang bisa direset kapan saja.",
  },
  {
    q: "Di mana data profil, portofolio, dan lamaran saya disimpan?",
    a: "Pada versi demonstrasi akademik ini, seluruh data pengguna disimpan secara lokal di browser (localStorage) tanpa dikirim ke server eksternal.",
  },
  {
    q: "Apakah lowongan dan statistik pada halaman ini data asli?",
    a: "Tidak. Seluruh data lowongan, perusahaan, dan statistik adalah data simulasi untuk keperluan demonstrasi akademik.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { toast } = useToast();
  const loginAsDemo = useKarieraStore((s) => s.loginAsDemo);

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleTryDemo = () => {
    loginAsDemo();
    toast({
      title: "Masuk sebagai Rani Puspita",
      description: "Akun demo aktif dengan skor kesiapan 62 (Berkembang).",
      variant: "success",
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-extrabold tracking-tight text-primary">
              Kariera
            </span>
          </Link>

          <nav
            aria-label="Navigasi landing"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
          >
            <a href="#fitur" className="transition-colors hover:text-primary">
              Fitur
            </a>
            <a href="#cara-kerja" className="transition-colors hover:text-primary">
              Cara Kerja
            </a>
            <a href="#ekosistem" className="transition-colors hover:text-primary">
              Kampus & Perusahaan
            </a>
            <a href="#faq" className="transition-colors hover:text-primary">
              FAQ
            </a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {mounted ? (
              <button
                type="button"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
                aria-label="Ubah tema tampilan"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-foreground hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>
            ) : null}
            <Link
              href="/masuk"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-dark"
            >
              Mulai Analisis Gratis
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-foreground hover:bg-primary-soft md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-2 text-sm font-medium">
              <a
                href="#fitur"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 hover:bg-primary-soft"
              >
                Fitur
              </a>
              <a
                href="#cara-kerja"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 hover:bg-primary-soft"
              >
                Cara Kerja
              </a>
              <a
                href="#ekosistem"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 hover:bg-primary-soft"
              >
                Kampus & Perusahaan
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 hover:bg-primary-soft"
              >
                FAQ
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                <Link
                  href="/masuk"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Mulai Analisis Gratis
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge variant="soft" className="mb-4 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Platform Pemetaan Kompetensi Mahasiswa Indonesia
              </Badge>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
                Ketahui skill yang kurang, susun langkah berikutnya
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Kariera memetakan kompetensi kamu terhadap standar industri, lalu
                menyusun rencana belajar dan mencocokkan lowongan yang sesuai.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Mulai Analisis Gratis
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleTryDemo}
                  className="bg-surface"
                >
                  Coba Demo
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  Skor kesiapan deterministik 0–100
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  Rekomendasi jalur belajar 3 fase
                </span>
              </div>
            </div>

            {/* Mockup Dasbor */}
            <div className="lg:col-span-6">
              <Card className="overflow-hidden border-border bg-surface shadow-lg">
                <div className="flex items-center justify-between border-b border-border bg-primary-soft/60 px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                    <span className="text-xs font-semibold text-primary">
                      Pratinjau Dasbor — Rani Puspita
                    </span>
                  </div>
                  <Badge variant="soft">Frontend Developer</Badge>
                </div>
                <CardContent className="space-y-5 p-5 sm:p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border bg-background/60 p-4">
                      <p className="text-xs font-semibold text-muted-foreground">
                        Kesiapan kamu
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-heading text-4xl font-extrabold text-primary">
                          62
                        </span>
                        <Badge variant="warning">Berkembang</Badge>
                      </div>
                      <Progress value={62} className="mt-3" />
                      <p className="mt-2 text-xs text-muted-foreground">
                        Total gap berbobot: 27 dari 71
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-background/60 p-4">
                      <p className="text-xs font-semibold text-muted-foreground">
                        Lowongan Paling Cocok
                      </p>
                      <p className="mt-2 font-heading text-sm font-bold text-foreground">
                        Frontend Developer — PT Nusantara Digital
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <Badge variant="soft">Kecocokan: 84%</Badge>
                        <span className="text-xs text-muted-foreground">
                          Jakarta · Full time
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 rounded-2xl border border-border p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-foreground">
                        Prioritas Gap Teratas
                      </p>
                      <AiBadge />
                    </div>
                    {[
                      { name: "JavaScript", cur: 2, req: 4, tag: "Kritis", variant: "danger" as const },
                      { name: "React", cur: 2, req: 4, tag: "Kritis", variant: "danger" as const },
                      { name: "TypeScript", cur: 1, req: 3, tag: "Sedang", variant: "warning" as const },
                    ].map((gap) => (
                      <div
                        key={gap.name}
                        className="flex items-center justify-between gap-2 rounded-xl bg-background/70 px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-foreground">
                          {gap.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">
                            Level {gap.cur} / {gap.req}
                          </span>
                          <Badge variant={gap.variant}>{gap.tag}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Bar Masalah (3 Statistik + Catatan Sumber Resmi & Label Simulasi) */}
        <section className="border-y border-border bg-surface py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold tracking-wider text-primary uppercase">
                  Latar Belakang Masalah
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-foreground">
                  Mengapa pemetaan skill sejak kuliah itu penting?
                </h2>
              </div>
              <Badge variant="muted">Data Simulasi untuk Demonstrasi Akademik</Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {PROBLEM_STATS.map((item) => (
                <Card key={item.source} className="bg-background/50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary">
                        Sumber: {item.source}
                      </span>
                      <Badge variant="outline">{item.tag}</Badge>
                    </div>
                    <p className="pt-2 font-heading text-3xl font-extrabold text-primary">
                      {item.metric}
                    </p>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 5 Kartu Fitur */}
        <section id="fitur" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-primary uppercase">
              Fitur Utama
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Satu alur terhubung dari analisis sampai melamar
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CARDS.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Cara Kerja 3 Langkah */}
        <section id="cara-kerja" className="border-y border-border bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="text-center">
              <p className="text-xs font-bold tracking-wider text-primary uppercase">
                Cara Kerja
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Tiga langkah singkat menuju kesiapan karier
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-background/60 p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cuplikan Hasil Analisis */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <Card className="overflow-hidden border-primary/20 bg-surface">
            <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="soft">Cuplikan Hasil Analisis</Badge>
                  <AiBadge />
                </div>
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  Penjelasan yang spesifik dan jujur, bukan sekadar angka
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  &ldquo;Kesiapan kamu untuk peran Frontend Developer saat ini
                  berada di skor <strong className="text-foreground">62 (Berkembang)</strong>.
                  JavaScript dan React paling menahan skor kamu: keduanya butuh
                  level 4, sementara kamu di level 2. Mulailah dengan modul
                  JavaScript 12 jam lalu lanjutkan React Fundamental.&rdquo;
                </p>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/70 p-5 lg:col-span-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-muted-foreground">Peran Target</span>
                  <span className="font-bold text-foreground">Frontend Developer</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-muted-foreground">Skor Kesiapan</span>
                  <span className="font-bold text-primary">62 / 100 (Berkembang)</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-muted-foreground">Estimasi Belajar</span>
                  <span className="font-bold text-foreground">4 jam/minggu · 10 minggu</span>
                </div>
                <Button onClick={handleTryDemo} className="mt-2 w-full">
                  Jelajahi Akun Demo Rani
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* Untuk Universitas dan Perusahaan */}
        <section id="ekosistem" className="border-y border-border bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wider text-primary uppercase">
                Ekosistem Kampus & Industri
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Dirancang juga untuk universitas dan perusahaan
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <Card className="bg-background/50">
                <CardHeader>
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle>Untuk Universitas & Career Center</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Membantu unit karier kampus memantau gambaran agregat kesiapan
                    kompetensi mahasiswa per program studi sebagai masukan
                    kurikulum dan pelatihan tambahan.
                  </p>
                  <Link
                    href="/universitas"
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    Lihat Halaman Universitas
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-background/50">
                <CardHeader>
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle>Untuk Perusahaan & Recruiter</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Memudahkan penyaringan kandidat entry-level berdasarkan bukti
                    portofolio dan pemetaan kompetensi yang relevan dengan syarat
                    lowongan.
                  </p>
                  <Link
                    href="/perusahaan"
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    Lihat Halaman Perusahaan
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold tracking-wider text-primary uppercase">
              Pertanyaan Umum
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Hal yang sering ditanyakan
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm font-bold text-foreground hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-muted-foreground transition-transform",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA Akhir */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground shadow-lg sm:px-12">
            <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
              Siap melihat peta skill dan langkah belajarmu?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
              Mulai analisis dari awal atau coba langsung akun demo mahasiswa
              yang sudah terisi lengkap.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/daftar"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-surface px-6 py-3 text-sm font-bold text-primary shadow-sm transition-colors hover:bg-primary-soft"
              >
                Mulai Analisis Gratis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Button
                size="lg"
                variant="outline"
                onClick={handleTryDemo}
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-dark"
              >
                Coba Demo
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-extrabold text-primary">
                Kariera
              </span>
            </div>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted-foreground">
              Data lowongan, perusahaan, dan statistik pada versi ini adalah
              data simulasi untuk keperluan demonstrasi akademik.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-muted-foreground">
            <Link href="/masuk" className="hover:text-primary">
              Masuk
            </Link>
            <Link href="/daftar" className="hover:text-primary">
              Daftar
            </Link>
            <Link href="/universitas" className="hover:text-primary">
              Universitas
            </Link>
            <Link href="/perusahaan" className="hover:text-primary">
              Perusahaan
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
