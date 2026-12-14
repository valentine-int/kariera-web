import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_SEED, RESOURCES, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateLearningProgress } from "@/lib/learning-path";
import { improveText } from "@/lib/mock-ai";
import {
  calculatePortfolioCompleteness,
  formatPortfolioSummaryText,
} from "@/lib/portfolio";
import {
  getEffectiveResourceHours,
  recommendLearningPath,
  scheduleItemsIntoWeeks,
} from "@/lib/recommend";
import { calculateGapAnalysis } from "@/lib/scoring";
import {
  COLLECTION_STORAGE_KEYS,
  migrateAppState,
  STORAGE_KEY,
} from "@/lib/storage";
import { useKarieraStore } from "@/lib/store";
import type { Resource } from "@/types";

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

describe("Complete Platform Flows (Recommend, Portfolio, Karier, Lowongan, Storage)", () => {
  beforeEach(() => {
    const localStorageMock = createMemoryStorage();
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: localStorageMock },
      writable: true,
      configurable: true,
    });
    useKarieraStore.getState().loginAsDemo();
  });

  it("recommends max 5 priority skills in lib/recommend.ts and matches Rani 37h / 10 weeks", () => {
    const path = recommendLearningPath({
      role: ROLE_MAP["R01"],
      userSkills: DEMO_SEED.skills,
      skillMap: SKILL_MAP,
      resources: RESOURCES,
      portfolio: DEMO_SEED.portfolio,
      hoursPerWeek: 4,
    });

    expect(path.items.length).toBeGreaterThanOrEqual(3);
    expect(path.items.length).toBeLessThanOrEqual(5);
    expect(path.totalHours).toBe(37);
    expect(path.totalWeeks).toBe(10);

    // Changing hoursPerWeek from 8 to 2 increases weeks without changing totalHours
    useKarieraStore.getState().saveLearningPath(path);
    useKarieraStore.getState().updateLearningHoursPerWeek(path.id, 8);
    const at8 = useKarieraStore
      .getState()
      .learningPaths.find((lp) => lp.id === path.id)!;
    expect(at8.totalHours).toBe(37);
    expect(at8.totalWeeks).toBe(5);

    useKarieraStore.getState().updateLearningHoursPerWeek(path.id, 2);
    const at2 = useKarieraStore
      .getState()
      .learningPaths.find((lp) => lp.id === path.id)!;
    expect(at2.totalHours).toBe(37);
    expect(at2.totalWeeks).toBe(19);
  });

  it("handles edge cases: zero duration counts as 1h, 40h at 2h/wk = 20 weeks, weekly buckets", () => {
    const zeroDur: Resource = {
      id: "C99",
      title: "Materi Cepat",
      provider: "Kariera Learning",
      format: "artikel",
      hours: 0,
      cost: 0,
      language: "Indonesia",
      levelFrom: 0,
      levelTo: 2,
      url: "",
      skills: [{ skillId: "S01", coverage: 1 }],
    };
    expect(getEffectiveResourceHours(zeroDur)).toBe(1);

    // 40 hours at 2 hours/week = 20 weeks
    const path40 = recommendLearningPath({
      role: {
        ...ROLE_MAP["R01"],
        requirements: [{ skillId: "S01", requiredLevel: 4, weight: 3 }],
      },
      userSkills: {},
      resources: [
        {
          ...zeroDur,
          id: "C40",
          hours: 40,
        },
      ],
      hoursPerWeek: 2,
    });
    expect(path40.totalHours).toBe(40);
    expect(path40.totalWeeks).toBe(20);

    const schedule = scheduleItemsIntoWeeks(
      [
        { id: "1", resourceId: "C05", skillId: "S05", phase: 1, status: "Belum mulai", reason: "" },
        { id: "2", resourceId: "C07", skillId: "S07", phase: 2, status: "Belum mulai", reason: "" },
      ],
      4
    );
    expect(schedule[0].weekStart).toBe(1);
    expect(schedule[1].weekStart).toBe(2);
  });

  it("computes portfolio completeness, improveText, and updates evidence without changing skill levels", () => {
    const initialSkillLevel = useKarieraStore.getState().skills["S04"]?.selfLevel ?? 1;

    const improved = improveText({
      text: "membuat dashboard analisis",
      title: "Dashboard Penjualan",
      type: "Proyek",
      skillNames: ["SQL", "Visualisasi data"],
    });
    expect(improved.suggestion.length).toBeGreaterThan(20);
    expect(improved.suggestion.length).toBeLessThanOrEqual(500);

    const created = useKarieraStore.getState().addPortfolioItem({
      title: "Dashboard Penjualan",
      type: "Proyek",
      description: improved.suggestion,
      startYear: 2026,
      endYear: 2026,
      dateLabel: "2026",
      url: "https://github.com/rani-demo/dashboard",
      skillIds: ["S04"],
    });
    expect(created).not.toBeNull();

    // Appears at the top of portfolio
    expect(useKarieraStore.getState().portfolio[0].id).toBe(created!.id);
    // Skill level stays unchanged
    expect(useKarieraStore.getState().skills["S04"]?.selfLevel).toBe(initialSkillLevel);

    const completeness = calculatePortfolioCompleteness(
      useKarieraStore.getState().portfolio
    );
    expect(completeness.coveredSkillIds).toContain("S04");
    expect(completeness.percent).toBeGreaterThan(0);

    const summaryText = formatPortfolioSummaryText({
      userName: "Rani Puspita",
      portfolio: useKarieraStore.getState().portfolio,
      skillMap: SKILL_MAP,
    });
    expect(summaryText).toContain("Dashboard Penjualan");

    // Deleting item removes its evidence link without changing skill level
    useKarieraStore.getState().deletePortfolioItem(created!.id);
    expect(
      calculatePortfolioCompleteness(useKarieraStore.getState().portfolio)
        .coveredSkillIds
    ).not.toContain("S04");
    expect(useKarieraStore.getState().skills["S04"]?.selfLevel).toBe(initialSkillLevel);
  });

  it("prevents duplicate job applications and syncs with Career Tracker", () => {
    const appliedFirst = useKarieraStore.getState().applyToJob("J01");
    expect(appliedFirst).toBe(true);

    const appliedDuplicate = useKarieraStore.getState().applyToJob("J01");
    expect(appliedDuplicate).toBe(false);

    const j01Apps = useKarieraStore
      .getState()
      .applications.filter((a) => a.jobId === "J01");
    expect(j01Apps).toHaveLength(1);
    expect(j01Apps[0].status).toBe("Dilamar");
  });

  it("persists 5 collection keys and safely migrates legacy state", () => {
    const storedPortfolio = window.localStorage.getItem(
      COLLECTION_STORAGE_KEYS.portfolioItems
    );
    const storedApps = window.localStorage.getItem(
      COLLECTION_STORAGE_KEYS.applications
    );
    const storedGoals = window.localStorage.getItem(
      COLLECTION_STORAGE_KEYS.goals
    );
    const storedActivities = window.localStorage.getItem(
      COLLECTION_STORAGE_KEYS.activities
    );
    const storedLearningPaths = window.localStorage.getItem(
      COLLECTION_STORAGE_KEYS.learningPaths
    );

    expect(storedPortfolio).not.toBeNull();
    expect(storedApps).not.toBeNull();
    expect(storedGoals).not.toBeNull();
    expect(storedActivities).not.toBeNull();
    expect(storedLearningPaths).not.toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    // Legacy object missing collection arrays migrates safely
    const migrated = migrateAppState({
      isAuthenticated: true,
      user: DEMO_SEED.user,
      skills: DEMO_SEED.skills,
    });
    expect(migrated).not.toBeNull();
    expect(Array.isArray(migrated?.portfolio)).toBe(true);
    expect(Array.isArray(migrated?.applications)).toBe(true);
    expect(Array.isArray(migrated?.activities)).toBe(true);
    expect(Array.isArray(migrated?.learningPaths)).toBe(true);
  });

  it("restores exact demo state on resetDemoData", () => {
    useKarieraStore.getState().updateSkillLevel("S04", 5);
    useKarieraStore.getState().applyToJob("J01");
    useKarieraStore.getState().resetDemoData();

    const state = useKarieraStore.getState();
    expect(state.user?.username).toBe("rani-puspita");
    expect(state.user?.streakDays).toBe(4);
    expect(
      calculateGapAnalysis({
        role: ROLE_MAP["R01"],
        userSkills: state.skills,
        skillMap: SKILL_MAP,
        portfolio: state.portfolio,
      }).readinessScore
    ).toBe(62);
    expect(state.snapshots.map((s) => s.readinessScore)).toEqual([54, 58, 62]);
    expect(state.learningPaths).toHaveLength(1);
    expect(
      calculateLearningProgress(state.learningPaths[0], {}).percent
    ).toBe(40);
    expect(state.portfolio).toHaveLength(3);
    expect(state.applications).toHaveLength(2);
    expect(
      state.applications.find((a) => a.jobId === "J02")?.status
    ).toBe("Dilamar");
    expect(
      state.applications.find((a) => a.jobId === "J03")?.status
    ).toBe("Wawancara");
    expect(state.activities).toHaveLength(6);
  });
});
