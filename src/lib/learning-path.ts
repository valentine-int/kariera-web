import { RESOURCES, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import type {
  CourseDifficultyLevel,
  LearningItemStatus,
  LearningMaterialPreference,
  LearningPath,
  LearningPathItem,
  LearningPriorityMode,
  PortfolioItem,
  Resource,
  Role,
  Skill,
  SkillGapItem,
  UserPreferences,
  UserSkillEntry,
} from "@/types";

export interface PhaseMetadata {
  phase: 1 | 2 | 3;
  title: string;
  description: string;
}

export const LEARNING_PHASES: PhaseMetadata[] = [
  {
    phase: 1,
    title: "Fondasi",
    description:
      "Membangun dasar teknis, alat kerja, dan konsep awal sebelum masuk ke kompetensi inti.",
  },
  {
    phase: 2,
    title: "Inti",
    description:
      "Menguasai skill utama dengan bobot dampak terbesar terhadap kesiapan peran target.",
  },
  {
    phase: 3,
    title: "Proyek dan Sertifikasi",
    description:
      "Menerapkan kemampuan melalui proyek praktik, pengujian, dan kesiapan profesional.",
  },
];

export interface MissingCourseSkillInfo {
  skillId: string;
  skillName: string;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  weight: 1 | 2 | 3;
  weightedGap: number;
  gapCategory: SkillGapItem["gapCategory"];
  suggestedKeywords: string[];
}

export interface RecommendedCourseEntry {
  resource: Resource;
  primarySkillId: string;
  coveredGapSkills: SkillGapItem[];
  maxWeightedGap: number;
  totalCoveredWeightedGap: number;
  difficulty: CourseDifficultyLevel;
  reason: string;
  inActivePath: boolean;
}

export interface LearningProgressStats {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  percent: number;
  totalHours: number;
  completedHours: number;
  remainingHours: number;
}

export interface CourseFilterOptions {
  costFilter?: "Semua" | "Gratis" | "Berbayar";
  durationFilter?: "Semua" | "Singkat" | "Sedang" | "Panjang";
  levelFilter?: "Semua" | CourseDifficultyLevel;
  providerFilter?: string;
  query?: string;
}

const SKILL_SEARCH_KEYWORDS: Record<string, string[]> = {
  S17: [
    "kolaborasi tim agile scrum",
    "komunikasi tim rekayasa perangkat lunak",
    "kerja sama tim lintas divisi",
  ],
};

export function getLearningStatusLabel(status: LearningItemStatus): string {
  if (status === "Sedang") return "Sedang dipelajari";
  return status;
}

export function getPhaseMetadata(phase: 1 | 2 | 3): PhaseMetadata {
  return LEARNING_PHASES.find((p) => p.phase === phase) ?? LEARNING_PHASES[0];
}

export function getCourseDifficulty(resource: Resource): CourseDifficultyLevel {
  if (resource.levelFrom === 0) return "Pemula";
  if (resource.levelTo <= 3) return "Menengah";
  return "Lanjutan";
}

export function getSuggestedKeywordsForSkill(
  skillId: string,
  skillName: string
): string[] {
  if (SKILL_SEARCH_KEYWORDS[skillId]) {
    return SKILL_SEARCH_KEYWORDS[skillId];
  }
  const lower = skillName.toLowerCase();
  return [
    `kursus ${lower} pemula sampai mahir`,
    `latihan praktik ${lower}`,
    `studi kasus ${lower} di industri`,
  ];
}

/**
 * Determine learning phase deterministically based on resource format,
 * skill category, and role requirement weight.
 */
export function assignCoursePhase(params: {
  resource: Resource;
  primaryGap: SkillGapItem;
  skillMap?: Record<string, Skill>;
}): 1 | 2 | 3 {
  const { resource, primaryGap, skillMap = SKILL_MAP } = params;
  const skillCategory = skillMap[primaryGap.skillId]?.category;

  // Phase 3: Practical project / certification courses, testing, TypeScript, or technical interview prep
  if (
    resource.format === "proyek" ||
    resource.format === "sertifikasi" ||
    primaryGap.skillId === "S04" ||
    primaryGap.skillId === "S08" ||
    primaryGap.skillId === "S16"
  ) {
    return 3;
  }

  // Phase 1: Foundational tools or entry fundamentals
  if (
    skillCategory === "Tools" ||
    primaryGap.skillId === "S01" ||
    primaryGap.skillId === "S09" ||
    primaryGap.skillId === "S15"
  ) {
    return 1;
  }

  // Phase 2: Core role competencies
  return 2;
}

function sortGapItemsByPriority(
  gapItems: SkillGapItem[],
  priorityMode: LearningPriorityMode
): SkillGapItem[] {
  return [...gapItems].sort((a, b) => {
    if (priorityMode === "cepat_selesai") {
      if (a.gap !== b.gap) return a.gap - b.gap;
      if (b.weightedGap !== a.weightedGap) return b.weightedGap - a.weightedGap;
    } else if (priorityMode === "seimbang") {
      const scoreA = a.weightedGap + (a.category === "Tools" ? 1 : 0);
      const scoreB = b.weightedGap + (b.category === "Tools" ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
    } else {
      if (b.weightedGap !== a.weightedGap) return b.weightedGap - a.weightedGap;
    }

    if (b.weight !== a.weight) return b.weight - a.weight;
    if (b.requiredLevel !== a.requiredLevel) {
      return b.requiredLevel - a.requiredLevel;
    }
    return a.skillId.localeCompare(b.skillId);
  });
}

function buildRecommendationReason(
  resource: Resource,
  coveredGaps: SkillGapItem[]
): string {
  const sorted = [...coveredGaps].sort((a, b) => b.weightedGap - a.weightedGap);
  const primary = sorted[0];
  if (!primary) {
    return `Mendukung penguasaan ${resource.title}.`;
  }
  const weightLabel =
    primary.weight === 3
      ? "Penting"
      : primary.weight === 2
        ? "Cukup penting"
        : "Pelengkap";

  if (sorted.length > 1) {
    const others = sorted
      .slice(1)
      .map((g) => g.skillName)
      .join(", ");
    return `Menutup gap prioritas ${primary.skillName} (level ${primary.currentLevel} → ${primary.requiredLevel}, bobot ${weightLabel}) sekaligus mengembangkan ${others}.`;
  }

  return `Menutup gap ${primary.skillName} dari level ${primary.currentLevel} menuju level ${primary.requiredLevel} (prioritas ${weightLabel}, skor gap ${primary.weightedGap}).`;
}

function isResourceAllowedByPreferences(
  resource: Resource,
  preferences?: Partial<UserPreferences>
): boolean {
  if (!preferences) return true;
  if (preferences.budget === "Gratis" && resource.cost > 0) return false;
  if (
    preferences.language === "Indonesia" &&
    resource.language !== "Indonesia"
  ) {
    return false;
  }
  return true;
}

/**
 * Pure deterministic learning path generator.
 * Uses calculateGapAnalysis from src/lib/scoring.ts (no duplicated scoring formula).
 * Prioritizes highest priority gaps and leverages multi-skill courses without duplicates.
 */
export function buildLearningPath(params: {
  role: Role;
  userSkills: Record<string, UserSkillEntry>;
  skillMap?: Record<string, Skill>;
  resources?: Resource[];
  portfolio?: PortfolioItem[];
  preferences?: Partial<UserPreferences>;
  hoursPerWeek?: number;
  priorityMode?: LearningPriorityMode;
  materialPreference?: LearningMaterialPreference;
  analysisId?: string;
  createdAt?: string;
  id?: string;
}): LearningPath {
  const {
    role,
    userSkills,
    skillMap = SKILL_MAP,
    resources = RESOURCES,
    portfolio = [],
    preferences,
    hoursPerWeek,
    priorityMode = "prioritas_tertinggi",
    materialPreference = "semua",
    analysisId,
    createdAt = new Date().toISOString(),
    id = `lp-${role.id.toLowerCase()}-${Date.now()}`,
  } = params;

  const resolvedHoursPerWeek =
    typeof hoursPerWeek === "number" && hoursPerWeek > 0
      ? hoursPerWeek
      : preferences?.hoursPerWeek && preferences.hoursPerWeek > 0
        ? preferences.hoursPerWeek
        : 4;

  const analysis = calculateGapAnalysis({
    role,
    userSkills,
    skillMap,
    portfolio,
  });

  const gapItems = sortGapItemsByPriority(
    analysis.items.filter((item) => item.gap > 0),
    priorityMode
  );

  const eligibleResources = resources.filter((res) =>
    isResourceAllowedByPreferences(res, preferences)
  );

  let remainingGaps = [...gapItems];
  const selectedResourceIds = new Set<string>();
  const missingCourseSkillIds: string[] = [];
  const rawItems: Array<{
    resource: Resource;
    primaryGap: SkillGapItem;
    coveredGaps: SkillGapItem[];
    phase: 1 | 2 | 3;
    priorityScore: number;
    reason: string;
  }> = [];

  while (remainingGaps.length > 0) {
    const topGap = remainingGaps[0];
    const remainingIds = new Set(remainingGaps.map((g) => g.skillId));

    const candidates = eligibleResources.filter(
      (res) =>
        !selectedResourceIds.has(res.id) &&
        res.skills.some((s) => s.skillId === topGap.skillId)
    );

    if (candidates.length === 0) {
      missingCourseSkillIds.push(topGap.skillId);
      remainingGaps = remainingGaps.slice(1);
      continue;
    }

    const rankedCandidates = [...candidates].sort((a, b) => {
      const coveredWeightedA = remainingGaps.reduce((sum, g) => {
        const match = a.skills.find((s) => s.skillId === g.skillId);
        return sum + (match ? g.weightedGap : 0);
      }, 0);
      const coveredWeightedB = remainingGaps.reduce((sum, g) => {
        const match = b.skills.find((s) => s.skillId === g.skillId);
        return sum + (match ? g.weightedGap : 0);
      }, 0);

      if (coveredWeightedB !== coveredWeightedA) {
        return coveredWeightedB - coveredWeightedA;
      }

      const prefMatchA =
        materialPreference !== "semua" && a.format === materialPreference ? 1 : 0;
      const prefMatchB =
        materialPreference !== "semua" && b.format === materialPreference ? 1 : 0;
      if (prefMatchB !== prefMatchA) {
        return prefMatchB - prefMatchA;
      }

      const covTopA =
        a.skills.find((s) => s.skillId === topGap.skillId)?.coverage ?? 0;
      const covTopB =
        b.skills.find((s) => s.skillId === topGap.skillId)?.coverage ?? 0;
      if (covTopB !== covTopA) {
        return covTopB - covTopA;
      }

      if (a.hours !== b.hours) {
        return a.hours - b.hours;
      }

      return a.id.localeCompare(b.id);
    });

    const chosen = rankedCandidates[0];
    selectedResourceIds.add(chosen.id);

    const chosenSkillIds = new Set(
      chosen.skills
        .map((s) => s.skillId)
        .filter((skillId) => remainingIds.has(skillId))
    );
    const coveredGaps = remainingGaps.filter((g) =>
      chosenSkillIds.has(g.skillId)
    );
    const totalCoveredWeighted = coveredGaps.reduce(
      (sum, g) => sum + g.weightedGap,
      0
    );

    rawItems.push({
      resource: chosen,
      primaryGap: topGap,
      coveredGaps,
      phase: assignCoursePhase({
        resource: chosen,
        primaryGap: topGap,
        skillMap,
      }),
      priorityScore: totalCoveredWeighted,
      reason: buildRecommendationReason(chosen, coveredGaps),
    });

    remainingGaps = remainingGaps.filter((g) => !chosenSkillIds.has(g.skillId));
  }

  // Order deterministically: Phase 1 -> Phase 2 -> Phase 3, and higher priority first within each phase
  rawItems.sort((a, b) => {
    if (a.phase !== b.phase) return a.phase - b.phase;
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return a.resource.id.localeCompare(b.resource.id);
  });

  const items: LearningPathItem[] = rawItems.map((entry, idx) => ({
    id: `lpi-${role.id.toLowerCase()}-${entry.resource.id.toLowerCase()}-${idx + 1}`,
    resourceId: entry.resource.id,
    skillId: entry.primaryGap.skillId,
    coveredSkillIds: entry.coveredGaps.map((g) => g.skillId),
    phase: entry.phase,
    status: "Belum mulai",
    reason: entry.reason,
  }));

  const totalHours = rawItems.reduce(
    (sum, entry) => sum + entry.resource.hours,
    0
  );
  const totalWeeks =
    items.length === 0
      ? 1
      : Math.max(1, Math.ceil(totalHours / resolvedHoursPerWeek));

  return {
    id,
    roleId: role.id,
    analysisId,
    hoursPerWeek: resolvedHoursPerWeek,
    totalHours,
    totalWeeks,
    priorityMode,
    materialPreference,
    items,
    missingCourseSkillIds,
    createdAt,
  };
}

/** Compute learning path completion stats, hours, and percentage. */
export function calculateLearningProgress(
  path: LearningPath | null,
  resourceMap: Record<string, Resource>
): LearningProgressStats {
  if (!path || path.items.length === 0) {
    return {
      total: 0,
      completed: 0,
      inProgress: 0,
      notStarted: 0,
      percent: 0,
      totalHours: 0,
      completedHours: 0,
      remainingHours: 0,
    };
  }

  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;
  let totalHours = 0;
  let completedHours = 0;

  for (const item of path.items) {
    const hours = resourceMap[item.resourceId]?.hours ?? 0;
    totalHours += hours;

    if (item.status === "Selesai") {
      completed += 1;
      completedHours += hours;
    } else if (item.status === "Sedang") {
      inProgress += 1;
    } else {
      notStarted += 1;
    }
  }

  const total = path.items.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    inProgress,
    notStarted,
    percent,
    totalHours,
    completedHours,
    remainingHours: Math.max(0, totalHours - completedHours),
  };
}

/** Identify gap skills for a role that currently have zero matching courses in catalog. */
export function getMissingCourseSkills(params: {
  role: Role;
  userSkills: Record<string, UserSkillEntry>;
  skillMap?: Record<string, Skill>;
  resources?: Resource[];
  portfolio?: PortfolioItem[];
}): MissingCourseSkillInfo[] {
  const {
    role,
    userSkills,
    skillMap = SKILL_MAP,
    resources = RESOURCES,
    portfolio = [],
  } = params;

  const analysis = calculateGapAnalysis({
    role,
    userSkills,
    skillMap,
    portfolio,
  });

  return analysis.items
    .filter((item) => item.gap > 0)
    .filter(
      (item) =>
        !resources.some((res) =>
          res.skills.some((s) => s.skillId === item.skillId)
        )
    )
    .map((item) => ({
      skillId: item.skillId,
      skillName: item.skillName,
      currentLevel: item.currentLevel,
      requiredLevel: item.requiredLevel,
      gap: item.gap,
      weight: item.weight,
      weightedGap: item.weightedGap,
      gapCategory: item.gapCategory,
      suggestedKeywords: getSuggestedKeywordsForSkill(
        item.skillId,
        item.skillName
      ),
    }));
}

/** Build deterministic course recommendations ranked by gap relevance for a target role. */
export function getRecommendedCoursesForRole(params: {
  role: Role;
  userSkills: Record<string, UserSkillEntry>;
  skillMap?: Record<string, Skill>;
  resources?: Resource[];
  portfolio?: PortfolioItem[];
  activePath?: LearningPath | null;
  includeAllCatalog?: boolean;
}): RecommendedCourseEntry[] {
  const {
    role,
    userSkills,
    skillMap = SKILL_MAP,
    resources = RESOURCES,
    portfolio = [],
    activePath = null,
    includeAllCatalog = false,
  } = params;

  const analysis = calculateGapAnalysis({
    role,
    userSkills,
    skillMap,
    portfolio,
  });
  const gapMap = new Map(
    analysis.items
      .filter((item) => item.gap > 0)
      .map((item) => [item.skillId, item])
  );
  const pathResourceIds = new Set(
    activePath?.items.map((it) => it.resourceId) ?? []
  );

  const entries: RecommendedCourseEntry[] = [];

  for (const resource of resources) {
    const coveredGapSkills = resource.skills
      .map((s) => gapMap.get(s.skillId))
      .filter((g): g is SkillGapItem => Boolean(g))
      .sort((a, b) => b.weightedGap - a.weightedGap);

    if (coveredGapSkills.length === 0 && !includeAllCatalog) continue;

    const maxWeightedGap = coveredGapSkills[0]?.weightedGap ?? 0;
    const totalCoveredWeightedGap = coveredGapSkills.reduce(
      (sum, g) => sum + g.weightedGap,
      0
    );
    const primarySkillId =
      coveredGapSkills[0]?.skillId ?? resource.skills[0]?.skillId ?? "";
    const reason =
      coveredGapSkills.length > 0
        ? buildRecommendationReason(resource, coveredGapSkills)
        : `Materi katalog untuk penguatan ${
            resource.skills
              .map((s) => skillMap[s.skillId]?.name ?? s.skillId)
              .join(", ") || resource.title
          }.`;

    entries.push({
      resource,
      primarySkillId,
      coveredGapSkills,
      maxWeightedGap,
      totalCoveredWeightedGap,
      difficulty: getCourseDifficulty(resource),
      reason,
      inActivePath: pathResourceIds.has(resource.id),
    });
  }

  return entries.sort((a, b) => {
    if (b.maxWeightedGap !== a.maxWeightedGap) {
      return b.maxWeightedGap - a.maxWeightedGap;
    }
    if (b.totalCoveredWeightedGap !== a.totalCoveredWeightedGap) {
      return b.totalCoveredWeightedGap - a.totalCoveredWeightedGap;
    }
    return a.resource.id.localeCompare(b.resource.id);
  });
}

/** Pure filter helper for course recommendations. */
export function filterRecommendedCourses(
  courses: RecommendedCourseEntry[],
  filters: CourseFilterOptions,
  skillMap: Record<string, Skill> = SKILL_MAP
): RecommendedCourseEntry[] {
  const q = (filters.query ?? "").trim().toLowerCase();

  return courses.filter((entry) => {
    const { resource } = entry;

    if (filters.costFilter === "Gratis" && resource.cost !== 0) return false;
    if (filters.costFilter === "Berbayar" && resource.cost === 0) return false;

    if (filters.durationFilter === "Singkat" && resource.hours > 4) return false;
    if (
      filters.durationFilter === "Sedang" &&
      (resource.hours < 5 || resource.hours > 8)
    ) {
      return false;
    }
    if (filters.durationFilter === "Panjang" && resource.hours <= 8) {
      return false;
    }

    if (
      filters.levelFilter &&
      filters.levelFilter !== "Semua" &&
      entry.difficulty !== filters.levelFilter
    ) {
      return false;
    }

    if (
      filters.providerFilter &&
      filters.providerFilter !== "Semua" &&
      resource.provider !== filters.providerFilter
    ) {
      return false;
    }

    if (q) {
      const skillNames = resource.skills
        .map((s) => skillMap[s.skillId]?.name ?? s.skillId)
        .join(" ")
        .toLowerCase();
      const matchesText =
        resource.title.toLowerCase().includes(q) ||
        resource.provider.toLowerCase().includes(q) ||
        entry.reason.toLowerCase().includes(q) ||
        skillNames.includes(q);
      if (!matchesText) return false;
    }

    return true;
  });
}

/** Calculate total hours and estimated weeks for any list of path items. */
export function recalculatePathTotals(
  items: LearningPathItem[],
  hoursPerWeek: number,
  resourceMap: Record<string, Resource>
): { totalHours: number; totalWeeks: number } {
  const safeHours = hoursPerWeek > 0 ? hoursPerWeek : 4;
  const totalHours = items.reduce(
    (sum, item) => sum + (resourceMap[item.resourceId]?.hours ?? 0),
    0
  );
  const totalWeeks =
    items.length === 0 ? 1 : Math.max(1, Math.ceil(totalHours / safeHours));
  return { totalHours, totalWeeks };
}

export function getRoleName(roleId: string): string {
  return ROLE_MAP[roleId]?.name ?? roleId;
}
