import { DEMO_SEED, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { calculateGapAnalysis } from "@/lib/scoring";
import type { AppState, OnboardingDraft } from "@/types";

export const STORAGE_KEY = "kariera_app_state_v1";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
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

/** SSR-safe read from localStorage. Returns null on server or missing/corrupt data. */
export function loadAppState(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** SSR-safe write to localStorage. Never throws on runtime storage limits. */
export function saveAppState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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
  } catch {
    // Ignore storage removal errors
  }
}
