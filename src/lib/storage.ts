import { DEMO_SEED, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import type {
  ActivityEntry,
  AppState,
  CareerGoal,
  JobApplication,
  LearningPath,
  OnboardingDraft,
  PortfolioItem,
} from "@/types";

export const STORAGE_KEY = "kariera_app_state_v1";

export const COLLECTION_STORAGE_KEYS = {
  portfolioItems: "portfolioItems",
  applications: "applications",
  goals: "goals",
  activities: "activities",
  learningPaths: "learningPaths",
} as const;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function createEmptyDraft(): OnboardingDraft {
  return {
    step: 1,
    name: "",
    university: "",
    major: "",
    semester: 5,
    interests: [],
    targetRoleIds: [],
    primaryRoleId: "",
    skills: {},
  };
}

/** Build the complete initial demo state for Rani Puspita (score 62). */
export function createDemoAppState(): AppState {
  const seed = clone(DEMO_SEED);
  const roleR01 = ROLE_MAP["R01"];

  const enrichedSnapshots = seed.snapshots.map((snap) => {
    if (snap.id === "snap-2026-12-14" && roleR01) {
      const analysis = calculateGapAnalysis({
        role: roleR01,
        userSkills: seed.skills,
        skillMap: SKILL_MAP,
        portfolio: seed.portfolio,
      });
      return {
        ...snap,
        items: analysis.items,
      };
    }
    return snap;
  });

  return {
    isAuthenticated: true,
    user: seed.user,
    skills: seed.skills,
    snapshots: enrichedSnapshots,
    learningPaths: [seed.learningPath],
    activeLearningPathId: seed.learningPath.id,
    portfolio: seed.portfolio,
    savedJobIds: ["J01"],
    applications: seed.applications,
    careerGoal: seed.careerGoal,
    activities: seed.activities,
    onboardingDraft: createEmptyDraft(),
  };
}

/** Build a clean unauthenticated state. */
export function createSignedOutAppState(): AppState {
  return {
    isAuthenticated: false,
    user: null,
    skills: {},
    snapshots: [],
    learningPaths: [],
    activeLearningPathId: null,
    portfolio: [],
    savedJobIds: [],
    applications: [],
    careerGoal: null,
    activities: [],
    onboardingDraft: createEmptyDraft(),
  };
}

/**
 * Safely migrate legacy AppState objects that may miss newly added collection keys,
 * and synchronize dedicated storage keys (portfolioItems, applications, goals,
 * activities, learningPaths) if present.
 */
export function migrateAppState(rawState: Partial<AppState> | null): AppState | null {
  if (!rawState || typeof rawState !== "object") return null;

  const base = createSignedOutAppState();

  const storedPortfolio =
    typeof window !== "undefined"
      ? safeParseJson<PortfolioItem[]>(
          window.localStorage.getItem(COLLECTION_STORAGE_KEYS.portfolioItems)
        )
      : null;
  const storedApplications =
    typeof window !== "undefined"
      ? safeParseJson<JobApplication[]>(
          window.localStorage.getItem(COLLECTION_STORAGE_KEYS.applications)
        )
      : null;
  const storedGoal =
    typeof window !== "undefined"
      ? safeParseJson<CareerGoal | null>(
          window.localStorage.getItem(COLLECTION_STORAGE_KEYS.goals)
        )
      : null;
  const storedActivities =
    typeof window !== "undefined"
      ? safeParseJson<ActivityEntry[]>(
          window.localStorage.getItem(COLLECTION_STORAGE_KEYS.activities)
        )
      : null;
  const storedLearningPaths =
    typeof window !== "undefined"
      ? safeParseJson<LearningPath[]>(
          window.localStorage.getItem(COLLECTION_STORAGE_KEYS.learningPaths)
        )
      : null;

  const learningPaths = Array.isArray(rawState.learningPaths)
    ? rawState.learningPaths
    : Array.isArray(storedLearningPaths)
      ? storedLearningPaths
      : base.learningPaths;

  const portfolio = Array.isArray(rawState.portfolio)
    ? rawState.portfolio
    : Array.isArray(storedPortfolio)
      ? storedPortfolio
      : base.portfolio;

  const applications = Array.isArray(rawState.applications)
    ? rawState.applications
    : Array.isArray(storedApplications)
      ? storedApplications
      : base.applications;

  const activities = Array.isArray(rawState.activities)
    ? rawState.activities
    : Array.isArray(storedActivities)
      ? storedActivities
      : base.activities;

  const careerGoal =
    rawState.careerGoal !== undefined
      ? rawState.careerGoal
      : storedGoal !== undefined
        ? storedGoal
        : base.careerGoal;

  return {
    ...base,
    ...rawState,
    skills:
      rawState.skills && typeof rawState.skills === "object"
        ? rawState.skills
        : base.skills,
    snapshots: Array.isArray(rawState.snapshots)
      ? rawState.snapshots
      : base.snapshots,
    learningPaths,
    activeLearningPathId:
      rawState.activeLearningPathId ?? learningPaths[0]?.id ?? null,
    portfolio,
    savedJobIds: Array.isArray(rawState.savedJobIds)
      ? rawState.savedJobIds
      : base.savedJobIds,
    applications,
    careerGoal,
    activities,
    onboardingDraft:
      rawState.onboardingDraft && typeof rawState.onboardingDraft === "object"
        ? { ...base.onboardingDraft, ...rawState.onboardingDraft }
        : base.onboardingDraft,
  };
}

/** SSR-safe read from localStorage. Returns null on server or missing/corrupt data. */
export function loadAppState(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return migrateAppState(parsed);
  } catch {
    return null;
  }
}

/** SSR-safe write to localStorage. Never throws on runtime storage limits. */
export function saveAppState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.localStorage.setItem(
      COLLECTION_STORAGE_KEYS.portfolioItems,
      JSON.stringify(state.portfolio)
    );
    window.localStorage.setItem(
      COLLECTION_STORAGE_KEYS.applications,
      JSON.stringify(state.applications)
    );
    window.localStorage.setItem(
      COLLECTION_STORAGE_KEYS.goals,
      JSON.stringify(state.careerGoal)
    );
    window.localStorage.setItem(
      COLLECTION_STORAGE_KEYS.activities,
      JSON.stringify(state.activities)
    );
    window.localStorage.setItem(
      COLLECTION_STORAGE_KEYS.learningPaths,
      JSON.stringify(state.learningPaths)
    );
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

/** Reset localStorage back to initial demo state for Rani. */
export function resetDemoAppState(): AppState {
  const fresh = createDemoAppState();
  saveAppState(fresh);
  return fresh;
}

/** Clear localStorage completely for account deletion. */
export function clearAppState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    for (const key of Object.values(COLLECTION_STORAGE_KEYS)) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage removal errors
  }
}
