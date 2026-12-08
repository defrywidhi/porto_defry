import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { cookies } from "next/headers";
import type { Project, ProjectCategory } from "@/data/projects";

const SESSION_COOKIE = "portfolio_admin_session";
const TABLE = "portfolio_project_settings";

export const GITHUB_REPO_PATTERN = /^defrywidhi\/[A-Za-z0-9_.-]+$/;

export type PortfolioProjectSetting = {
  slug: string;
  github_repo: string | null;
  approved: boolean;
  title_id: string | null;
  title_en: string | null;
  summary_id: string | null;
  summary_en: string | null;
  display_order: number;
  category: ProjectCategory | null;
  year: string | null;
  tech_stack: string[];
  demo_url: string | null;
  role_id: string | null;
  role_en: string | null;
  background_id: string | null;
  background_en: string | null;
  solution_id: string | null;
  solution_en: string | null;
  result_id: string | null;
  result_en: string | null;
};

export type PortfolioProjectSettingPatch = Partial<
  Omit<PortfolioProjectSetting, "slug">
>;

export type PortfolioProjectSettingInsert = {
  slug: string;
  github_repo: string | null;
  approved: boolean;
  title_id: string | null;
  title_en: string | null;
  summary_id: string | null;
  summary_en: string | null;
  display_order: number;
  category: ProjectCategory | null;
  year: string | null;
  tech_stack: string[];
  demo_url: string | null;
  role_id?: string | null;
  role_en?: string | null;
  background_id?: string | null;
  background_en?: string | null;
  solution_id?: string | null;
  solution_en?: string | null;
  result_id?: string | null;
  result_en?: string | null;
};

export type RepoMeta = {
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string | null;
};

export type RepoImportData = {
  name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  homepage: string | null;
  createdAt: string | null;
};

export type PublishedProject = Project & {
  repo?: string | null;
};

export type AdminProjectItem = {
  project: Project;
  setting: PortfolioProjectSetting;
  isStatic: boolean;
};

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey || !serviceRoleKey) return null;

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "https:" && parsedUrl.hostname !== "localhost") {
      return null;
    }
  } catch {
    return null;
  }

  return { url: url.replace(/\/$/, ""), anonKey, serviceRoleKey };
}

export function isAdminConfigured() {
  return Boolean(getSupabaseConfig() && process.env.ADMIN_EMAIL);
}

async function supabaseRest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase environment is not configured");

  const headers: Record<string, string> = {
    apikey: config.serviceRoleKey,
    "Content-Type": "application/json",
  };
  if (!config.serviceRoleKey.startsWith("sb_")) {
    headers.Authorization = `Bearer ${config.serviceRoleKey}`;
  }

  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      ...headers,
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    throw new Error(`Supabase request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

function splitLines(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function settingToProject(s: PortfolioProjectSetting): Project {
  const titleId = s.title_id || s.title_en || s.slug;
  const titleEn = s.title_en || s.title_id || s.slug;

  return {
    slug: s.slug,
    title: {
      id: titleId,
      en: titleEn,
    },
    summary: {
      id: s.summary_id ?? "",
      en: s.summary_en ?? "",
    },
    category: s.category ?? "other",
    role: {
      id: s.role_id ?? "",
      en: s.role_en ?? "",
    },
    techStack: Array.isArray(s.tech_stack) ? s.tech_stack : [],
    demoUrl: s.demo_url ?? undefined,
    githubUrl: s.github_repo ? `https://github.com/${s.github_repo}` : undefined,
    year: s.year ?? "",
    featured: false,
    caseStudy: {
      background: {
        id: s.background_id ?? "",
        en: s.background_en ?? "",
      },
      solution: {
        id: splitLines(s.solution_id),
        en: splitLines(s.solution_en),
      },
      result: {
        id: s.result_id ?? "",
        en: s.result_en ?? "",
      },
    },
  };
}

export async function getProjectSettings(): Promise<
  PortfolioProjectSetting[] | null
> {
  if (!getSupabaseConfig()) return null;

  return supabaseRest<PortfolioProjectSetting[]>(
    `${TABLE}?select=*&order=display_order.asc`
  );
}

export async function getAdminProjects(
  _staticProjects?: Project[]
): Promise<AdminProjectItem[] | null> {
  void _staticProjects;
  const settings = await getProjectSettings();
  if (!settings) return null;

  return settings
    .map((setting) => ({
      project: settingToProject(setting),
      setting,
      isStatic: false,
    }))
    .sort((a, b) => a.setting.display_order - b.setting.display_order);
}

