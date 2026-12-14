import { describe, expect, it } from "vitest";
import {
  DEMO_SEED,
  RESOURCES,
  ROLE_MAP,
  ROLES,
  SKILL_MAP,
  SKILLS,
} from "@/lib/data";
import {
  calculateCategoryRadarData,
  calculateGapAnalysis,
  compareRoles,
  getEffectiveLevel,
  getGapCategory,
  getScoreLabel,
} from "@/lib/scoring";
import { useKarieraStore } from "@/lib/store";

describe("Seed integrity & scoring formulas", () => {
  it("contains exact mandatory seed counts and constraints", () => {
    expect(SKILLS).toHaveLength(17);
    expect(ROLES).toHaveLength(3);
    expect(RESOURCES).toHaveLength(16);

    // S17 must have no resources in catalog
    const s17Courses = RESOURCES.filter((r) =>
      r.skills.some((s) => s.skillId === "S17")
    );
    expect(s17Courses).toHaveLength(0);
  });

  it("computes total weighted requirement 71, 59, 53 for R01, R02, R03", () => {
    const emptyAnalysisR01 = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: {},
      skillMap: SKILL_MAP,
    });
    const emptyAnalysisR02 = calculateGapAnalysis({
      role: ROLE_MAP["R02"],
      userSkills: {},
      skillMap: SKILL_MAP,
    });
    const emptyAnalysisR03 = calculateGapAnalysis({
      role: ROLE_MAP["R03"],
      userSkills: {},
      skillMap: SKILL_MAP,
    });

    expect(emptyAnalysisR01.totalWeightedRequired).toBe(71);
    expect(emptyAnalysisR02.totalWeightedRequired).toBe(59);
    expect(emptyAnalysisR03.totalWeightedRequired).toBe(53);
  });

  it("computes readiness score 62 (Berkembang) and weighted gap 27 for demo Rani on R01", () => {
    const result = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      portfolio: DEMO_SEED.portfolio,
    });

    expect(result.readinessScore).toBe(62);
    expect(result.scoreLabel).toBe("Berkembang");
    expect(result.totalWeightedRequired).toBe(71);
    expect(result.totalWeightedGap).toBe(27);
    expect(result.items).toHaveLength(10);

    // Highest weighted gaps first: S02 (6) and S03 (6)
    expect(result.items[0].weightedGap).toBe(6);
    expect(result.items[1].weightedGap).toBe(6);
    expect(["S02", "S03"]).toContain(result.items[0].skillId);

    // S15 Komunikasi is fulfilled (level 3 == required 3)
    const s15 = result.items.find((i) => i.skillId === "S15");
    expect(s15?.status).toBe("Sesuai");
    expect(s15?.hasEvidence).toBe(true);

    // S01 and S03 also have portfolio evidence
    expect(result.items.find((i) => i.skillId === "S01")?.hasEvidence).toBe(true);
    expect(result.items.find((i) => i.skillId === "S03")?.hasEvidence).toBe(true);
    expect(result.items.find((i) => i.skillId === "S02")?.hasEvidence).toBe(false);
  });

  it("updates readiness score accurately when React (S03) increases from 2 to 4", () => {
    const updatedSkills = {
      ...DEMO_SEED.skills,
      S03: { ...DEMO_SEED.skills["S03"], selfLevel: 4 },
    };

    const result = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: updatedSkills,
      skillMap: SKILL_MAP,
    });

    // Covered weight increases by 2 * 3 = 6 -> 50 / 71 * 100 = 70.42 -> 70
    expect(result.readinessScore).toBe(70);
    expect(result.scoreLabel).toBe("Siap bersaing");
    expect(result.totalWeightedGap).toBe(21);
  });

  it("calculates effective level with 40% self + 60% quiz when quiz is present", () => {
    expect(
      getEffectiveLevel({ skillId: "S01", selfLevel: 2, updatedAt: "" })
    ).toBe(2);
    expect(
      getEffectiveLevel({
        skillId: "S01",
        selfLevel: 2,
        quizLevel: 4,
        updatedAt: "",
      })
    ).toBe(3.2);
    expect(getEffectiveLevel(undefined)).toBe(0);
  });

  it("classifies gap categories and score labels correctly", () => {
    expect(getGapCategory(0, 3)).toBeNull();
    expect(getGapCategory(2, 3)).toBe("Kritis");
    expect(getGapCategory(1, 3)).toBe("Sedang");
    expect(getGapCategory(2, 2)).toBe("Sedang");
    expect(getGapCategory(2, 1)).toBe("Sedang");
    expect(getGapCategory(1, 2)).toBe("Ringan");
    expect(getGapCategory(1, 1)).toBe("Ringan");

    expect(getScoreLabel(0)).toBe("Awal");
    expect(getScoreLabel(39)).toBe("Awal");
    expect(getScoreLabel(40)).toBe("Berkembang");
    expect(getScoreLabel(69)).toBe("Berkembang");
    expect(getScoreLabel(70)).toBe("Siap bersaing");
    expect(getScoreLabel(89)).toBe("Siap bersaing");
    expect(getScoreLabel(90)).toBe("Siap melamar");
    expect(getScoreLabel(100)).toBe("Siap melamar");
  });

  it("computes radar category averages and role comparison diffs", () => {
    const radar = calculateCategoryRadarData({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
    });
    expect(radar).toHaveLength(4);
    expect(radar.map((r) => r.category)).toEqual([
      "Teknis",
      "Tools",
      "Soft skill",
      "Bahasa",
    ]);

    const comparison = compareRoles({
      roleA: ROLE_MAP["R01"],
      roleB: ROLE_MAP["R02"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
    });
    expect(comparison.onlyInRoleA).toContain("React");
    expect(comparison.onlyInRoleB).toContain("SQL");
  });

  it("keeps radar averages and readiness score consistent when skills change in store", () => {
    useKarieraStore.getState().loginAsDemo();

    const initialState = useKarieraStore.getState();
    const initialR01 = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: initialState.skills,
      skillMap: SKILL_MAP,
      portfolio: initialState.portfolio,
    });
    const initialRadar = calculateCategoryRadarData({
      role: ROLE_MAP["R01"],
      userSkills: initialState.skills,
      skillMap: SKILL_MAP,
    });

    expect(initialR01.readinessScore).toBe(62);
    const initialTeknis =
      initialRadar.find((c) => c.category === "Teknis")?.userAverage ?? 0;

    // Raise S03 (React) from 2 -> 4 and S02 (JavaScript) from 2 -> 4
    useKarieraStore.getState().updateSkillLevel("S03", 4);
    useKarieraStore.getState().updateSkillLevel("S02", 4);

    const updatedState = useKarieraStore.getState();
    const updatedR01 = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: updatedState.skills,
      skillMap: SKILL_MAP,
      portfolio: updatedState.portfolio,
    });
    const updatedRadar = calculateCategoryRadarData({
      role: ROLE_MAP["R01"],
      userSkills: updatedState.skills,
      skillMap: SKILL_MAP,
    });

    // Covered weight: 44 + 6 + 6 = 56 / 71 * 100 = 78.87 -> 79
    expect(updatedR01.readinessScore).toBe(79);
    expect(updatedR01.scoreLabel).toBe("Siap bersaing");
    const updatedTeknis =
      updatedRadar.find((c) => c.category === "Teknis")?.userAverage ?? 0;
    expect(updatedTeknis).toBeGreaterThan(initialTeknis);

    // Running multiple analyses keeps at most 5 recent snapshots
    for (let i = 0; i < 6; i++) {
      useKarieraStore.getState().runAndSaveAnalysis("R01", `Snapshot ${i}`);
    }
    expect(useKarieraStore.getState().snapshots).toHaveLength(5);

    // Reset restores score 62 and 3 initial snapshots
    useKarieraStore.getState().resetDemoData();
    const resetState = useKarieraStore.getState();
    const resetR01 = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: resetState.skills,
      skillMap: SKILL_MAP,
      portfolio: resetState.portfolio,
    });
    expect(resetR01.readinessScore).toBe(62);
    expect(resetState.snapshots).toHaveLength(3);
  });
});
