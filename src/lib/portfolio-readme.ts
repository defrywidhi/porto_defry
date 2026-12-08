import "server-only";

import { GITHUB_REPO_PATTERN } from "@/lib/portfolio-admin";

const ALLOWED_KEYS = new Set([
  "title_id",
  "title_en",
  "summary_id",
  "summary_en",
  "category",
  "year",
  "role_id",
  "role_en",
  "tech_stack",
  "demo_url",
  "background_id",
  "background_en",
  "solution_id",
  "solution_en",
  "result_id",
  "result_en",
] as const);

export type PortfolioReadmeKey =
  typeof ALLOWED_KEYS extends Set<infer T> ? T : never;

export type PortfolioReadmeBlock = Partial<Record<PortfolioReadmeKey, string>>;

export async function fetchRepoReadme(repo: string): Promise<string | null> {
  if (!GITHUB_REPO_PATTERN.test(repo)) {
    return null;
  }

  const headers: HeadersInit = {
    Accept: "application/vnd.github.raw+json",
    "User-Agent": "porto-defry-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${repo}/readme`,
      {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!response.ok) return null;

    const text = await response.text();
    return text.slice(0, 200_000);
  } catch {
    return null;
  }
}

export function parsePortfolioBlock(
  markdown: string
): PortfolioReadmeBlock | null {
  const match = markdown.match(/<!--\s*portfolio\s*\r?\n([\s\S]*?)-->/i);
  if (!match) return null;

  const result: PortfolioReadmeBlock = {};
  const lines = match[1].split(/\r?\n/);

  for (const line of lines) {
    const lineMatch = line.match(/^\s*([a-z_]+)\s*:\s*(.*)$/);
    if (!lineMatch) continue;

    const key = lineMatch[1] as PortfolioReadmeKey;
    if (!ALLOWED_KEYS.has(key)) continue;

    const value = lineMatch[2].trim();
    if (value) {
      result[key] = value;
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}
