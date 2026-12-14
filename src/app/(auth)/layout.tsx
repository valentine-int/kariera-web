import type { ReactNode } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="font-heading text-base font-extrabold tracking-tight text-primary">
            KARIERA
          </span>
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          Kembali ke beranda
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-md">{children}</main>

      <footer className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground">
        Data pada versi ini adalah simulasi lokal untuk keperluan demonstrasi
        akademik.
      </footer>
    </div>
  );
}
