"use client";

import { create } from "zustand";
import { JOB_MAP, RESOURCE_MAP, ROLE_MAP, SKILL_MAP } from "@/lib/data";
import { recalculatePathTotals } from "@/lib/learning-path";
import { calculateGapAnalysis } from "@/lib/scoring";
import {
  clearAppState,
  createDemoAppState,
  createEmptyDraft,
  createSignedOutAppState,
  loadAppState,
  resetDemoAppState,
  saveAppState,
} from "@/lib/storage";
import type {
  ActivityEntry,
  AnalysisSnapshot,
  ApplicationStatus,
  AppState,
  CareerMilestone,
  LearningItemStatus,
  LearningPath,
  LearningPathItem,
  OnboardingDraft,
  PortfolioItem,
  UserAccount,
  UserPreferences,
  UserRole,
  UserSkillEntry,
} from "@/types";

interface KarieraStore extends AppState {
  hasHydrated: boolean;
  hydrate: () => void;
  loginAsDemo: () => void;
  loginWithCredentials: (params: { email: string; name?: string }) => void;
  registerAccount: (params: {
    name: string;
    email: string;
    role: UserRole;
  }) => void;
  logout: () => void;
  resetDemoData: () => void;
  deleteAccount: () => void;
  updateOnboardingDraft: (partial: Partial<OnboardingDraft>) => void;
  completeOnboarding: () => void;
  updateUserProfile: (partial: Partial<UserAccount>) => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
  updateSkillLevel: (skillId: string, selfLevel: number) => void;
  runAndSaveAnalysis: (roleId: string, narrativeSummary?: string) => AnalysisSnapshot | null;
  saveLearningPath: (path: LearningPath) => void;
  setActiveLearningPath: (pathId: string) => void;
  updateLearningItemStatus: (
    pathId: string,
    itemId: string,
    status: LearningItemStatus,
    confirmLevelBoost?: boolean
  ) => void;
  reorderLearningItems: (pathId: string, itemIds: string[]) => void;
  updateLearningPathItems: (pathId: string, items: LearningPathItem[]) => void;
  updateLearningHoursPerWeek: (pathId: string, hoursPerWeek: number) => void;
  addCourseToLearningPath: (pathId: string, item: LearningPathItem) => void;
  addPortfolioItem: (
    item: Omit<PortfolioItem, "id" | "createdAt">
  ) => PortfolioItem | null;
  updatePortfolioItem: (
    id: string,
    partial: Partial<Omit<PortfolioItem, "id" | "createdAt">>
  ) => void;
  deletePortfolioItem: (id: string) => void;
  togglePublicPortfolio: () => void;
  toggleSavedJob: (jobId: string) => void;
  applyToJob: (jobId: string) => boolean;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => void;
  updateApplicationNotes: (applicationId: string, notes: string) => void;
  addMilestone: (milestone: Omit<CareerMilestone, "id">) => void;
  updateMilestone: (id: string, partial: Partial<Omit<CareerMilestone, "id">>) => void;
  toggleMilestone: (id: string) => void;
  deleteMilestone: (id: string) => void;
  updateGoalDeadline: (deadline: string) => void;
  updateGoalRole: (roleId: string) => void;
  syncGoalMilestonesFromPath: (path: LearningPath) => void;
}

function persist(next: AppState): AppState {
  saveAppState(next);
  return next;
}

function createActivity(
  type: ActivityEntry["type"],
  title: string,
  description: string,
  refId?: string
): ActivityEntry {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    title,
    description,
    refId,
    createdAt: new Date().toISOString(),
  };
}

const initialState = createSignedOutAppState();

