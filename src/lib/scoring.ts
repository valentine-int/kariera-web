import { clamp } from "@/lib/utils";
import type {
  GapAnalysisResult,
  GapCategory,
  PortfolioItem,
  Role,
  ScoreLabel,
  Skill,
  SkillCategory,
  SkillGapItem,
  SkillWeight,
  UserSkillEntry,
} from "@/types";

const CATEGORIES: SkillCategory[] = ["Teknis", "Tools", "Soft skill", "Bahasa"];

/**
 * Compute effective skill level.
 * Uses self-assessment directly, or 40% self + 60% quiz when a quiz score exists.
 */
export function getEffectiveLevel(entry?: UserSkillEntry): number {
  if (!entry) return 0;
  const self = clamp(entry.selfLevel, 0, 5);
  if (typeof entry.quizLevel === "number") {
    const quiz = clamp(entry.quizLevel, 0, 5);
    return Number((self * 0.4 + quiz * 0.6).toFixed(2));
  }
  return self;
}

/** Map a 0-100 readiness or match score to its official Indonesian label. */
export function getScoreLabel(score: number): ScoreLabel {
  const s = clamp(Math.round(score), 0, 100);
  if (s <= 39) return "Awal";
  if (s <= 69) return "Berkembang";
  if (s <= 89) return "Siap bersaing";
  return "Siap melamar";
}

/** Determine gap severity category from gap size and importance weight (1..3). */
export function getGapCategory(
  gap: number,
  weight: SkillWeight
): GapCategory | null {
  if (gap <= 0) return null;
  if (gap >= 2 && weight === 3) return "Kritis";
  if ((gap >= 2 && weight <= 2) || (gap === 1 && weight === 3)) {
    return "Sedang";
  }
  return "Ringan";
}

/** Check whether a skill is backed by at least one portfolio item. */
export function hasPortfolioEvidence(
  skillId: string,
  portfolio: PortfolioItem[]
): boolean {
  return portfolio.some((item) => item.skillIds.includes(skillId));
}

/**
 * Pure skill gap and readiness calculation per Master Prompt Section 4:
 * readiness = round(clamp(100 * sum(min(user, req) * weight) / sum(req * weight), 0, 100))
 */
export function calculateGapAnalysis(params: {
  role: Role;
  userSkills: Record<string, UserSkillEntry>;
  skillMap: Record<string, Skill>;
  portfolio?: PortfolioItem[];
}): GapAnalysisResult {
  const { role, userSkills, skillMap, portfolio = [] } = params;

  if (role.requirements.length === 0) {
    return {
      roleId: role.id,
      roleName: role.name,
      readinessScore: 0,
      scoreLabel: "Awal",
      totalWeightedRequired: 0,
      totalWeightedGap: 0,
      items: [],
      fulfilledCount: 0,
      missingCount: 0,
    };
  }

  let totalWeightedRequired = 0;
  let totalWeightedCovered = 0;
  let totalWeightedGap = 0;

  const items: SkillGapItem[] = role.requirements.map((req) => {
    const skill = skillMap[req.skillId];
    const currentLevel = getEffectiveLevel(userSkills[req.skillId]);
    const covered = Math.min(currentLevel, req.requiredLevel);
    const gap = Math.max(0, Number((req.requiredLevel - currentLevel).toFixed(2)));
    const weightedGap = Number((gap * req.weight).toFixed(2));

    totalWeightedRequired += req.requiredLevel * req.weight;
    totalWeightedCovered += covered * req.weight;
    totalWeightedGap += weightedGap;

    return {
      skillId: req.skillId,
      skillName: skill?.name ?? req.skillId,
      category: skill?.category ?? "Teknis",
      currentLevel,
      requiredLevel: req.requiredLevel,
      gap,
      weight: req.weight,
      weightedGap,
      gapCategory: getGapCategory(gap, req.weight),
      status: gap <= 0 ? "Sesuai" : "Kurang",
      hasEvidence: hasPortfolioEvidence(req.skillId, portfolio),
    };
  });

  items.sort((a, b) => {
    if (b.weightedGap !== a.weightedGap) return b.weightedGap - a.weightedGap;
    if (b.weight !== a.weight) return b.weight - a.weight;
    if (b.requiredLevel !== a.requiredLevel) {
      return b.requiredLevel - a.requiredLevel;
    }
    return a.skillId.localeCompare(b.skillId);
  });

  const rawScore =
    totalWeightedRequired > 0
      ? (100 * totalWeightedCovered) / totalWeightedRequired
      : 0;
  const readinessScore = clamp(Math.round(rawScore), 0, 100);
  const fulfilledCount = items.filter((item) => item.status === "Sesuai").length;

  return {
    roleId: role.id,
    roleName: role.name,
    readinessScore,
    scoreLabel: getScoreLabel(readinessScore),
    totalWeightedRequired,
    totalWeightedGap: Number(totalWeightedGap.toFixed(2)),
    items,
    fulfilledCount,
    missingCount: items.length - fulfilledCount,
  };
}

