import Link from "next/link";
import { Compass, SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <SearchX className="h-3.5 w-3.5" aria-hidden="true" />
          404 · Halaman Tidak Ditemukan
        </div>
        <h1 className="font-heading text-2xl font-extrabold text-foreground">
          Halaman Belum Tersedia
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tautan yang kamu tuju tidak ditemukan atau sudah dipindahkan.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-dark"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
