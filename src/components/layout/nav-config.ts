import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Radar,
  Settings,
  TrendingUp,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  section: "utama" | "eksplorasi" | "akun";
}

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    section: "utama",
  },
  {
    label: "Skill Gap",
    href: "/skill-gap",
    icon: BarChart3,
    section: "utama",
  },
  {
    label: "Kompetensi",
    href: "/kompetensi",
    icon: Radar,
    section: "utama",
  },
  {
    label: "Belajar",
    href: "/belajar",
    icon: BookOpen,
    section: "utama",
  },
  {
    label: "Portofolio",
    href: "/portofolio",
    icon: FolderKanban,
    section: "utama",
  },
  {
    label: "Karier",
    href: "/karier",
    icon: TrendingUp,
    section: "utama",
  },
  {
    label: "Lowongan",
    href: "/lowongan",
    icon: Briefcase,
    section: "utama",
  },
  {
    label: "Universitas",
    href: "/universitas",
    icon: GraduationCap,
    section: "eksplorasi",
  },
  {
    label: "Perusahaan",
    href: "/perusahaan",
    icon: Building2,
    section: "eksplorasi",
  },
  {
    label: "Pengaturan",
    href: "/pengaturan",
    icon: Settings,
    section: "akun",
  },
];

export const MOBILE_PRIMARY_TABS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Skill Gap", href: "/skill-gap", icon: BarChart3 },
  { label: "Belajar", href: "/belajar", icon: BookOpen },
  { label: "Lowongan", href: "/lowongan", icon: Briefcase },
] as const;

export const MOBILE_DRAWER_ITEMS: NavItem[] = [
  { label: "Kompetensi", href: "/kompetensi", icon: Radar, section: "utama" },
  { label: "Portofolio", href: "/portofolio", icon: FolderKanban, section: "utama" },
  { label: "Karier", href: "/karier", icon: TrendingUp, section: "utama" },
  { label: "Onboarding", href: "/onboarding", icon: Compass, section: "utama" },
  { label: "Universitas", href: "/universitas", icon: GraduationCap, section: "eksplorasi" },
  { label: "Perusahaan", href: "/perusahaan", icon: Building2, section: "eksplorasi" },
  { label: "Pengaturan", href: "/pengaturan", icon: Settings, section: "akun" },
];
