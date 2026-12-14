import { getEffectiveLevel, getScoreLabel } from "@/lib/scoring";
import { clamp } from "@/lib/utils";
import type {
  Job,
  JobMatchResult,
  JobMatchSkillDetail,
  Resource,
  Skill,
  UserSkillEntry,
} from "@/types";

/**
 * Calculate job match score using Master Prompt Section 4 formula:
 * match = round(clamp(100 - (sum(gap * weight) / sum(req * weight)) * 100, 0, 100))
 * Skills missing from user profile default to level 0.
 */
export function calculateJobMatch(params: {
  job: Job;
  userSkills: Record<string, UserSkillEntry>;
  skillMap: Record<string, Skill>;
  resources?: Resource[];
}): JobMatchResult {
  const { job, userSkills, skillMap, resources = [] } = params;

  if (job.requirements.length === 0) {
    return {
      job,
      matchScore: 0,
      scoreLabel: "Awal",
      totalWeightedRequired: 0,
      totalWeightedGap: 0,
      fulfilledSkills: [],
      missingSkills: [],
      isNearMatch: false,
      estimatedCatchUpHours: 0,
    };
  }

  let totalWeightedRequired = 0;
  let totalWeightedGap = 0;
  const fulfilledSkills: JobMatchSkillDetail[] = [];
  const missingSkills: JobMatchSkillDetail[] = [];

  for (const req of job.requirements) {
    const userLevel = getEffectiveLevel(userSkills[req.skillId]);
    const gap = Math.max(0, Number((req.minLevel - userLevel).toFixed(2)));
    const weightedGap = Number((gap * req.weight).toFixed(2));

    totalWeightedRequired += req.minLevel * req.weight;
    totalWeightedGap += weightedGap;

    const detail: JobMatchSkillDetail = {
      skillId: req.skillId,
      skillName: skillMap[req.skillId]?.name ?? req.skillId,
      userLevel,
      requiredLevel: req.minLevel,
      gap,
      weight: req.weight,
      weightedGap,
      status: gap <= 0 ? "Terpenuhi" : "Kurang",
    };

    if (gap <= 0) {
      fulfilledSkills.push(detail);
    } else {
      missingSkills.push(detail);
    }
  }

  missingSkills.sort((a, b) => {
    if (b.weightedGap !== a.weightedGap) return b.weightedGap - a.weightedGap;
    return b.weight - a.weight;
  });

  const rawMatch =
    totalWeightedRequired > 0
      ? 100 - (totalWeightedGap / totalWeightedRequired) * 100
      : 0;
  const matchScore = clamp(Math.round(rawMatch), 0, 100);

  const estimatedCatchUpHours = missingSkills.reduce((total, missing) => {
    const matchingResource = resources.find((res) =>
      res.skills.some((s) => s.skillId === missing.skillId)
    );
    return total + (matchingResource ? matchingResource.hours : 4);
  }, 0);

  return {
    job,
    matchScore,
    scoreLabel: getScoreLabel(matchScore),
    totalWeightedRequired,
    totalWeightedGap: Number(totalWeightedGap.toFixed(2)),
    fulfilledSkills,
    missingSkills,
    isNearMatch: missingSkills.length >= 1 && missingSkills.length <= 2,
    estimatedCatchUpHours,
  };
}

/** Rank all jobs from highest match score to lowest. */
export function matchAllJobs(params: {
  jobs: Job[];
  userSkills: Record<string, UserSkillEntry>;
  skillMap: Record<string, Skill>;
  resources?: Resource[];
}): JobMatchResult[] {
  const { jobs, userSkills, skillMap, resources = [] } = params;

  return jobs
    .map((job) =>
      calculateJobMatch({ job, userSkills, skillMap, resources })
    )
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return a.job.id.localeCompare(b.job.id);
    });
}
