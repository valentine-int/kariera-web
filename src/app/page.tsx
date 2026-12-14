export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-4 inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
        Kariera — Fondasi M0
      </span>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
        Ketahui skill yang kurang, susun langkah berikutnya
      </h1>
      <p className="mt-4 max-w-2xl text-base text-muted-foreground">
        Kariera memetakan kompetensi kamu terhadap standar industri, lalu
        menyusun rencana belajar dan mencocokkan lowongan yang sesuai.
      </p>
    </main>
  );
}
