import { RESOURCE_MAP, RESOURCES, SKILL_MAP } from "@/lib/data";
import { assignCoursePhase } from "@/lib/learning-path";
import { calculateGapAnalysis } from "@/lib/scoring";
import type {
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

export interface ScheduledWeekEntry {
  item: LearningPathItem;
  resource: Resource;
  effectiveHours: number;
  weekStart: number;
  weekEnd: number;
}

export function getEffectiveResourceHours(resource?: Resource | null): number {
  if (!resource || !Number.isFinite(resource.hours) || resource.hours <= 0) {
    return 1;
  }
  return resource.hours;
}

/**
 * Allocate learning path items into weekly buckets:
 * an item enters the current week while remaining weekly hours suffice;
 * otherwise it moves to the next week.
 */
export function scheduleItemsIntoWeeks(
  items: LearningPathItem[],
  hoursPerWeek: number,
  resourceMap: Record<string, Resource> = RESOURCE_MAP
): ScheduledWeekEntry[] {
  const safeHours = hoursPerWeek > 0 ? hoursPerWeek : 4;
  const scheduled: ScheduledWeekEntry[] = [];

  let currentWeek = 1;
  let remaining = safeHours;
  let usedInCurrentWeek = 0;

  for (const item of items) {
    const resource = resourceMap[item.resourceId];
    if (!resource) continue;

    const hours = getEffectiveResourceHours(resource);

    if (usedInCurrentWeek > 0 && hours > remaining) {
      currentWeek += 1;
      remaining = safeHours;
      usedInCurrentWeek = 0;
    }

    if (hours > safeHours) {
      const span = Math.max(1, Math.ceil(hours / safeHours));
      const weekStart = currentWeek;
      const weekEnd = currentWeek + span - 1;
      scheduled.push({
        item,
        resource,
        effectiveHours: hours,
        weekStart,
        weekEnd,
      });
      currentWeek = weekEnd + 1;
      remaining = safeHours;
      usedInCurrentWeek = 0;
    } else {
      scheduled.push({
        item,
        resource,
        effectiveHours: hours,
        weekStart: currentWeek,
        weekEnd: currentWeek,
      });
      remaining -= hours;
      usedInCurrentWeek += hours;
      if (remaining === 0) {
        currentWeek += 1;
        remaining = safeHours;
        usedInCurrentWeek = 0;
      }
    }
  }

  return scheduled;
}

function buildItemReason(resource: Resource, gap: SkillGapItem): string {
  const weightLabel =
    gap.weight === 3
      ? "Penting"
      : gap.weight === 2
        ? "Cukup penting"
        : "Pelengkap";
  return `Menutup gap prioritas ${gap.skillName} dari level ${gap.currentLevel} ke ${gap.requiredLevel} (bobot ${weightLabel}, gap berbobot ${gap.weightedGap}).`;
}

/**
 * Official deterministic recommendation rule (lib/recommend.ts):
 * - Take at most 5 priority gap skills sorted by highest weighted gap
 * - For each skill, choose the course with highest coverage, preferring user's preferred format
 * - Avoid duplicate courses across skills
 * - totalHours = sum of effective hours (courses without duration count as 1h)
 * - totalWeeks = max(1, ceil(totalHours / hoursPerWeek))
 */
export function recommendLearningPath(params: {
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
  maxSkills?: number;
  id?: string;
  createdAt?: string;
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
    maxSkills = 5,
    id = `lp-${role.id.toLowerCase()}-${Date.now()}`,
    createdAt = new Date().toISOString(),
  } = params;

  const safeHoursPerWeek =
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

  const sortedGaps = analysis.items
    .filter((item) => item.gap > 0)
    .sort((a, b) => {
      if (priorityMode === "cepat_selesai") {
        if (a.gap !== b.gap) return a.gap - b.gap;
      } else if (priorityMode === "seimbang") {
        const scoreA = a.weightedGap + (a.category === "Tools" ? 1 : 0);
        const scoreB = b.weightedGap + (b.category === "Tools" ? 1 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
      }
      if (b.weightedGap !== a.weightedGap) return b.weightedGap - a.weightedGap;
      if (b.weight !== a.weight) return b.weight - a.weight;
      if (b.requiredLevel !== a.requiredLevel) {
        return b.requiredLevel - a.requiredLevel;
      }
      return a.skillId.localeCompare(b.skillId);
    });

  const topPriorityGaps = sortedGaps.slice(0, maxSkills);

  const eligibleResources = resources.filter((res) => {
    if (preferences?.budget === "Gratis" && res.cost > 0) return false;
    if (
      preferences?.language === "Indonesia" &&
      res.language !== "Indonesia"
    ) {
      return false;
    }
    return true;
  });

  const selectedResourceIds = new Set<string>();
  const missingCourseSkillIds: string[] = [];
  const rawEntries: Array<{
    resource: Resource;
    gap: SkillGapItem;
    phase: 1 | 2 | 3;
    reason: string;
  }> = [];

  for (const gap of topPriorityGaps) {
    const candidates = eligibleResources.filter(
      (res) =>
        !selectedResourceIds.has(res.id) &&
        res.skills.some((s) => s.skillId === gap.skillId)
    );

    if (candidates.length === 0) {
      const hasAnyCatalogCourse = resources.some((res) =>
        res.skills.some((s) => s.skillId === gap.skillId)
      );
      if (!hasAnyCatalogCourse) {
        missingCourseSkillIds.push(gap.skillId);
      }
      continue;
    }

    const ranked = [...candidates].sort((a, b) => {
      const covA =
        a.skills.find((s) => s.skillId === gap.skillId)?.coverage ?? 0;
      const covB =
        b.skills.find((s) => s.skillId === gap.skillId)?.coverage ?? 0;
      if (covB !== covA) return covB - covA;

      const fmtA =
        materialPreference !== "semua" && a.format === materialPreference
          ? 1
          : 0;
      const fmtB =
        materialPreference !== "semua" && b.format === materialPreference
          ? 1
          : 0;
      if (fmtB !== fmtA) return fmtB - fmtA;

      const hoursA = getEffectiveResourceHours(a);
      const hoursB = getEffectiveResourceHours(b);
      if (hoursA !== hoursB) return hoursA - hoursB;

      return a.id.localeCompare(b.id);
    });

    const chosen = ranked[0];
    selectedResourceIds.add(chosen.id);

    rawEntries.push({
      resource: chosen,
      gap,
      phase: assignCoursePhase({
        resource: chosen,
        primaryGap: gap,
        skillMap,
      }),
      reason: buildItemReason(chosen, gap),
    });
  }

  // Also ensure any remaining role gap skill without catalog courses is surfaced
  for (const gap of sortedGaps) {
    if (missingCourseSkillIds.includes(gap.skillId)) continue;
    const hasCourse = resources.some((res) =>
      res.skills.some((s) => s.skillId === gap.skillId)
    );
    if (!hasCourse) {
      missingCourseSkillIds.push(gap.skillId);
    }
  }

  rawEntries.sort((a, b) => {
    if (a.phase !== b.phase) return a.phase - b.phase;
    if (b.gap.weightedGap !== a.gap.weightedGap) {
      return b.gap.weightedGap - a.gap.weightedGap;
    }
    return a.resource.id.localeCompare(b.resource.id);
  });

  const items: LearningPathItem[] = rawEntries.map((entry, idx) => ({
    id: `lpi-${role.id.toLowerCase()}-${entry.resource.id.toLowerCase()}-${idx + 1}`,
    resourceId: entry.resource.id,
    skillId: entry.gap.skillId,
    coveredSkillIds: entry.resource.skills.map((s) => s.skillId),
    phase: entry.phase,
    status: "Belum mulai",
    reason: entry.reason,
  }));

  const totalHours = rawEntries.reduce(
    (sum, entry) => sum + getEffectiveResourceHours(entry.resource),
    0
  );
  const totalWeeks =
    items.length === 0
      ? 1
      : Math.max(1, Math.ceil(totalHours / safeHoursPerWeek));

  return {
    id,
    roleId: role.id,
    analysisId,
    hoursPerWeek: safeHoursPerWeek,
    totalHours,
    totalWeeks,
    priorityMode,
    materialPreference,
    items,
    missingCourseSkillIds,
    createdAt,
  };
}
