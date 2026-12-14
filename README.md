# KARIERA — AI Career & Skill Development Platform

KARIERA adalah prototype platform pengembangan karier dan kompetensi untuk membantu mahasiswa mengenali skill gap, memahami kompetensi yang dibutuhkan role tujuan, merencanakan pembelajaran, membangun portofolio, dan mengeksplorasi peluang kerja.

> **Status:** Prototype frontend lengkap untuk demonstrasi alur end-to-end. Seluruh halaman inti mahasiswa (`Dashboard`, `Skill Gap`, `Kompetensi`, `Belajar`, `Portofolio`, `Profil Publik`, `Karier`, `Lowongan`, `Pengaturan`) beserta placeholder multi-peran dan halaman `403`/`404` telah diimplementasikan.

## Daftar Isi
- [Tujuan](#tujuan-project)
- [Status Fitur](#status-fitur)
- [Teknologi](#teknologi)
- [Menjalankan Project](#menjalankan-project)
- [Struktur Direktori](#struktur-direktori)
- [Data Demo dan Batasan](#data-demo-dan-batasan-prototype)
- [Pengujian](#pengujian)
- [Roadmap Resmi PRD](#roadmap-resmi-prd)
- [Workflow Git](#workflow-git)
- [Dokumentasi](#dokumentasi)

## Tujuan Project
KARIERA bertujuan membantu pengguna:
1. Menilai kompetensi yang dimiliki.
2. Membandingkan skill dengan standar role tujuan.
3. Menentukan prioritas skill yang perlu dikembangkan.
4. Mendapatkan rekomendasi pembelajaran.
5. Mengelola bukti kompetensi melalui portofolio.
6. Memantau perkembangan karier dan peluang kerja.

## Status Fitur

| Modul | Deskripsi | Status |
|---|---|---|
| Foundation | Setup, seed data, types, scoring, matching, storage, dan test awal | Selesai |
| UI & App Layout | Reusable UI, sidebar, topbar, bottom nav, app shell, chart | Selesai |
| Landing Page | Halaman pengenalan produk | Selesai |
| Authentication Demo | Masuk/daftar dan akun demo lokal | Selesai |
| Onboarding | Wizard profil, role target, dan self-assessment | Selesai |
| Dashboard | Readiness, skill gap, progres belajar, dan job match demo | Selesai |
| Skill Gap Analysis | Perbandingan skill dengan kebutuhan role | Selesai |
| Competency Mapping | Radar, heatmap, daftar kompetensi, detail skill | Selesai |
| Learning Path & Recommendation | Rekomendasi belajar berdasarkan skill gap, timeline 3 fase, jadwal mingguan, status & urutan (`/belajar`) | Selesai |
| Portfolio & Public Profile | CRUD portofolio 5 tipe, meter kelengkapan, saran AI lokal, dan halaman publik `/u/[username]` | Selesai |
| Career Tracking | Goal & milestone, kanban lamaran 6 kolom, aktivitas, dan grafik (`/karier`) | Selesai |
| Job Matching | Daftar & detail lowongan, filter query string, hampir cocok, simpan & lamar (`/lowongan`, `/lowongan/[id]`) | Selesai |
| Pengaturan & Manajemen Data | Profil, preferensi, tema terang/gelap, ekspor JSON, reset demo, hapus akun (`/pengaturan`) | Selesai |
| Dashboard multi-peran | Halaman placeholder `/universitas` dan `/perusahaan` ("Segera hadir") serta halaman `403`/`404` | Selesai (placeholder MVP) |
| Polish & Deployment | Audit aksesibilitas, performa, SEO, responsivitas, deploy | Siap uji demo lokal (deploy belum dilakukan) |

Status ini merujuk pada implementasi prototype di repository, bukan klaim bahwa seluruh ruang lingkup PRD telah selesai.

## Teknologi
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Zustand
- Recharts
- Framer Motion
- React Hook Form dan Zod
- next-themes
- Vitest
- Lucide React

## Menjalankan Project

### Persyaratan
- Node.js (disarankan Node.js 20 LTS)
- npm
- Git

### Clone repository
```bash
git clone <REPOSITORY_URL>
cd kariera-web
```
Ganti `<REPOSITORY_URL>` dengan URL repository GitHub.

### Install dependencies
```bash
npm install
```

### Jalankan development server
```bash
npm run dev
```

Buka `http://localhost:3000`. Hentikan server dengan `Ctrl + C`.

## Struktur Direktori

```text
kariera-web/
├── docs/                       # Dokumen acuan project
├── public/                     # Asset statis
├── src/
│   ├── app/
│   │   ├── (app)/
│   │   │   ├── belajar/
│   │   │   ├── dashboard/
│   │   │   ├── karier/
│   │   │   ├── kompetensi/
│   │   │   ├── lowongan/
│   │   │   ├── pengaturan/
│   │   │   ├── perusahaan/
│   │   │   ├── portofolio/
│   │   │   ├── skill-gap/
│   │   │   └── universitas/
│   │   ├── (auth)/
│   │   │   ├── masuk/
│   │   │   └── daftar/
│   │   ├── 403/
│   │   ├── onboarding/
│   │   ├── u/[username]/
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── charts/
│   │   ├── layout/
│   │   ├── learning/
│   │   ├── portfolio/
│   │   └── ui/
│   ├── data/                    # JSON seed data
│   ├── lib/                     # Scoring, matching, recommend, learning-path, portfolio, mock-ai, store, storage, helpers
│   └── types/
├── tests/
├── package.json
└── README.md
```

Ini adalah struktur ringkas. Periksa direktori `src/` untuk melihat seluruh file aktual.

## Data Demo dan Batasan Prototype
Versi saat ini menggunakan:
- JSON seed data di repository (17 skill, 3 peran, 16 kursus, 6 lowongan).
- Zustand untuk state aplikasi.
- `localStorage` untuk penyimpanan data lokal browser (`kariera_app_state_v1` beserta kunci tersinkronisasi `portfolioItems`, `applications`, `goals`, `activities`, dan `learningPaths`).
- Scoring dan matching deterministik.
- **Simulasi fitur AI lokal** melalui `src/lib/mock-ai.ts` (jeda simulasi, hasil deterministik berbasis data pengguna, tanpa API key/LLM eksternal, ditandai badge `"Ringkasan dibuat tanpa AI"`).

### Daftar Akun Demo
- **Rani Puspita** (`rani@demo.kariera.id`, username publik: `rani-puspita`, Universitas: UPNVJ S1 Informatika Semester 6, Peran utama: `R01 Frontend Developer`, skor awal `62`, skor kecocokan `J01` = `84`, 3 snapshot, 1 jalur belajar progres `40%`, 3 item portofolio, 2 lamaran, 6 aktivitas, streak `4` hari) — dapat diakses langsung melalui tombol **Coba Demo** atau dipulihkan lewat **Reset data demo**.

Batasan:
- Belum menggunakan backend atau database.
- Autentikasi masih simulasi lokal, bukan autentikasi produksi.
- Simulasi analisis/rekomendasi tidak boleh diklaim sebagai hasil AI eksternal.
- Data skill, role, kursus, lowongan, statistik, dan perusahaan dapat berupa data simulasi untuk demonstrasi akademik.
- Data `localStorage` tidak otomatis tersinkronisasi antarperangkat.
- Jangan commit password, API key, token, atau data pribadi.

## Pengujian

Jalankan sebelum menyelesaikan perubahan:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

| Perintah | Tujuan |
|---|---|
| `npm run lint` | Memeriksa aturan/kualitas kode |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run test` | Menjalankan unit test |
| `npm run build` | Memastikan production build berhasil |

Hasil terakhir yang dilaporkan setelah penyelesaian seluruh alur halaman:
- ESLint: lolos.
- TypeScript typecheck: lolos.
- Unit test: 25/25 lolos (`tests/scoring.test.ts`, `tests/matching.test.ts`, `tests/learning-path.test.ts`, `tests/platform-flows.test.ts`).
- Production build: lolos (19 rute terkompilasi).

Jalankan ulang seluruh pemeriksaan setelah ada perubahan kode; hasil di atas bukan jaminan untuk perubahan berikutnya.

## Roadmap Resmi PRD

**Penting: nama fase pada PRD berbeda dari label milestone kerja yang sempat digunakan selama implementasi.** Gunakan pemetaan resmi berikut agar pembagian tugas tidak rancu.

| Fase resmi PRD | Cakupan PRD | Kondisi saat ini |
|---|---|---|
| M0 — Fondasi | Setup, design tokens, layout dasar, seed data, types, scoring, tests | Fondasi selesai |
| M1 — Inti | Landing, auth demo, onboarding, dashboard, Skill Gap, Kompetensi (F0–F3) | Fitur inti yang tercantum sudah diimplementasikan |
| M2 — Belajar & Portofolio | Learning recommendation/path, portofolio, halaman publik (F4–F5) | Selesai (`/belajar`, `/portofolio`, `/u/[username]`) |
| M3 — Karier & Lowongan | Career tracker dan job matching (F6–F7) | Selesai (`/karier`, `/lowongan`, `/lowongan/[id]`) |
| M4 — Multi-peran | Dashboard universitas dan perusahaan (F8–F9) | Placeholder MVP (`/universitas`, `/perusahaan` menampilkan "Segera hadir") |
| M5 — Polish & Deploy | Aksesibilitas, performa, empty/error state, SEO, uji responsif, deployment Vercel, dokumentasi | Uji build, lint, typecheck, dan unit test lokal lulus; deployment eksternal belum dilakukan |

### Pemetaan label kerja yang sempat digunakan

Selama pengerjaan, label M0, M2, M3, M4, dan M5 pernah dipakai sebagai pemecahan tugas internal agar pekerjaan agent lebih kecil. Label tersebut **bukan penomoran fase resmi PRD**.

| Label pada percakapan/pengerjaan | Hubungannya dengan fase resmi PRD |
|---|---|
| M0 — Foundation | Bagian dari PRD M0 — Fondasi |
| M2 — UI Components & App Layout | Penyelesaian komponen/layout yang termasuk PRD M0 — Fondasi |
| M3 — Landing, Auth, Onboarding, Dashboard | Bagian dari PRD M1 — Inti |
| M4 — Skill Gap & Competency Mapping | Melengkapi cakupan PRD M1 — Inti |
| M5 — Learning Path & Recommendation | Bagian modul Belajar pada PRD M2 — Belajar & Portofolio |
| Lanjutan — Seluruh Sisa Halaman | Melengkapi PRD M2 (Portofolio & Profil Publik), PRD M3 (Karier & Lowongan), Pengaturan, serta placeholder M4 dan halaman 403/404 |

Dengan demikian, seluruh alur demonstrasi frontend dari awal hingga akhir (PRD M0–M3 dan placeholder M4) telah selesai diimplementasikan dan siap didemokan secara lokal.


## Workflow Git

Sebelum mulai:
```bash
git checkout main
git pull origin main
```

Buat branch fitur:
```bash
git checkout -b feat/nama-fitur
```

Setelah perubahan selesai dan pengujian lolos:
```bash
git add .
git commit -m "feat: describe your change"
git push -u origin feat/nama-fitur
```

Ajukan Pull Request ke `main` untuk review sebelum merge. Untuk project individu yang dikerjakan langsung di `main`, pastikan perubahan diuji dan checkpoint commit tersedia.

## Dokumentasi
Dokumen acuan disimpan di `docs/`:
- **PRD Kariera** — kebutuhan produk, user stories, sitemap, acceptance criteria, seed data, dan roadmap resmi.
- **Master Prompt Kariera** — aturan implementasi teknis, batasan arsitektur, keputusan build, dan urutan eksekusi.

Jika instruksi berbeda, ikuti keputusan yang dinyatakan mengikat dalam Master Prompt dan catat asumsi implementasi yang relevan.
