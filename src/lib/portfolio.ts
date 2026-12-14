import { SKILL_MAP } from "@/lib/data";
import type { PortfolioItem, PortfolioItemType, Skill } from "@/types";

export const PORTFOLIO_TYPES: PortfolioItemType[] = [
  "Proyek",
  "Sertifikat",
  "Pengalaman",
  "Pendidikan",
  "Publikasi/Lomba",
];

export interface PortfolioCompletenessResult {
  percent: number;
  coveredSkillIds: string[];
  missingSuggestions: string[];
}

/**
 * Compute portfolio completeness percentage and actionable suggestions
 * purely from current portfolio items.
 */
export function calculatePortfolioCompleteness(
  portfolio: PortfolioItem[]
): PortfolioCompletenessResult {
  const coveredSkillIds = Array.from(
    new Set(portfolio.flatMap((item) => item.skillIds))
  ).sort();

  if (portfolio.length === 0) {
    return {
      percent: 0,
      coveredSkillIds: [],
      missingSuggestions: [
        "Tambahkan minimal 1 Proyek utama beserta tautan repositori atau demo.",
        "Tambahkan Sertifikat atau Pengalaman untuk memperkuat bukti kompetensi.",
        "Tautkan minimal 3 skill yang berbeda pada item portofoliomu.",
      ],
    };
  }

  let score = 0;
  const missingSuggestions: string[] = [];

  const hasProject = portfolio.some((i) => i.type === "Proyek");
  if (hasProject) {
    score += 25;
  } else {
    missingSuggestions.push("Tambahkan minimal 1 item bertipe Proyek.");
  }

  const hasNonProject = portfolio.some((i) => i.type !== "Proyek");
  if (hasNonProject) {
    score += 20;
  } else {
    missingSuggestions.push(
      "Tambahkan item Sertifikat, Pengalaman, atau Publikasi/Lomba sebagai pelengkap."
    );
  }

  if (portfolio.length >= 3) {
    score += 25;
  } else {
    score += Math.round((portfolio.length / 3) * 25);
    missingSuggestions.push(
      `Tambahkan ${3 - portfolio.length} item lagi agar mencapai minimal 3 bukti portofolio.`
    );
  }

  if (coveredSkillIds.length >= 3) {
    score += 20;
  } else {
    score += Math.round((coveredSkillIds.length / 3) * 20);
    missingSuggestions.push(
      "Tautkan lebih banyak tag skill (minimal 3 skill unik) pada item portofolio."
    );
  }

  const allHaveValidLinks = portfolio.every((i) =>
    /^https?:\/\//i.test(i.url.trim())
  );
  if (allHaveValidLinks) {
    score += 10;
  } else {
    missingSuggestions.push(
      "Pastikan seluruh item memiliki tautan bukti http/https yang dapat dibuka."
    );
  }

  return {
    percent: Math.min(100, score),
    coveredSkillIds,
    missingSuggestions,
  };
}

/**
 * Format portfolio items and evidence-backed skills into a shareable text list.
 */
export function formatPortfolioSummaryText(params: {
  userName?: string;
  portfolio: PortfolioItem[];
  skillMap?: Record<string, Skill>;
}): string {
  const { userName = "Mahasiswa", portfolio, skillMap = SKILL_MAP } = params;
  const coveredSkillIds = Array.from(
    new Set(portfolio.flatMap((item) => item.skillIds))
  ).sort();

  const skillLabels = coveredSkillIds.map(
    (id) => skillMap[id]?.name ?? id
  );

  const lines: string[] = [
    `Ringkasan Portofolio — ${userName}`,
    `Total Item: ${portfolio.length}`,
    `Skill Berbekas Bukti (${skillLabels.length}): ${
      skillLabels.length > 0 ? skillLabels.join(", ") : "Belum ada"
    }`,
    "",
    "Daftar Item Portofolio:",
  ];

  if (portfolio.length === 0) {
    lines.push("- Belum ada item portofolio.");
  } else {
    portfolio.forEach((item, idx) => {
      const tags = item.skillIds
        .map((id) => skillMap[id]?.name ?? id)
        .join(", ");
      lines.push(
        `${idx + 1}. [${item.type}] ${item.title} (${item.dateLabel}) — Skill: ${tags || "-"} | Tautan: ${item.url}`
      );
    });
  }

  return lines.join("\n");
}