export async function getPublishedProjects(
  projects: Project[]
): Promise<PublishedProject[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("portfolio-project-settings");

  let settings: PortfolioProjectSetting[] | null;
  try {
    settings = await getProjectSettings();
  } catch {
    return projects;
  }
  if (!settings) return projects;

  return settings
    .filter((setting) => setting.approved)
    .sort((a, b) => a.display_order - b.display_order)
    .map((setting) => ({
      ...settingToProject(setting),
      repo: setting.github_repo,
    }));
}

function buildGitHubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "porto-defry-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function getRepoMeta(repo: string): Promise<RepoMeta | null> {
  "use cache";
  cacheLife("days");
  cacheTag("github-repo-meta");

  if (!GITHUB_REPO_PATTERN.test(repo)) {
    return null;
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: buildGitHubHeaders(),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as {
      full_name?: unknown;
      stargazers_count?: unknown;
      forks_count?: unknown;
      language?: unknown;
      updated_at?: unknown;
    };

    if (
      data.full_name !== repo ||
      typeof data.stargazers_count !== "number" ||
      typeof data.forks_count !== "number"
    ) {
      return null;
    }

    return {
      stars: data.stargazers_count,
      forks: data.forks_count,
      language:
        typeof data.language === "string" ? data.language.slice(0, 80) : null,
      updatedAt: typeof data.updated_at === "string" ? data.updated_at : null,
    };
  } catch {
    return null;
  }
}

export async function fetchRepoForImport(
  repo: string
): Promise<RepoImportData | null> {
  if (!GITHUB_REPO_PATTERN.test(repo)) {
    return null;
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: buildGitHubHeaders(),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as {
      full_name?: unknown;
      name?: unknown;
      description?: unknown;
      language?: unknown;
      topics?: unknown;
      homepage?: unknown;
      created_at?: unknown;
    };

    if (data.full_name !== repo || typeof data.name !== "string") {
      return null;
    }

    const topics = Array.isArray(data.topics)
      ? data.topics.filter((item): item is string => typeof item === "string")
      : [];

    return {
      name: data.name,
      description:
        typeof data.description === "string" ? data.description : null,
      language: typeof data.language === "string" ? data.language : null,
      topics,
      homepage: typeof data.homepage === "string" ? data.homepage.trim() : null,
      createdAt: typeof data.created_at === "string" ? data.created_at : null,
    };
  } catch {
    return null;
  }
}

export async function insertProjectSetting(
  row: PortfolioProjectSettingInsert
): Promise<PortfolioProjectSetting | null> {
  const rows = await supabaseRest<PortfolioProjectSetting[]>(TABLE, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(row),
  });

  return rows[0] ?? null;
}

export async function updateProjectSetting(
  slug: string,
  values: PortfolioProjectSettingPatch
) {
  const rows = await supabaseRest<PortfolioProjectSetting[]>(
    `${TABLE}?slug=eq.${encodeURIComponent(slug)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(values),
    }
  );

  return rows[0] ?? null;
}

export async function deleteProjectSetting(slug: string): Promise<boolean> {
  const rows = await supabaseRest<PortfolioProjectSetting[]>(
    `${TABLE}?slug=eq.${encodeURIComponent(slug)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  return rows.length > 0;
}

export async function getAdminSession() {
  const config = getSupabaseConfig();
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!config || !expectedEmail) return false;

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;

  try {
    const response = await fetch(`${config.url}/auth/v1/user`, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!response.ok) return false;

    const user = (await response.json()) as { email?: string };
    return user.email?.trim().toLowerCase() === expectedEmail;
  } catch {
    return false;
  }
}

export function getAdminCookieName() {
  return SESSION_COOKIE;
}

export async function signInAdmin(email: string, password: string) {
  const config = getSupabaseConfig();
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!config || !expectedEmail || email.trim().toLowerCase() !== expectedEmail) {
    return null;
  }

  const response = await fetch(
    `${config.url}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: expectedEmail, password }),
      cache: "no-store",
    }
  );
  if (!response.ok) return null;

  const session = (await response.json()) as {
    access_token?: string;
    user?: { email?: string };
  };

  if (
    !session.access_token ||
    session.user?.email?.trim().toLowerCase() !== expectedEmail
  ) {
    return null;
  }

  return session.access_token;
}

export async function validateProjectSlug(slug: string) {
  const config = getSupabaseConfig();
  if (!config) return false;
  const rows = await supabaseRest<{ slug: string }[]>(
    `${TABLE}?select=slug&slug=eq.${encodeURIComponent(slug)}&limit=1`
  );
  return rows.length === 1;
}
