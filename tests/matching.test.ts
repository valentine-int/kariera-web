import { describe, expect, it } from "vitest";
import { DEMO_SEED, JOB_MAP, JOBS, RESOURCES, SKILL_MAP } from "@/lib/data";
import { calculateJobMatch, matchAllJobs } from "@/lib/matching";

describe("Job matching formulas & seed constraints", () => {
  it("contains exact 6 jobs and only J02 + J06 match Remote + Magang", () => {
    expect(JOBS).toHaveLength(6);
    const remoteInternships = JOBS.filter(
      (job) => job.workMode === "Remote" && job.type === "Magang"
    ).map((j) => j.id);
    expect(remoteInternships).toEqual(["J02", "J06"]);
  });

  it("computes exact match score 84 for demo Rani on J01", () => {
    const result = calculateJobMatch({
      job: JOB_MAP["J01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
    });

    expect(result.matchScore).toBe(84);
    expect(result.scoreLabel).toBe("Siap bersaing");
    expect(result.totalWeightedRequired).toBe(37);
    expect(result.totalWeightedGap).toBe(6);

    expect(result.fulfilledSkills.map((s) => s.skillId)).toEqual([
      "S01",
      "S05",
      "S06",
      "S15",
    ]);
    expect(result.missingSkills.map((s) => s.skillId)).toEqual(["S02", "S03"]);
    expect(result.isNearMatch).toBe(true);
    expect(result.estimatedCatchUpHours).toBe(22); // C02 (12h) + C03 (10h)
  });

  it("treats missing skills in user profile as level 0", () => {
    const result = calculateJobMatch({
      job: JOB_MAP["J03"], // Data Analyst requires S09, S11, S12 (Rani has none) + S15 (Rani has 3)
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
    });

    // S09 3/3 (gapB=9), S11 3/3 (gapB=9), S12 2/2 (gapB=4), S15 2/2 (gapB=0) -> totalB=26, gapB=22
    // match = round(100 - (22 / 26) * 100) = round(15.38) = 15
    expect(result.totalWeightedRequired).toBe(26);
    expect(result.totalWeightedGap).toBe(22);
    expect(result.matchScore).toBe(15);
    expect(result.scoreLabel).toBe("Awal");
  });

  it("ranks jobs from highest match score to lowest", () => {
    const ranked = matchAllJobs({
      jobs: JOBS,
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
    });

    expect(ranked).toHaveLength(6);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].matchScore).toBeGreaterThanOrEqual(
        ranked[i].matchScore
      );
    }
    // J02 (Frontend Magang) or J01 should be at the top for Rani
    expect(["J01", "J02"]).toContain(ranked[0].job.id);
  });
});
