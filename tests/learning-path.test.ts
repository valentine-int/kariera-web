import { beforeEach, describe, expect, it } from "vitest";
import {
  DEMO_SEED,
  RESOURCE_MAP,
  RESOURCES,
  ROLE_MAP,
  SKILL_MAP,
} from "@/lib/data";
import {
  buildLearningPath,
  calculateLearningProgress,
  filterRecommendedCourses,
  getMissingCourseSkills,
  getRecommendedCoursesForRole,
  LEARNING_PHASES,
} from "@/lib/learning-path";
import { buildDeterministicLearningNarrative } from "@/lib/mock-ai";
import { calculateGapAnalysis } from "@/lib/scoring";
import { STORAGE_KEY } from "@/lib/storage";
import { useKarieraStore } from "@/lib/store";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe("M5 Learning Path & Learning Recommendation", () => {
  beforeEach(() => {
    const localStorageMock = createMemoryStorage();
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: localStorageMock },
      writable: true,
      configurable: true,
    });
    useKarieraStore.getState().loginAsDemo();
  });

  it("computes gap and priority weights accurately via existing scoring", () => {
    const analysis = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      portfolio: DEMO_SEED.portfolio,
    });

    expect(analysis.readinessScore).toBe(62);
    // S02 JavaScript: req 4, user 2 -> gap 2, weight 3 -> priority 6
    const s02 = analysis.items.find((i) => i.skillId === "S02");
    expect(s02?.gap).toBe(2);
    expect(s02?.weight).toBe(3);
    expect(s02?.weightedGap).toBe(6);

    // S04 TypeScript: req 3, user 1 -> gap 2, weight 2 -> priority 4
    const s04 = analysis.items.find((i) => i.skillId === "S04");
    expect(s04?.gap).toBe(2);
    expect(s04?.weight).toBe(2);
    expect(s04?.weightedGap).toBe(4);

    // S15 Komunikasi: req 3, user 3 -> gap 0
    const s15 = analysis.items.find((i) => i.skillId === "S15");
    expect(s15?.gap).toBe(0);
    expect(s15?.weightedGap).toBe(0);
  });

  it("maps gap skills to catalog courses without duplicates and leverages multi-skill courses", () => {
    const path = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      portfolio: DEMO_SEED.portfolio,
      hoursPerWeek: 4,
    });

    const resourceIds = path.items.map((i) => i.resourceId);
    // All recommended courses must exist in the 16-course catalog
    for (const id of resourceIds) {
      expect(RESOURCE_MAP[id]).toBeDefined();
    }
    // No duplicate courses
    expect(new Set(resourceIds).size).toBe(resourceIds.length);

    // Multi-skill course C06 covers both S06 and S01 efficiently without adding C01 redundantly
    const c06Item = path.items.find((i) => i.resourceId === "C06");
    expect(c06Item).toBeDefined();
    expect(c06Item?.coveredSkillIds).toContain("S01");
    expect(c06Item?.coveredSkillIds).toContain("S06");
    expect(resourceIds).not.toContain("C01");
  });

  it("orders course recommendations by highest priority and supports filters", () => {
    const recs = getRecommendedCoursesForRole({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      portfolio: DEMO_SEED.portfolio,
    });

    expect(recs.length).toBeGreaterThan(0);
    // Highest weighted gap courses (S02/S03 with score 6) appear first
    expect(recs[0].maxWeightedGap).toBe(6);
    for (let i = 1; i < recs.length; i++) {
      expect(recs[i - 1].maxWeightedGap).toBeGreaterThanOrEqual(
        recs[i].maxWeightedGap
      );
    }

    const freeOnly = filterRecommendedCourses(recs, { costFilter: "Gratis" });
    expect(freeOnly).toHaveLength(recs.length);

    const shortOnly = filterRecommendedCourses(recs, {
      durationFilter: "Singkat",
    });
    expect(shortOnly.every((r) => r.resource.hours <= 4)).toBe(true);

    const beginnerOnly = filterRecommendedCourses(recs, {
      levelFilter: "Pemula",
    });
    expect(beginnerOnly.every((r) => r.difficulty === "Pemula")).toBe(true);

    const byProvider = filterRecommendedCourses(recs, {
      providerFilter: "Kariera Learning",
    });
    expect(byProvider).toHaveLength(recs.length);

    const byQuery = filterRecommendedCourses(recs, { query: "React" });
    expect(byQuery.some((r) => r.resource.id === "C03")).toBe(true);
  });

  it("forms three ordered phases (Fondasi, Inti, Proyek dan Sertifikasi)", () => {
    expect(LEARNING_PHASES.map((p) => p.title)).toEqual([
      "Fondasi",
      "Inti",
      "Proyek dan Sertifikasi",
    ]);

    const path = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      hoursPerWeek: 4,
    });

    const phasesPresent = new Set(path.items.map((i) => i.phase));
    expect(phasesPresent.has(1)).toBe(true);
    expect(phasesPresent.has(2)).toBe(true);
    expect(phasesPresent.has(3)).toBe(true);

    for (let i = 1; i < path.items.length; i++) {
      expect(path.items[i].phase).toBeGreaterThanOrEqual(
        path.items[i - 1].phase
      );
    }
  });

  it("computes total course duration and estimated weeks accurately (min 1 week, fallback default)", () => {
    const path = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      hoursPerWeek: 4,
    });

    const expectedHours = path.items.reduce(
      (sum, item) => sum + RESOURCE_MAP[item.resourceId].hours,
      0
    );
    expect(path.totalHours).toBe(expectedHours);
    expect(path.totalWeeks).toBe(Math.max(1, Math.ceil(expectedHours / 4)));

    // Missing/zero hours falls back to user preference or default 4, min 1 week
    const fallbackPath = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      preferences: { hoursPerWeek: 6 },
      hoursPerWeek: 0,
    });
    expect(fallbackPath.hoursPerWeek).toBe(6);
    expect(fallbackPath.totalWeeks).toBe(
      Math.max(1, Math.ceil(fallbackPath.totalHours / 6))
    );

    // Huge hoursPerWeek still yields minimum 1 week
    const intensePath = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      hoursPerWeek: 100,
    });
    expect(intensePath.totalWeeks).toBe(1);
  });

  it("detects S17 Kolaborasi tim as missing catalog course when included in role requirements", () => {
    const missingR02 = getMissingCourseSkills({
      role: ROLE_MAP["R02"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
    });

    const s17 = missingR02.find((m) => m.skillId === "S17");
    expect(s17).toBeDefined();
    expect(s17?.skillName).toBe("Kolaborasi tim");
    expect(s17?.currentLevel).toBe(0);
    expect(s17?.requiredLevel).toBe(3);
    expect(s17?.gap).toBe(3);
    expect(s17?.suggestedKeywords.length).toBeGreaterThan(0);

    const pathR03 = buildLearningPath({
      role: ROLE_MAP["R03"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      hoursPerWeek: 4,
    });
    expect(pathR03.missingCourseSkillIds).toContain("S17");
  });

  it("executes full Rani demo scenario: compose, status updates, progress, reorder, persistence, and skill update impact", () => {
    // 1. Initial demo Rani readiness on R01 is 62
    const initialState = useKarieraStore.getState();
    const initialGap = calculateGapAnalysis({
      role: ROLE_MAP["R01"],
      userSkills: initialState.skills,
      skillMap: SKILL_MAP,
      portfolio: initialState.portfolio,
    });
    expect(initialGap.readinessScore).toBe(62);

    // 2. Compose learning path with 4 hours/week
    const composed = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: initialState.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      portfolio: initialState.portfolio,
      preferences: initialState.user?.preferences,
      hoursPerWeek: 4,
      analysisId: initialState.snapshots[initialState.snapshots.length - 1]?.id,
    });
    const narrative = buildDeterministicLearningNarrative({
      role: ROLE_MAP["R01"],
      path: composed,
      userSkills: initialState.skills,
      skillMap: SKILL_MAP,
      portfolio: initialState.portfolio,
    });
    expect(narrative.summary).toContain("Frontend Developer");

    useKarieraStore.getState().saveLearningPath({
      ...composed,
      narrativeSummary: narrative.summary,
    });

    const afterSave = useKarieraStore.getState();
    expect(afterSave.activeLearningPathId).toBe(composed.id);
    const active = afterSave.learningPaths.find(
      (lp) => lp.id === afterSave.activeLearningPathId
    );
    expect(active).toBeDefined();
    expect(active!.items.length).toBeGreaterThanOrEqual(5);

    // 3. Change first item to Sedang and second item to Selesai
    const firstId = active!.items[0].id;
    const secondId = active!.items[1].id;
    useKarieraStore.getState().updateLearningItemStatus(active!.id, firstId, "Sedang");
    useKarieraStore.getState().updateLearningItemStatus(active!.id, secondId, "Selesai");

    const afterStatus = useKarieraStore.getState();
    const updatedPath = afterStatus.learningPaths.find(
      (lp) => lp.id === active!.id
    )!;
    const progress = calculateLearningProgress(updatedPath, RESOURCE_MAP);
    expect(progress.inProgress).toBe(1);
    expect(progress.completed).toBe(1);
    expect(progress.percent).toBe(Math.round((1 / updatedPath.items.length) * 100));

    // 4. Reorder items and verify persistence in localStorage across re-hydration
    const swappedIds = [
      updatedPath.items[1].id,
      updatedPath.items[0].id,
      ...updatedPath.items.slice(2).map((it) => it.id),
    ];
    useKarieraStore.getState().reorderLearningItems(updatedPath.id, swappedIds);

    const rawStored = window.localStorage.getItem(STORAGE_KEY);
    expect(rawStored).not.toBeNull();

    // Simulate browser refresh by re-hydrating store from localStorage
    useKarieraStore.setState({ hasHydrated: false, learningPaths: [] });
    useKarieraStore.getState().hydrate();

    const rehydrated = useKarieraStore.getState();
    const rehydratedPath = rehydrated.learningPaths.find(
      (lp) => lp.id === updatedPath.id
    )!;
    expect(rehydratedPath.items[0].id).toBe(swappedIds[0]);
    expect(rehydratedPath.items[0].status).toBe("Selesai");
    expect(rehydratedPath.items[1].status).toBe("Sedang");

    // 5. Updating skill level (e.g. closing S02 gap) removes C02 when recomposed
    useKarieraStore.getState().updateSkillLevel("S02", 4);
    const recomposed = buildLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: useKarieraStore.getState().skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      hoursPerWeek: 4,
    });
    expect(recomposed.items.some((it) => it.resourceId === "C02")).toBe(false);
  });
});
