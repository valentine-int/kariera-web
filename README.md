# KARIERA — AI Career & Skill Development Platform

KARIERA adalah prototype platform pengembangan karier dan kompetensi untuk membantu mahasiswa mengenali skill gap, memahami kompetensi yang dibutuhkan role tujuan, merencanakan pembelajaran, membangun portofolio, dan mengeksplorasi peluang kerja.

> **Status:** Prototype frontend dalam pengembangan. Checkpoint implementasi terakhir mencakup foundation, UI/layout, landing page, autentikasi demo, onboarding, dashboard, Skill Gap Analysis, Competency Mapping, serta Learning Path & Learning Recommendation (`/belajar`).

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
| Learning Path & Recommendation | Rekomendasi belajar berdasarkan skill gap, timeline 3 fase, status & urutan | Selesai |
| Portfolio & Public Profile | CRUD portofolio dan halaman publik | Belum dikerjakan |
| Career Tracking | Goal, milestone, dan application tracker | Belum dikerjakan |
| Job Matching | Daftar/detail lowongan dan penjelasan kecocokan | Belum dikerjakan sebagai halaman lengkap |
| Dashboard multi-peran | Dashboard universitas dan perusahaan | Ditunda/placeholder untuk MVP |
| Polish & Deployment | Audit aksesibilitas, performa, SEO, responsivitas, deploy | Belum selesai |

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
│   │   │   ├── skill-gap/
│   │   │   └── kompetensi/
│   │   ├── (auth)/
│   │   │   ├── masuk/
│   │   │   └── daftar/
│   │   ├── onboarding/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── charts/
│   │   ├── layout/
│   │   ├── learning/
│   │   └── ui/
│   ├── data/                    # JSON seed data
│   ├── lib/                     # Scoring, matching, learning-path, mock-ai, store, storage, helpers
│   └── types/
├── tests/
├── package.json
└── README.md
```

Ini adalah struktur ringkas. Periksa direktori `src/` untuk melihat seluruh file aktual.

## Data Demo dan Batasan Prototype
Versi saat ini menggunakan:
- JSON seed data di repository.
- Zustand untuk state aplikasi.
- `localStorage` untuk penyimpanan data lokal browser.
- Scoring dan matching deterministik.
- Akun demo melalui tombol **Coba Demo**.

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

Hasil terakhir yang dilaporkan pada checkpoint M5 (Learning Path & Learning Recommendation):
- ESLint: lolos.
- TypeScript typecheck: lolos.
- Unit test: 19/19 lolos (`tests/scoring.test.ts`, `tests/matching.test.ts`, `tests/learning-path.test.ts`).
- Production build: lolos.

Jalankan ulang seluruh pemeriksaan setelah ada perubahan kode; hasil di atas bukan jaminan untuk perubahan berikutnya.

## Roadmap Resmi PRD

**Penting: nama fase pada PRD berbeda dari label milestone kerja yang sempat digunakan selama implementasi.** Gunakan pemetaan resmi berikut agar pembagian tugas tidak rancu.

| Fase resmi PRD | Cakupan PRD | Kondisi saat ini |
|---|---|---|
| M0 — Fondasi | Setup, design tokens, layout dasar, seed data, types, scoring, tests | Fondasi selesai |
| M1 — Inti | Landing, auth demo, onboarding, dashboard, Skill Gap, Kompetensi (F0–F3) | Fitur inti yang tercantum sudah diimplementasikan |
| M2 — Belajar & Portofolio | Learning recommendation/path, portofolio, halaman publik (F4–F5) | Sebagian selesai (Belajar `/belajar` selesai; Portofolio & Halaman Publik belum selesai) |
| M3 — Karier & Lowongan | Career tracker dan job matching (F6–F7) | Belum selesai |
| M4 — Multi-peran | Dashboard universitas dan perusahaan (F8–F9) | Ditunda untuk demo MVP; route placeholder mengikuti keputusan build |
| M5 — Polish & Deploy | Aksesibilitas, performa, empty/error state, SEO, uji responsif, deployment Vercel, dokumentasi | Belum selesai |

### Pemetaan label kerja yang sempat digunakan

Selama pengerjaan, label M0, M2, M3, M4, dan M5 pernah dipakai sebagai pemecahan tugas internal agar pekerjaan agent lebih kecil. Label tersebut **bukan penomoran fase resmi PRD**.

| Label pada percakapan/pengerjaan | Hubungannya dengan fase resmi PRD |
|---|---|
| M0 — Foundation | Bagian dari PRD M0 — Fondasi |
| M2 — UI Components & App Layout | Penyelesaian komponen/layout yang termasuk PRD M0 — Fondasi |
| M3 — Landing, Auth, Onboarding, Dashboard | Bagian dari PRD M1 — Inti |
| M4 — Skill Gap & Competency Mapping | Melengkapi cakupan PRD M1 — Inti |
| M5 — Learning Path & Recommendation | Bagian modul Belajar pada PRD M2 — Belajar & Portofolio; Portofolio & Halaman Publik masih harus dikerjakan |

Dengan demikian, berdasarkan laporan implementasi yang tersedia, posisi project secara resmi adalah **PRD M0 dan PRD M1 selesai, sedangkan PRD M2 — Belajar & Portofolio sedang berjalan** (fitur Belajar selesai, Portofolio dan Halaman Publik berikutnya).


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
