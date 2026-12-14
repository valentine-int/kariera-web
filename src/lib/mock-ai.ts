import { ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import type {
  LearningPath,
  PortfolioItem,
  PortfolioItemType,
  Role,
  Skill,
  UserSkillEntry,
} from "@/types";

export interface LearningPathNarrative {
  summary: string;
  highlights: string[];
}

export interface ImprovedTextResult {
  suggestion: string;
  note: string;
}

/**
 * Deterministic local summary generator for learning paths.
 * Uses actual user gap numbers, role requirements, and generated path metrics
 * without any external AI or randomness.
 */
export function buildDeterministicLearningNarrative(params: {
  role: Role;
  path: LearningPath;
  userSkills: Record<string, UserSkillEntry>;
  skillMap?: Record<string, Skill>;
  portfolio?: PortfolioItem[];
}): LearningPathNarrative {
  const { role, path, userSkills, skillMap = SKILL_MAP, portfolio = [] } = params;

  const analysis = calculateGapAnalysis({
    role,
    userSkills,
    skillMap,
    portfolio,
  });
  const topGaps = analysis.items.filter((i) => i.gap > 0).slice(0, 3);

  if (path.items.length === 0) {
    return {
      summary: `Semua kemampuan yang dibutuhkan untuk menjadi ${role.name} sudah kamu kuasai (skor kesiapan ${analysis.readinessScore}). Belum ada materi wajib baru yang perlu kamu ambil saat ini.`,
      highlights: [
        `Skor kesiapanmu saat ini ${analysis.readinessScore} (${analysis.scoreLabel}).`,
        "Kamu bisa mulai melengkapi karya di portofolio atau langsung melihat lowongan yang cocok.",
      ],
    };
  }

  const topNames = topGaps.map((g) => g.skillName).join(", ");
  const missingCount = path.missingCourseSkillIds.length;
  const missingNames = path.missingCourseSkillIds
    .map((id) => skillMap[id]?.name ?? id)
    .join(", ");

  const summary =
    missingCount > 0
      ? `Rencana belajarmu untuk menjadi ${role.name} berisi ${path.items.length} materi (${path.totalHours} jam, sekitar ${path.totalWeeks} minggu dengan jadwal ${path.hoursPerWeek} jam per minggu). Fokus utamamu ada pada ${topNames}. Catatan: materi untuk ${missingNames} belum tersedia di katalog.`
      : `Rencana belajarmu untuk menjadi ${role.name} berisi ${path.items.length} materi (${path.totalHours} jam, sekitar ${path.totalWeeks} minggu dengan jadwal ${path.hoursPerWeek} jam per minggu). Fokus utamamu dimulai dari ${topNames}.`;

  const phase1Count = path.items.filter((i) => i.phase === 1).length;
  const phase2Count = path.items.filter((i) => i.phase === 2).length;
  const phase3Count = path.items.filter((i) => i.phase === 3).length;

  const highlights: string[] = [
    `Pembagian tahapan: Fondasi (${phase1Count} materi), Inti (${phase2Count} materi), Proyek & Sertifikasi (${phase3Count} materi).`,
    topGaps[0]
      ? `Prioritas pertamamu adalah ${topGaps[0].skillName}, dari level ${topGaps[0].currentLevel} menuju level ${topGaps[0].requiredLevel}.`
      : `Semua kemampuan untuk ${ROLE_MAP[role.id]?.name ?? role.name} sudah memenuhi standar.`,
  ];

  if (missingCount > 0) {
    highlights.push(
      `Untuk ${missingNames} yang belum memiliki materi belajar di katalog, kamu bisa mempelajarinya lewat referensi tambahan atau proyek tim.`
    );
  }

  return { summary, highlights };
}

/**
 * Deterministic text polish helper for Portfolio descriptions.
 * Returns a suggested revision without overwriting the caller's text directly.
 */
export function improveText(params: {
  text: string;
  title?: string;
  type?: PortfolioItemType;
  skillNames?: string[];
}): ImprovedTextResult {
  const { text, title = "", type = "Proyek", skillNames = [] } = params;
  const trimmed = text.trim();
  const cleanTitle = title.trim();

  const skillClause =
    skillNames.length > 0
      ? ` dengan penerapan ${skillNames.slice(0, 3).join(", ")}`
      : "";

  if (!trimmed) {
    const base = cleanTitle
      ? `Mengembangkan ${type.toLowerCase()} "${cleanTitle}"${skillClause} secara terstruktur, teruji, dan berfokus pada solusi nyata yang mudah diakses pengguna.`
      : `Menyelesaikan ${type.toLowerCase()}${skillClause} dengan pendekatan terstruktur, dokumentasi rapi, dan hasil yang dapat diverifikasi.`;

    return {
      suggestion: base.slice(0, 500),
      note: "Draf deskripsi dibuat dari judul, tipe karya, dan skill yang kamu pilih.",
    };
  }

  const normalized = trimmed.replace(/\s+/g, " ");
  const withCapital =
    normalized.charAt(0).toUpperCase() + normalized.slice(1);
  const endsWithPunctuation = /[.!?]$/.test(withCapital);
  const body = endsWithPunctuation ? withCapital : `${withCapital}.`;

  const suffix =
    skillNames.length > 0 &&
    !skillNames.some((s) => body.toLowerCase().includes(s.toLowerCase()))
      ? ` Dalam pengerjaannya, fokus utama mencakup ${skillNames.slice(0, 3).join(", ")}.`
      : body.length < 140
        ? " Proses dan hasilnya sudah terdokumentasi dengan rapi untuk ditunjukkan kepada perekrut."
        : "";

  const combined = `${body}${suffix}`.trim().slice(0, 500);
  return {
    suggestion: combined,
    note: "Kalimat dirapikan agar peran, proses, dan hasil karyamu lebih mudah dipahami.",
  };
}
