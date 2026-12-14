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
  Sun,
  X,
} from "lucide-react";
import { AiBadge } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/toast";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PROBLEM_STATS = [
  {
    source: "BPS (Sakernas)",
    tag: "Simulasi Demo",
    metric: "1 dari 3",
    title: "Lulusan perlu penyesuaian kemampuan awal",
    detail:
      "Gambaran kesenjangan antara materi kuliah dan kebutuhan posisi pemula.",
  },
  {
    source: "Komdigi",
    tag: "Simulasi Demo",
    metric: "600 rb+",
    title: "Kebutuhan talenta digital per tahun",
    detail:
      "Proyeksi kebutuhan SDM digital lintas industri setiap tahunnya.",
  },
  {
    source: "Survei Kesiapan Karier",
    tag: "Simulasi Demo",
    metric: "68%",
    title: "Mahasiswa belajar tanpa peta prioritas",
    detail:
      "Belajar tanpa arah membuat waktu habis pada materi yang kurang relevan.",
  },
];

const FEATURE_CARDS = [
  {
    icon: BarChart3,
    title: "Cek kesiapan & prioritas belajar",
    description:
      "Lihat skor kesiapanmu dan kemampuan mana yang paling perlu ditingkatkan.",
  },
  {
    icon: Radar,
    title: "Peta kemampuan visual",
    description:
      "Bandingkan posisimu saat ini dengan standar peran yang kamu tuju.",
  },
  {
    icon: BookOpen,
    title: "Rencana belajar bertahap",
    description:
      "Jadwal belajar 3 fase yang menyesuaikan waktu luangmu setiap minggu.",
  },
  {
    icon: FolderKanban,
    title: "Portofolio & catatan lamaran",
    description:
      "Simpan bukti karya terbaikmu dan pantau progres lamaran kerja.",
  },
  {
    icon: Briefcase,
    title: "Lowongan yang cocok",
    description:
      "Temukan lowongan dengan tingkat kecocokan jelas dan saran persiapan.",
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
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Top Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="font-heading text-base font-extrabold tracking-tight text-primary">
              KARIERA
            </span>
          </Link>

          <nav
            aria-label="Navigasi landing"
            className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"
          >
            <a href="#fitur" className="transition-colors hover:text-primary">
              Fitur
            </a>
            <a href="#cara-kerja" className="transition-colors hover:text-primary">
              Cara Kerja
            </a>
            <a href="#ekosistem" className="transition-colors hover:text-primary">
              Kampus &amp; Perusahaan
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
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-foreground hover:bg-primary-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            ) : null}
            <Link
              href="/masuk"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft/60"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-dark"
            >
              Mulai Analisis Gratis
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-foreground hover:bg-primary-soft/60 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1 text-sm font-medium">
              <a
                href="#fitur"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 hover:bg-primary-soft/50"
              >
                Fitur
              </a>
              <a
                href="#cara-kerja"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 hover:bg-primary-soft/50"
              >
                Cara Kerja
              </a>
              <a
                href="#ekosistem"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 hover:bg-primary-soft/50"
              >
                Kampus &amp; Perusahaan
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 hover:bg-primary-soft/50"
              >
                FAQ
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                <Link
                  href="/masuk"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-foreground"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Mulai Analisis Gratis
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="pt-16">
        {/* Editorial Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="mb-3 text-xs font-semibold text-primary">
                Teman belajar dan persiapan karier mahasiswa
              </p>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-[44px] sm:leading-[1.15]">
                Kenali kemampuan yang kurang, lalu susun langkah belajarmu
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
                Kariera membantumu melihat seberapa siap kamu menuju peran karier
                impian, menyusun rencana belajar yang realistis, dan menemukan
                lowongan yang sesuai.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  Skor kesiapan jelas 0–100
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  Rencana belajar terstruktur dan pelacak lamaran
                </span>
              </div>
            </div>

            {/* Structured Product Preview Window */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_8px_30px_rgba(31,58,110,0.08)]">
                <div className="flex items-center justify-between border-b border-border bg-background/70 px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-xs font-semibold text-foreground">
                      Contoh tampilan akun Rani Puspita
                    </span>
                  </div>
                  <Badge variant="soft">Frontend Developer</Badge>
                </div>

                <div className="divide-y divide-border p-5 sm:p-6">
                  <div className="grid gap-6 pb-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        Kesiapan kariermu
                      </p>
                      <div className="mt-2 flex items-baseline gap-2.5">
                        <span className="tabular-nums text-4xl font-bold text-primary">
                          62
                        </span>
                        <Badge variant="warning">Berkembang</Badge>
                      </div>
                      <Progress value={62} className="mt-3" />
                      <p className="mt-2 tabular-nums text-xs text-muted-foreground">
                        Selisih berbobot 27 dari 71
                      </p>
                    </div>

                    <div className="border-t border-border pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                      <p className="text-xs font-semibold text-muted-foreground">
                        Lowongan yang cocok untukmu
                      </p>
                      <p className="mt-2 text-sm font-semibold text-foreground">
                        Frontend Developer di PT Nusantara Digital
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <Badge variant="soft" className="tabular-nums">
                          Kecocokan 84%
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Jakarta · Full time
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold text-foreground">
                        Kemampuan yang perlu ditingkatkan
                      </p>
                      <AiBadge />
                    </div>
                    <div className="divide-y divide-border border-t border-border">
                      {[
                        { name: "JavaScript", cur: 2, req: 4, tag: "Kritis", variant: "danger" as const },
                        { name: "React", cur: 2, req: 4, tag: "Kritis", variant: "danger" as const },
                        { name: "TypeScript", cur: 1, req: 3, tag: "Sedang", variant: "warning" as const },
                      ].map((gap) => (
                        <div
                          key={gap.name}
                          className="flex items-center justify-between py-2.5 text-xs"
                        >
                          <span className="font-semibold text-foreground">
                            {gap.name}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="tabular-nums text-muted-foreground">
                              Level {gap.cur} / {gap.req}
                            </span>
                            <Badge variant={gap.variant}>{gap.tag}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Metrics Band (Editorial Hairline Columns) */}
        <section className="border-y border-border bg-surface py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold text-primary">
                  Kenapa ini penting?
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-foreground">
                  Mengapa mempersiapkan kemampuan sejak kuliah itu penting?
                </h2>
              </div>
              <Badge variant="muted">Data simulasi untuk demonstrasi</Badge>
            </div>

            <div className="grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
              {PROBLEM_STATS.map((item) => (
                <div key={item.source} className="py-6 md:px-6 md:first:pl-0 md:last:pr-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary">
                      {item.source}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {item.tag}
                    </span>
                  </div>
                  <p className="mt-3 tabular-nums text-3xl font-bold text-foreground">
                    {item.metric}
                  </p>
                  <h3 className="mt-1.5 font-heading text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Presentation (Editorial Split Layout) */}
        <section id="fitur" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-primary">
                Fitur utama
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Satu alur rapi dari cek kemampuan hingga melamar kerja
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Dibuat agar mahasiswa tahu kemampuan apa yang perlu dipelajari
                terlebih dahulu sebelum mengirim lamaran.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              {FEATURE_CARDS.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className={cn(
                      "rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/35",
                      index === 0 && "sm:col-span-2"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-semibold text-foreground">
                          {feature.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works — Numbered Editorial Steps */}
        <section id="cara-kerja" className="border-y border-border bg-surface py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-primary">
                Cara kerja
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Tiga langkah sederhana untuk memulai
              </h2>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="border-t-2 border-primary pt-5">
                  <span className="tabular-nums text-xs font-bold text-primary">
                    Langkah {item.step}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-semibold text-foreground">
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

        {/* Analysis Spotlight */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="grid divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              <div className="space-y-4 p-6 sm:p-8 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-primary">
                    Contoh hasil analisis
                  </span>
                  <AiBadge />
                </div>
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  Penjelasan yang jelas dan jujur, bukan sekadar angka
                </h2>
                <p className="border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  &ldquo;Kesiapanmu untuk menjadi Frontend Developer saat ini
                  berada di skor <strong className="text-foreground">62 (Berkembang)</strong>.
                  JavaScript dan React masih di level 2, padahal targetnya level 4.
                  Kamu bisa mulai dari materi JavaScript 12 jam lalu lanjut ke React.&rdquo;
                </p>
              </div>

              <div className="flex flex-col justify-between gap-4 bg-background/45 p-6 sm:p-8 lg:col-span-5">
                <div className="divide-y divide-border text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-muted-foreground">Peran Target</span>
                    <span className="font-semibold text-foreground">
                      Frontend Developer
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-muted-foreground">Skor Kesiapan</span>
                    <span className="tabular-nums font-bold text-primary">
                      62 / 100 (Berkembang)
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-muted-foreground">Estimasi Belajar</span>
                    <span className="tabular-nums font-semibold text-foreground">
                      4 jam/minggu · 10 minggu
                    </span>
                  </div>
                </div>
                <Button onClick={handleTryDemo} className="w-full">
                  Jelajahi Akun Demo Rani
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Campus & Industry Ecosystem */}
        <section id="ekosistem" className="border-y border-border bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-primary">
                Untuk kampus dan perusahaan
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Terhubung juga dengan kampus dan perekrut
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-background/45 p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Untuk Universitas &amp; Career Center
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Membantu unit karier kampus memantau gambaran agregat kesiapan
                  kompetensi mahasiswa per program studi sebagai masukan
                  kurikulum dan pelatihan tambahan.
                </p>
                <Link
                  href="/universitas"
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Lihat Halaman Universitas
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="rounded-xl border border-border bg-background/45 p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Untuk Perusahaan &amp; Recruiter
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Memudahkan penyaringan kandidat entry-level berdasarkan bukti
                  portofolio dan pemetaan kompetensi yang relevan dengan syarat
                  lowongan.
                </p>
                <Link
                  href="/perusahaan"
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Lihat Halaman Perusahaan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold text-primary">
              Pertanyaan umum
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Yang sering ditanyakan
            </h2>
          </div>

          <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-surface">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
            <h2 className="font-heading text-2xl font-bold sm:text-3xl">
              Siap melihat peta skill dan langkah belajarmu?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
              Mulai analisis dari awal atau coba langsung akun demo mahasiswa
              yang sudah terisi lengkap.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/daftar"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-surface px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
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
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-heading text-sm font-extrabold tracking-tight text-primary">
                KARIERA
              </span>
            </div>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted-foreground">
              Data lowongan, perusahaan, dan statistik pada versi ini adalah
              data simulasi untuk keperluan demonstrasi akademik.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-muted-foreground">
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
