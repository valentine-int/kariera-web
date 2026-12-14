import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind CSS classes safely with shadcn/ui conventions. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Clamp a numeric value within [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Format a number in Indonesian Rupiah currency. */
export function formatCurrencyIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format a salary range given in millions of IDR (e.g., 7..10 -> Rp7 jt – Rp10 jt). */
export function formatSalaryMillions(min: number, max: number): string {
  if (min <= 0 && max <= 0) return "";
  return `Rp${min} jt – Rp${max} jt`;
}

/** Format an ISO date string into Indonesian locale (e.g., 14 Des 2026). */
export function formatDateID(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Skill proficiency level descriptions from 0 (Belum tahu) to 5 (Ahli). */
export const SKILL_LEVEL_DESCRIPTIONS: Record<
  number,
  { label: string; description: string }
> = {
  0: {
    label: "Belum tahu",
    description: "Belum pernah mempelajari atau mempraktikkan skill ini.",
  },
  1: {
    label: "Pemula",
    description: "Memahami konsep dasar dan istilah umum melalui tutorial.",
  },
  2: {
    label: "Dasar praktik",
    description: "Mampu membuat bagian sederhana dengan mengikuti panduan.",
  },
  3: {
    label: "Menengah",
    description: "Mampu menyelesaikan tugas nyata secara mandiri pada proyek kecil.",
  },
  4: {
    label: "Mahir",
    description: "Terbiasa menerapkan praktik terbaik dan menyelesaikan kasus kompleks.",
  },
  5: {
    label: "Ahli",
    description: "Mampu merancang arsitektur, mengoptimalkan, dan membimbing orang lain.",
  },
};
