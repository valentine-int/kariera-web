import demoAccountJson from "@/data/demo-account.json";
import jobsJson from "@/data/jobs.json";
import resourcesJson from "@/data/resources.json";
import rolesJson from "@/data/roles.json";
import skillsJson from "@/data/skills.json";
import type {
  ActivityEntry,
  AnalysisSnapshot,
  CareerGoal,
  Job,
  JobApplication,
  LearningPath,
  PortfolioItem,
  Resource,
  Role,
  Skill,
  UserAccount,
  UserSkillEntry,
} from "@/types";

export const SKILLS: Skill[] = skillsJson as Skill[];
export const ROLES: Role[] = rolesJson as Role[];
export const RESOURCES: Resource[] = resourcesJson as Resource[];
export const JOBS: Job[] = jobsJson as Job[];

export interface DemoAccountSeed {
  user: UserAccount;
  skills: Record<string, UserSkillEntry>;
  snapshots: AnalysisSnapshot[];
  learningPath: LearningPath;
  portfolio: PortfolioItem[];
  applications: JobApplication[];
  careerGoal: CareerGoal;
  activities: ActivityEntry[];
}

export const DEMO_SEED: DemoAccountSeed = demoAccountJson as DemoAccountSeed;

export const SKILL_MAP: Record<string, Skill> = Object.fromEntries(
  SKILLS.map((skill) => [skill.id, skill])
);

export const ROLE_MAP: Record<string, Role> = Object.fromEntries(
  ROLES.map((role) => [role.id, role])
);

export const RESOURCE_MAP: Record<string, Resource> = Object.fromEntries(
  RESOURCES.map((resource) => [resource.id, resource])
);

export const JOB_MAP: Record<string, Job> = Object.fromEntries(
  JOBS.map((job) => [job.id, job])
);