export const useKarieraStore = create<KarieraStore>((set, get) => ({
  ...initialState,
  hasHydrated: false,

  hydrate: () => {
    const stored = loadAppState();
    if (stored) {
      set({ ...stored, hasHydrated: true });
      return;
    }
    const demo = createDemoAppState();
    saveAppState(demo);
    set({ ...demo, hasHydrated: true });
  },

  loginAsDemo: () => {
    const demo = resetDemoAppState();
    set({ ...demo, hasHydrated: true });
  },

  loginWithCredentials: ({ email, name }) => {
    const existing = loadAppState();
    if (existing?.user && existing.user.email.toLowerCase() === email.toLowerCase()) {
      const next = persist({ ...existing, isAuthenticated: true });
      set(next);
      return;
    }

    const demo = createDemoAppState();
    if (email.toLowerCase() === demo.user?.email.toLowerCase()) {
      const next = persist(demo);
      set(next);
      return;
    }

    const usernameBase = email.split("@")[0]?.replace(/[^a-zA-Z0-9_-]/g, "") || "pengguna";
    const freshUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: name?.trim() || usernameBase,
      email,
      username: usernameBase.toLowerCase(),
      role: "student",
      university: "",
      major: "",
      semester: 5,
      bio: "",
      interests: [],
      targetRoleIds: ["R01"],
      primaryRoleId: "R01",
      isPublicPortfolio: true,
      onboardingCompleted: false,
      preferences: {
        budget: "Gratis",
        hoursPerWeek: 4,
        language: "Indonesia",
        preferredWorkMode: "Semua",
        preferredLocation: "Jakarta",
      },
      streakDays: 1,
      createdAt: new Date().toISOString(),
    };

    const next = persist({
      ...createSignedOutAppState(),
      isAuthenticated: true,
      user: freshUser,
      onboardingDraft: {
        ...createEmptyDraft(),
        name: freshUser.name,
      },
    });
    set(next);
  },

  registerAccount: ({ name, email, role }) => {
    const usernameBase =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "mahasiswa";

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name,
      email,
      username: `${usernameBase}-${Math.floor(100 + Math.random() * 900)}`,
      role,
      university: "",
      major: "",
      semester: 5,
      bio: "",
      interests: [],
      targetRoleIds: ["R01"],
      primaryRoleId: "R01",
      isPublicPortfolio: true,
      onboardingCompleted: role !== "student",
      preferences: {
        budget: "Gratis",
        hoursPerWeek: 4,
        language: "Indonesia",
        preferredWorkMode: "Semua",
        preferredLocation: "Jakarta",
      },
      streakDays: 1,
      createdAt: new Date().toISOString(),
    };

    const next = persist({
      ...createSignedOutAppState(),
      isAuthenticated: true,
      user: newUser,
      onboardingDraft: {
        ...createEmptyDraft(),
        name,
      },
    });
    set(next);
  },

  logout: () => {
    const state = get();
    const next = persist({
      ...state,
      isAuthenticated: false,
    });
    set(next);
  },

  resetDemoData: () => {
    const demo = resetDemoAppState();
    set({ ...demo, hasHydrated: true });
  },

  deleteAccount: () => {
    clearAppState();
    const blank = createSignedOutAppState();
    set({ ...blank, hasHydrated: true });
  },

  updateOnboardingDraft: (partial) => {
    const state = get();
    const next = persist({
      ...state,
      onboardingDraft: {
        ...state.onboardingDraft,
        ...partial,
      },
    });
    set(next);
  },

  completeOnboarding: () => {
    const state = get();
    if (!state.user) return;
    const draft = state.onboardingDraft;
    const now = new Date().toISOString();

    const updatedSkills: Record<string, UserSkillEntry> = { ...state.skills };
    for (const [skillId, level] of Object.entries(draft.skills)) {
      updatedSkills[skillId] = {
        skillId,
        selfLevel: level,
        updatedAt: now,
      };
    }

    const primaryRoleId = draft.primaryRoleId || draft.targetRoleIds[0] || "R01";
    const targetRoleIds =
      draft.targetRoleIds.length > 0 ? draft.targetRoleIds : [primaryRoleId];

    const updatedUser: UserAccount = {
      ...state.user,
      name: draft.name.trim() || state.user.name,
      university: draft.university.trim(),
      major: draft.major.trim(),
      semester: draft.semester,
      interests: draft.interests,
      targetRoleIds,
      primaryRoleId,
      onboardingCompleted: true,
    };

    const next = persist({
      ...state,
      user: updatedUser,
      skills: updatedSkills,
      careerGoal: state.careerGoal ?? {
        id: `goal-${Date.now()}`,
        roleId: primaryRoleId,
        deadline: "2027-06-30",
        milestones: [],
      },
    });
    set(next);
  },

  updateUserProfile: (partial) => {
    const state = get();
    if (!state.user) return;
    const next = persist({
      ...state,
      user: { ...state.user, ...partial },
    });
    set(next);
  },

  updatePreferences: (partial) => {
    const state = get();
    if (!state.user) return;
    const next = persist({
      ...state,
      user: {
        ...state.user,
        preferences: {
          ...state.user.preferences,
          ...partial,
        },
      },
    });
    set(next);
  },

  updateSkillLevel: (skillId, selfLevel) => {
    const state = get();
    const existing = state.skills[skillId];
    const next = persist({
      ...state,
      skills: {
        ...state.skills,
        [skillId]: {
          skillId,
          selfLevel,
          quizLevel: existing?.quizLevel,
          updatedAt: new Date().toISOString(),
        },
      },
    });
    set(next);
  },

  runAndSaveAnalysis: (roleId, narrativeSummary = "") => {
    const state = get();
    const role = ROLE_MAP[roleId];
    if (!role) return null;

    const result = calculateGapAnalysis({
      role,
      userSkills: state.skills,
      skillMap: SKILL_MAP,
      portfolio: state.portfolio,
    });

    const snapshot: AnalysisSnapshot = {
      id: `snap-${Date.now()}`,
      roleId,
      readinessScore: result.readinessScore,
      scoreLabel: result.scoreLabel,
      totalWeightedGap: result.totalWeightedGap,
      items: result.items,
      narrativeSummary,
      createdAt: new Date().toISOString(),
    };

    // Keep maximum 5 most recent snapshots per PRD edge-case rule
    const updatedSnapshots = [...state.snapshots, snapshot].slice(-5);
    const activity = createActivity(
      "analisis",
      `Menjalankan analisis gap ${role.name}`,
      `Skor kesiapan mencapai ${result.readinessScore} (${result.scoreLabel}).`,
      snapshot.id
    );

    const next = persist({
      ...state,
      snapshots: updatedSnapshots,
      activities: [activity, ...state.activities],
    });
    set(next);
    return snapshot;
  },

  saveLearningPath: (path) => {
    const state = get();
    const activity = createActivity(
      "belajar",
      `Menyusun jalur belajar ${ROLE_MAP[path.roleId]?.name ?? path.roleId}`,
      `${path.items.length} materi terjadwal dalam ${path.totalWeeks} minggu.`,
      path.id
    );
    const updatedUser = state.user
      ? {
          ...state.user,
          preferences: {
            ...state.user.preferences,
            hoursPerWeek: path.hoursPerWeek,
          },
        }
      : null;

    const next = persist({
      ...state,
      user: updatedUser,
      learningPaths: [
        path,
        ...state.learningPaths.filter((lp) => lp.id !== path.id),
      ].slice(0, 10),
      activeLearningPathId: path.id,
      activities: [activity, ...state.activities],
    });
    set(next);
  },

  setActiveLearningPath: (pathId) => {
    const state = get();
    if (!state.learningPaths.some((lp) => lp.id === pathId)) return;
    const next = persist({
      ...state,
      activeLearningPathId: pathId,
    });
    set(next);
  },

  updateLearningItemStatus: (pathId, itemId, status, confirmLevelBoost = false) => {
    const state = get();
    const previousItem = state.learningPaths
      .find((lp) => lp.id === pathId)
      ?.items.find((it) => it.id === itemId);

    const updatedPaths = state.learningPaths.map((lp) => {
      if (lp.id !== pathId) return lp;
      return {
        ...lp,
        items: lp.items.map((item) =>
          item.id === itemId ? { ...item, status } : item
        ),
      };
    });

    let updatedSkills = state.skills;
    const targetPath = updatedPaths.find((lp) => lp.id === pathId);
    const targetItem = targetPath?.items.find((it) => it.id === itemId);

    if (status === "Selesai" && confirmLevelBoost && targetItem) {
      const resource = RESOURCE_MAP[targetItem.resourceId];
      if (resource) {
        const hasEvidence =
          state.portfolio.some((pf) =>
            pf.skillIds.includes(targetItem.skillId)
          ) || typeof state.skills[targetItem.skillId]?.quizLevel === "number";
        const targetLevel = hasEvidence
          ? resource.levelTo
          : Math.max(0, resource.levelTo - 1);
        const current = state.skills[targetItem.skillId]?.selfLevel ?? 0;
        if (targetLevel > current) {
          updatedSkills = {
            ...state.skills,
            [targetItem.skillId]: {
              skillId: targetItem.skillId,
              selfLevel: targetLevel,
              quizLevel: state.skills[targetItem.skillId]?.quizLevel,
              updatedAt: new Date().toISOString(),
            },
          };
        }
      }
    }

    let activities = state.activities;
    if (targetItem && previousItem?.status !== status) {
      const courseTitle =
        RESOURCE_MAP[targetItem.resourceId]?.title ?? targetItem.resourceId;
      if (status === "Selesai") {
        activities = [
          createActivity(
            "belajar",
            `Menyelesaikan materi ${courseTitle}`,
            "Progres jalur belajar diperbarui.",
            targetItem.resourceId
          ),
          ...state.activities,
        ];
      } else if (status === "Sedang") {
        activities = [
          createActivity(
            "belajar",
            `Mulai mempelajari ${courseTitle}`,
            "Status materi diperbarui menjadi Sedang dipelajari.",
            targetItem.resourceId
          ),
          ...state.activities,
        ];
      }
    }

    const next = persist({
      ...state,
      learningPaths: updatedPaths,
      skills: updatedSkills,
      activities,
    });
    set(next);
  },

  reorderLearningItems: (pathId, itemIds) => {
    const state = get();
    const updatedPaths = state.learningPaths.map((lp) => {
      if (lp.id !== pathId) return lp;
      const itemMap = new Map(lp.items.map((it) => [it.id, it]));
      const reordered = itemIds
        .map((id) => itemMap.get(id))
        .filter((it): it is NonNullable<typeof it> => Boolean(it));
      return { ...lp, items: reordered };
    });

    const next = persist({
      ...state,
      learningPaths: updatedPaths,
    });
    set(next);
  },

  updateLearningPathItems: (pathId, items) => {
    const state = get();
    const updatedPaths = state.learningPaths.map((lp) => {
      if (lp.id !== pathId) return lp;
      const { totalHours, totalWeeks } = recalculatePathTotals(
        items,
        lp.hoursPerWeek,
        RESOURCE_MAP
      );
      return {
        ...lp,
        items,
        totalHours,
        totalWeeks,
      };
    });

    const next = persist({
      ...state,
      learningPaths: updatedPaths,
    });
    set(next);
  },

  updateLearningHoursPerWeek: (pathId, hoursPerWeek) => {
    const state = get();
    const safeHours = hoursPerWeek > 0 ? Math.min(60, Math.round(hoursPerWeek)) : 4;
    const updatedPaths = state.learningPaths.map((lp) => {
      if (lp.id !== pathId) return lp;
      const totalWeeks =
        lp.items.length === 0
          ? 1
          : Math.max(1, Math.ceil(lp.totalHours / safeHours));
      return {
        ...lp,
        hoursPerWeek: safeHours,
        totalWeeks,
      };
    });

    const updatedUser = state.user
      ? {
          ...state.user,
          preferences: {
            ...state.user.preferences,
            hoursPerWeek: safeHours,
          },
        }
      : null;

    const next = persist({
      ...state,
      user: updatedUser,
      learningPaths: updatedPaths,
    });
    set(next);
  },

  addCourseToLearningPath: (pathId, item) => {
    const state = get();
    const updatedPaths = state.learningPaths.map((lp) => {
      if (lp.id !== pathId) return lp;
      if (lp.items.some((existing) => existing.resourceId === item.resourceId)) {
        return lp;
      }
      const nextItems = [...lp.items, item];
      const { totalHours, totalWeeks } = recalculatePathTotals(
        nextItems,
        lp.hoursPerWeek,
        RESOURCE_MAP
      );
      return {
        ...lp,
        items: nextItems,
        totalHours,
        totalWeeks,
      };
    });

    const courseTitle = RESOURCE_MAP[item.resourceId]?.title ?? item.resourceId;
    const activity = createActivity(
      "belajar",
      `Menambahkan ${courseTitle} ke jalur belajar`,
      "Materi baru ditambahkan dari katalog rekomendasi.",
      item.resourceId
    );

    const next = persist({
      ...state,
      learningPaths: updatedPaths,
      activities: [activity, ...state.activities],
    });
    set(next);
  },

  addPortfolioItem: (item) => {
    const state = get();
    if (state.portfolio.length >= 20) return null;

    const created: PortfolioItem = {
      ...item,
      id: `pf-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const activity = createActivity(
      "portofolio",
      `Menambahkan ${item.type.toLowerCase()} ${item.title}`,
      `Tertaut ke ${item.skillIds.length} skill.`,
      created.id
    );

    const next = persist({
      ...state,
      portfolio: [created, ...state.portfolio],
      activities: [activity, ...state.activities],
    });
    set(next);
    return created;
  },

  updatePortfolioItem: (id, partial) => {
    const state = get();
    const next = persist({
      ...state,
      portfolio: state.portfolio.map((item) =>
        item.id === id ? { ...item, ...partial } : item
      ),
    });
    set(next);
  },

  deletePortfolioItem: (id) => {
    const state = get();
    const next = persist({
      ...state,
      portfolio: state.portfolio.filter((item) => item.id !== id),
    });
    set(next);
  },

  togglePublicPortfolio: () => {
    const state = get();
    if (!state.user) return;
    const next = persist({
      ...state,
      user: {
        ...state.user,
        isPublicPortfolio: !state.user.isPublicPortfolio,
      },
    });
    set(next);
  },

  toggleSavedJob: (jobId) => {
    const state = get();
    const exists = state.savedJobIds.includes(jobId);
    const job = JOB_MAP[jobId];
    let nextApplications = state.applications;

    if (exists) {
      nextApplications = state.applications.filter(
        (app) => !(app.jobId === jobId && app.status === "Disimpan")
      );
    } else if (job && !state.applications.some((app) => app.jobId === jobId)) {
      nextApplications = [
        {
          id: `app-saved-${jobId.toLowerCase()}-${Date.now()}`,
          jobId,
          company: job.company,
          position: job.title,
          status: "Disimpan" as const,
          appliedAt: new Date().toISOString().slice(0, 10),
          notes: "Disimpan dari daftar lowongan.",
        },
        ...state.applications,
      ];
    }

    const next = persist({
      ...state,
      savedJobIds: exists
        ? state.savedJobIds.filter((id) => id !== jobId)
        : [jobId, ...state.savedJobIds],
      applications: nextApplications,
    });
    set(next);
  },

  applyToJob: (jobId) => {
    const state = get();
    const job = JOB_MAP[jobId];
    if (!job || job.status === "tutup") return false;
    const existing = state.applications.find((app) => app.jobId === jobId);
    if (existing && existing.status !== "Disimpan") return false;

    const today = new Date().toISOString().slice(0, 10);
    const nextApplications = existing
      ? state.applications.map((app) =>
          app.id === existing.id
            ? { ...app, status: "Dilamar" as const, appliedAt: today }
            : app
        )
      : [
          {
            id: `app-${Date.now()}`,
            jobId,
            company: job.company,
            position: job.title,
            status: "Dilamar" as const,
            appliedAt: today,
            notes: "",
          },
          ...state.applications,
        ];

    const activity = createActivity(
      "lamaran",
      `Mengirim lamaran ke ${job.company}`,
      `Posisi ${job.title} berstatus Dilamar.`,
      jobId
    );

    const next = persist({
      ...state,
      applications: nextApplications,
      activities: [activity, ...state.activities],
    });
    set(next);
    return true;
  },

  updateApplicationStatus: (applicationId, status) => {
    const state = get();
    const next = persist({
      ...state,
      applications: state.applications.map((app) =>
        app.id === applicationId ? { ...app, status } : app
      ),
    });
    set(next);
  },

  updateApplicationNotes: (applicationId, notes) => {
    const state = get();
    const next = persist({
      ...state,
      applications: state.applications.map((app) =>
        app.id === applicationId ? { ...app, notes } : app
      ),
    });
    set(next);
  },

  addMilestone: (milestone) => {
    const state = get();
    if (!state.careerGoal) return;
    const created: CareerMilestone = {
      ...milestone,
      id: `ms-${Date.now()}`,
    };
    const next = persist({
      ...state,
      careerGoal: {
        ...state.careerGoal,
        milestones: [...state.careerGoal.milestones, created],
      },
    });
    set(next);
  },

  updateMilestone: (id, partial) => {
    const state = get();
    if (!state.careerGoal) return;
    const next = persist({
      ...state,
      careerGoal: {
        ...state.careerGoal,
        milestones: state.careerGoal.milestones.map((ms) =>
          ms.id === id ? { ...ms, ...partial } : ms
        ),
      },
    });
    set(next);
  },

  toggleMilestone: (id) => {
    const state = get();
    if (!state.careerGoal) return;
    const next = persist({
      ...state,
      careerGoal: {
        ...state.careerGoal,
        milestones: state.careerGoal.milestones.map((ms) =>
          ms.id === id ? { ...ms, done: !ms.done } : ms
        ),
      },
    });
    set(next);
  },

  deleteMilestone: (id) => {
    const state = get();
    if (!state.careerGoal) return;
    const next = persist({
      ...state,
      careerGoal: {
        ...state.careerGoal,
        milestones: state.careerGoal.milestones.filter((ms) => ms.id !== id),
      },
    });
    set(next);
  },

  updateGoalDeadline: (deadline) => {
    const state = get();
    const currentGoal = state.careerGoal ?? {
      id: `goal-${Date.now()}`,
      roleId: state.user?.primaryRoleId ?? "R01",
      deadline,
      milestones: [],
    };
    const next = persist({
      ...state,
      careerGoal: {
        ...currentGoal,
        deadline,
      },
    });
    set(next);
  },

  updateGoalRole: (roleId) => {
    const state = get();
    const currentGoal = state.careerGoal ?? {
      id: `goal-${Date.now()}`,
      roleId,
      deadline: "2027-06-30",
      milestones: [],
    };
    const next = persist({
      ...state,
      careerGoal: {
        ...currentGoal,
        roleId,
      },
    });
    set(next);
  },

  syncGoalMilestonesFromPath: (path) => {
    const state = get();
    const baseGoal = state.careerGoal ?? {
      id: `goal-${Date.now()}`,
      roleId: path.roleId,
      deadline: "2027-06-30",
      milestones: [],
    };
    const baseDate = new Date();
    const generated: CareerMilestone[] = path.items.map((item, idx) => {
      const resourceTitle =
        RESOURCE_MAP[item.resourceId]?.title ?? item.resourceId;
      const due = new Date(baseDate.getTime());
      due.setDate(due.getDate() + (idx + 1) * 14);
      return {
        id: `ms-lp-${item.id}`,
        title: `Selesaikan ${resourceTitle}`,
        dueDate: due.toISOString().slice(0, 10),
        done: item.status === "Selesai",
      };
    });

    const activity = createActivity(
      "goal",
      `Menyusun milestone dari jalur belajar ${ROLE_MAP[path.roleId]?.name ?? path.roleId}`,
      `${generated.length} milestone disiapkan sesuai jadwal belajar.`,
      path.id
    );

    const next = persist({
      ...state,
      careerGoal: {
        ...baseGoal,
        roleId: path.roleId,
        milestones: generated,
      },
      activities: [activity, ...state.activities],
    });
    set(next);
  },
}));
