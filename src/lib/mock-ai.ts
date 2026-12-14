import { ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import type {
  LearningPath,
  PortfolioItem,
  Role,
  Skill,
  UserSkillEntry,
} from "@/types";

export interface LearningPathNarrative {
  summary: string;
  highlights: string[];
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
      summary: `Seluruh kompetensi pada peran ${role.name} sudah terpenuhi (skor kesiapan ${analysis.readinessScore}). Tidak ada materi wajib baru yang perlu dijadwalkan saat ini.`,
      highlights: [
        `Skor kesiapan saat ini: ${analysis.readinessScore} (${analysis.scoreLabel}).`,
        "Pertahankan keahlian dengan memperbarui portofolio proyek secara berkala.",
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
      ? `Jalur belajar ${role.name} disusun berisi ${path.items.length} materi (${path.totalHours} jam, estimasi ${path.totalWeeks} minggu pada ritme ${path.hoursPerWeek} jam/minggu) untuk menaikkan skor kesiapan ${analysis.readinessScore} (${analysis.scoreLabel}). Fokus prioritas utama: ${topNames}. Catatan: ${missingNames} belum memiliki materi di katalog.`
      : `Jalur belajar ${role.name} disusun berisi ${path.items.length} materi (${path.totalHours} jam, estimasi ${path.totalWeeks} minggu pada ritme ${path.hoursPerWeek} jam/minggu) untuk menaikkan skor kesiapan ${analysis.readinessScore} (${analysis.scoreLabel}). Fokus prioritas utama: ${topNames}.`;

  const phase1Count = path.items.filter((i) => i.phase === 1).length;
  const phase2Count = path.items.filter((i) => i.phase === 2).length;
  const phase3Count = path.items.filter((i) => i.phase === 3).length;

  const highlights: string[] = [
    `Distribusi fase: Fondasi (${phase1Count} materi), Inti (${phase2Count} materi), Proyek & Sertifikasi (${phase3Count} materi).`,
    topGaps[0]
      ? `Prioritas #1: ${topGaps[0].skillName} (level ${topGaps[0].currentLevel} → ${topGaps[0].requiredLevel}, skor gap ${topGaps[0].weightedGap}).`
      : `Seluruh skill peran ${ROLE_MAP[role.id]?.name ?? role.name} sudah sesuai standar.`,
  ];

  if (missingCount > 0) {
    highlights.push(
      `Skill tanpa materi katalog (${missingNames}) perlu dipelajari melalui referensi eksternal atau praktik proyek tim.`
    );
  }

  return { summary, highlights };
}