export interface CategoryRadarPoint {
  category: SkillCategory;
  userAverage: number;
  requiredAverage: number;
}

/** Aggregate average user vs required skill levels across the 4 categories. */
export function calculateCategoryRadarData(params: {
  role: Role;
  userSkills: Record<string, UserSkillEntry>;
  skillMap: Record<string, Skill>;
}): CategoryRadarPoint[] {
  const { role, userSkills, skillMap } = params;

  return CATEGORIES.map((category) => {
    const matchingReqs = role.requirements.filter(
      (req) => skillMap[req.skillId]?.category === category
    );

    if (matchingReqs.length === 0) {
      return {
        category,
        userAverage: 0,
        requiredAverage: 0,
      };
    }

    const sumUser = matchingReqs.reduce(
      (acc, req) => acc + getEffectiveLevel(userSkills[req.skillId]),
      0
    );
    const sumReq = matchingReqs.reduce(
      (acc, req) => acc + req.requiredLevel,
      0
    );

    return {
      category,
      userAverage: Number((sumUser / matchingReqs.length).toFixed(2)),
      requiredAverage: Number((sumReq / matchingReqs.length).toFixed(2)),
    };
  });
}

export interface RoleComparisonRow {
  skillId: string;
  skillName: string;
  roleALevel: number | null;
  roleBLevel: number | null;
  userLevel: number;
  diff: number;
}

export interface RoleComparisonResult {
  roleA: Role;
  roleB: Role;
  rows: RoleComparisonRow[];
  onlyInRoleA: string[];
  onlyInRoleB: string[];
}

/** Compare competency standards between two distinct roles. */
export function compareRoles(params: {
  roleA: Role;
  roleB: Role;
  userSkills: Record<string, UserSkillEntry>;
  skillMap: Record<string, Skill>;
}): RoleComparisonResult {
  const { roleA, roleB, userSkills, skillMap } = params;
  const mapA = new Map(roleA.requirements.map((r) => [r.skillId, r.requiredLevel]));
  const mapB = new Map(roleB.requirements.map((r) => [r.skillId, r.requiredLevel]));
  const allIds = Array.from(new Set([...mapA.keys(), ...mapB.keys()])).sort();

  const onlyInRoleA: string[] = [];
  const onlyInRoleB: string[] = [];

  const rows: RoleComparisonRow[] = allIds.map((skillId) => {
    const levelA = mapA.get(skillId) ?? null;
    const levelB = mapB.get(skillId) ?? null;
    const name = skillMap[skillId]?.name ?? skillId;

    if (levelA !== null && levelB === null) onlyInRoleA.push(name);
    if (levelB !== null && levelA === null) onlyInRoleB.push(name);

    return {
      skillId,
      skillName: name,
      roleALevel: levelA,
      roleBLevel: levelB,
      userLevel: getEffectiveLevel(userSkills[skillId]),
      diff: (levelA ?? 0) - (levelB ?? 0),
    };
  });

  return {
    roleA,
    roleB,
    rows,
    onlyInRoleA,
    onlyInRoleB,
  };
}
