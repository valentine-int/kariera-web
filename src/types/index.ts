export type UserRole = "student" | "university" | "company";

export type SkillCategory = "Teknis" | "Tools" | "Soft skill" | "Bahasa";

export type SkillWeight = 1 | 2 | 3;

export type GapCategory = "Kritis" | "Sedang" | "Ringan";

export type ScoreLabel =
  | "Awal"
  | "Berkembang"
  | "Siap bersaing"
  | "Siap melamar";

export type ResourceFormat =
  | "video"
  | "artikel"
  | "proyek"
  | "kursus"
  | "sertifikasi";

export type LearningItemStatus = "Belum mulai" | "Sedang" | "Selesai";

export type LearningPriorityMode =
  | "prioritas_tertinggi"
  | "cepat_selesai"
  | "seimbang";

export type LearningMaterialPreference =
  | "semua"
  | "video"
  | "artikel"
  | "proyek";

export type CourseDifficultyLevel = "Pemula" | "Menengah" | "Lanjutan";

export type PortfolioItemType =
  | "Proyek"
  | "Sertifikat"
  | "Pengalaman"
  | "Pendidikan"
  | "Publikasi/Lomba";

export type ApplicationStatus =
  | "Disimpan"
  | "Dilamar"
  | "Tes/Assessment"
  | "Wawancara"
  | "Penawaran"
  | "Ditolak";

export type WorkMode = "WFO" | "Hybrid" | "Remote";

export type JobType = "Full time" | "Magang" | "Kontrak";

export type JobStatus = "buka" | "tutup";

export type ActivityType =
  | "analisis"
  | "belajar"
  | "portofolio"
  | "lamaran"
  | "goal";

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  definition: string;
  whyItMatters: string;
  sampleTasks: string[];
}

export interface RoleRequirement {
  skillId: string;
  requiredLevel: number; // 1..5
  weight: SkillWeight; // 3 = Penting, 2 = Cukup penting, 1 = Pelengkap
}

export interface Role {
  id: string;
  name: string;
  sector: string;
  description: string;
  avgSalaryRange: string;
  demandLevel: "Tinggi" | "Sangat tinggi" | "Stabil";
  requirements: RoleRequirement[];
}

export interface ResourceSkillCoverage {
  skillId: string;
  coverage: number; // 1..3
}

export interface Resource {
  id: string;
  title: string;
  provider: string;
  format: ResourceFormat;
  hours: number;
  cost: number; // 0 = gratis
  language: string;
  levelFrom: number;
  levelTo: number;
  url: string;
  skills: ResourceSkillCoverage[];
}

export interface JobRequirement {
  skillId: string;
  minLevel: number; // 1..5
  weight: SkillWeight;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  roleId: string;
  location: string;
  workMode: WorkMode;
  type: JobType;
  level: "Junior" | "Menengah";
  salaryMinMillion: number;
  salaryMaxMillion: number;
  description: string;
  requirements: JobRequirement[];
  postedAt: string;
  status: JobStatus;
}

export interface UserSkillEntry {
  skillId: string;
  selfLevel: number; // 0..5
  quizLevel?: number; // 0..5
  updatedAt: string;
}

export interface UserPreferences {
  budget: "Gratis" | "Semua";
  hoursPerWeek: number;
  language: "Indonesia" | "Semua";
  preferredWorkMode: WorkMode | "Semua";
  preferredLocation: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  university: string;
  major: string;
  semester: number;
  bio: string;
  interests: string[];
  targetRoleIds: string[];
  primaryRoleId: string;
  isPublicPortfolio: boolean;
  onboardingCompleted: boolean;
  preferences: UserPreferences;
  streakDays: number;
  createdAt: string;
}

export interface SkillGapItem {
  skillId: string;
  skillName: string;
  category: SkillCategory;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  weight: SkillWeight;
  weightedGap: number;
  gapCategory: GapCategory | null;
  status: "Sesuai" | "Kurang";
  hasEvidence: boolean;
}

export interface GapAnalysisResult {
  roleId: string;
  roleName: string;
  readinessScore: number;
  scoreLabel: ScoreLabel;
  totalWeightedRequired: number;
  totalWeightedGap: number;
  items: SkillGapItem[];
  fulfilledCount: number;
  missingCount: number;
}

export interface AnalysisSnapshot {
  id: string;
  roleId: string;
  readinessScore: number;
  scoreLabel: ScoreLabel;
  totalWeightedGap: number;
  items: SkillGapItem[];
  narrativeSummary: string;
  createdAt: string;
}

export interface LearningPathItem {
  id: string;
  resourceId: string;
  skillId: string;
  coveredSkillIds?: string[];
  phase: 1 | 2 | 3;
  status: LearningItemStatus;
  reason: string;
}

export interface LearningPath {
  id: string;
  roleId: string;
  analysisId?: string;
  hoursPerWeek: number;
  totalHours: number;
  totalWeeks: number;
  priorityMode?: LearningPriorityMode;
  materialPreference?: LearningMaterialPreference;
  narrativeSummary?: string;
  items: LearningPathItem[];
  missingCourseSkillIds: string[];
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  type: PortfolioItemType;
  title: string;
  description: string;
  startYear: number;
  endYear?: number;
  dateLabel: string;
  url: string;
  imageUrl?: string;
  skillIds: string[];
  createdAt: string;
}

export interface CareerMilestone {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
}

export interface CareerGoal {
  id: string;
  roleId: string;
  deadline: string;
  milestones: CareerMilestone[];
}

export interface JobApplication {
  id: string;
  jobId: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  appliedAt: string;
  notes: string;
}

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  refId?: string;
  createdAt: string;
}

export interface OnboardingDraft {
  step: 1 | 2 | 3 | 4;
  name: string;
  university: string;
  major: string;
  semester: number;
  interests: string[];
  targetRoleIds: string[];
  primaryRoleId: string;
  skills: Record<string, number>;
  cvFileName?: string;
}

export interface AppState {
  isAuthenticated: boolean;
  user: UserAccount | null;
  skills: Record<string, UserSkillEntry>;
  snapshots: AnalysisSnapshot[];
  learningPaths: LearningPath[];
  activeLearningPathId: string | null;
  portfolio: PortfolioItem[];
  savedJobIds: string[];
  applications: JobApplication[];
  careerGoal: CareerGoal | null;
  activities: ActivityEntry[];
  onboardingDraft: OnboardingDraft;
}

export interface JobMatchSkillDetail {
  skillId: string;
  skillName: string;
  userLevel: number;
  requiredLevel: number;
  gap: number;
  weight: SkillWeight;
  weightedGap: number;
  status: "Terpenuhi" | "Kurang";
}

export interface JobMatchResult {
  job: Job;
  matchScore: number;
  scoreLabel: ScoreLabel;
  totalWeightedRequired: number;
  totalWeightedGap: number;
  fulfilledSkills: JobMatchSkillDetail[];
  missingSkills: JobMatchSkillDetail[];
  isNearMatch: boolean;
  estimatedCatchUpHours: number;
}
