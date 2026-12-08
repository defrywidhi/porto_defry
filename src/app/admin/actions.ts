"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { getAllProjects, type ProjectCategory } from "@/data/projects";
import {
  GITHUB_REPO_PATTERN,
  deleteProjectSetting,
  fetchRepoForImport,
  getAdminCookieName,
  getAdminSession,
  getProjectSettings,
  insertProjectSetting,
  signInAdmin,
  updateProjectSetting,
  validateProjectSlug,
  type PortfolioProjectSetting,
  type PortfolioProjectSettingPatch,
} from "@/lib/portfolio-admin";
import {
  fetchRepoReadme,
  parsePortfolioBlock,
  type PortfolioReadmeBlock,
} from "@/lib/portfolio-readme";

const textFields = ["title_id", "title_en", "summary_id", "summary_en"] as const;
const roleFields = ["role_id", "role_en"] as const;
const caseStudyFields = [
  "background_id",
  "background_en",
  "solution_id",
  "solution_en",
  "result_id",
  "result_en",
] as const;
const validCategories = new Set<ProjectCategory>(["web", "mobile", "other"]);

export type ContentFieldsInput = {
  title_id?: string | null;
  title_en?: string | null;
  summary_id?: string | null;
  summary_en?: string | null;
  category?: ProjectCategory | string | null;
  year?: string | null;
  tech_stack?: string[];
  demo_url?: string | null;
  role_id?: string | null;
  role_en?: string | null;
  background_id?: string | null;
  background_en?: string | null;
  solution_id?: string | null;
  solution_en?: string | null;
  result_id?: string | null;
  result_en?: string | null;
};

export type UpdateProjectInput = ContentFieldsInput & {
  approved: boolean;
  display_order: number;
  github_repo: string | null;
};

function sanitizeContent(
  input: ContentFieldsInput
): { values: PortfolioProjectSettingPatch } | { error: string } {
  const values: PortfolioProjectSettingPatch = {};

  for (const field of textFields) {
    if (!(field in input)) continue;
    const value = input[field];
    if (value !== null && value !== undefined && typeof value !== "string") {
      return { error: "Konten harus berupa teks." };
    }
    if (
      typeof value === "string" &&
      value.length > (field.startsWith("summary") ? 1000 : 160)
    ) {
      return { error: "Konten melebihi batas panjang." };
    }
    values[field] =
      typeof value === "string" && value.trim() ? value.trim() : null;
  }

  if ("category" in input) {
    const rawCat = input.category;
    if (rawCat !== null && rawCat !== undefined) {
      if (
        typeof rawCat !== "string" ||
        !validCategories.has(rawCat as ProjectCategory)
      ) {
        return { error: "Kategori tidak valid." };
      }
      values.category = rawCat as ProjectCategory;
    } else {
      values.category = null;
    }
  }

  if ("year" in input) {
    if (input.year !== null && input.year !== undefined) {
      if (typeof input.year !== "string") {
        return { error: "Tahun tidak valid." };
      }
      const trimmedYear = input.year.trim();
      if (trimmedYear && !/^\d{4}$/.test(trimmedYear)) {
        return { error: "Tahun harus 4 digit angka." };
      }
      values.year = trimmedYear || null;
    } else {
      values.year = null;
    }
  }

  if ("tech_stack" in input && input.tech_stack !== undefined) {
    if (!Array.isArray(input.tech_stack)) {
      return { error: "Tech stack tidak valid." };
    }
    const cleaned: string[] = [];
    for (const item of input.tech_stack) {
      if (typeof item !== "string") {
        return { error: "Tech stack harus berupa teks." };
      }
      const trimmed = item.trim();
      if (!trimmed) continue;
      if (trimmed.length > 40) {
        return { error: "Nama tech stack maksimal 40 karakter." };
      }
      cleaned.push(trimmed);
    }
    if (cleaned.length > 12) {
      return { error: "Tech stack maksimal 12 item." };
    }
    values.tech_stack = cleaned;
  }

  if ("demo_url" in input) {
    if (input.demo_url !== null && input.demo_url !== undefined) {
      if (typeof input.demo_url !== "string") {
        return { error: "Demo URL tidak valid." };
      }
      const trimmedUrl = input.demo_url.trim();
      if (trimmedUrl) {
        if (trimmedUrl.length > 300 || !trimmedUrl.startsWith("https://")) {
          return {
            error: "Demo URL harus diawali https:// (maks 300 karakter).",
          };
        }
        try {
          new URL(trimmedUrl);
        } catch {
          return { error: "Demo URL tidak valid." };
        }
        values.demo_url = trimmedUrl;
      } else {
        values.demo_url = null;
      }
    } else {
      values.demo_url = null;
    }
  }

  for (const field of roleFields) {
    if (!(field in input)) continue;
    const value = input[field];
    if (value !== null && value !== undefined && typeof value !== "string") {
      return { error: "Role harus berupa teks." };
    }
    if (typeof value === "string" && value.length > 160) {
      return { error: "Role maksimal 160 karakter." };
    }
    values[field] =
      typeof value === "string" && value.trim() ? value.trim() : null;
  }

  for (const field of caseStudyFields) {
    if (!(field in input)) continue;
    const value = input[field];
    if (value !== null && value !== undefined && typeof value !== "string") {
      return { error: "Detail studi kasus harus berupa teks." };
    }
    if (typeof value === "string" && value.length > 2000) {
      return { error: "Detail studi kasus maksimal 2000 karakter." };
    }
    values[field] =
      typeof value === "string" && value.trim() ? value.trim() : null;
  }

  return { values };
}

function readmeToSanitizedPatch(
  block: PortfolioReadmeBlock
): PortfolioProjectSettingPatch {
  const candidates: Array<Partial<ContentFieldsInput>> = [];

  if (block.title_id) candidates.push({ title_id: block.title_id });
  if (block.title_en) candidates.push({ title_en: block.title_en });
  if (block.summary_id) candidates.push({ summary_id: block.summary_id });
  if (block.summary_en) candidates.push({ summary_en: block.summary_en });
  if (block.category) candidates.push({ category: block.category.toLowerCase() });
  if (block.year) candidates.push({ year: block.year });
  if (block.tech_stack) {
    const items = block.tech_stack
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length > 0) candidates.push({ tech_stack: items });
  }
  if (block.demo_url) candidates.push({ demo_url: block.demo_url });
  if (block.role_id) candidates.push({ role_id: block.role_id });
  if (block.role_en) candidates.push({ role_en: block.role_en });
  if (block.background_id) candidates.push({ background_id: block.background_id });
  if (block.background_en) candidates.push({ background_en: block.background_en });
  if (block.solution_id) {
    const joined = block.solution_id
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean)
      .join("\n");
    if (joined) candidates.push({ solution_id: joined });
  }
  if (block.solution_en) {
    const joined = block.solution_en
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean)
      .join("\n");
    if (joined) candidates.push({ solution_en: joined });
  }
  if (block.result_id) candidates.push({ result_id: block.result_id });
  if (block.result_en) candidates.push({ result_en: block.result_en });

  const merged: PortfolioProjectSettingPatch = {};
  for (const candidate of candidates) {
    const res = sanitizeContent(candidate);
    if ("values" in res) {
      Object.assign(merged, res.values);
    }
  }
  return merged;
}

export async function loginAction(
  formData: FormData
): Promise<{ ok: true } | { error: string }> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.length > 254 ||
    password.length > 1024
  ) {
    return { error: "Email atau password tidak valid." };
  }

  try {
    const accessToken = await signInAdmin(email, password);
    if (!accessToken) {
      return { error: "Login gagal." };
    }

    const cookieStore = await cookies();
    cookieStore.set(getAdminCookieName(), accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60,
    });

    return { ok: true };
  } catch {
    return { error: "Layanan autentikasi belum tersedia." };
  }
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(getAdminCookieName());
}

function parseGitHubRepoUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (
      parsed.protocol !== "https:" ||
      (parsed.hostname !== "github.com" && parsed.hostname !== "www.github.com")
    ) {
      return null;
    }

    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length < 2) return null;

    const owner = segments[0];
    const name = segments[1].replace(/\.git$/i, "");
    const repo = `${owner}/${name}`;
    return GITHUB_REPO_PATTERN.test(repo) ? repo : null;
  } catch {
    return null;
  }
}

function buildUniqueSlug(repoName: string, takenSlugs: Set<string>): string {
  const base =
    repoName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "project";

  if (!takenSlugs.has(base)) return base;

  let suffix = 2;
  while (true) {
    const suffixText = `-${suffix}`;
    const candidate = `${base.slice(0, 60 - suffixText.length)}${suffixText}`;
    if (!takenSlugs.has(candidate)) return candidate;
    suffix += 1;
  }
}

export async function importFromGitHubAction(
  url: string
): Promise<{ ok: true; slug: string; fromReadme: boolean } | { error: string }> {
  if (!(await getAdminSession())) {
    return { error: "Unauthorized." };
  }

  if (typeof url !== "string" || !url.trim()) {
    return {
      error:
        "Link harus repository milik defrywidhi, contoh https://github.com/defrywidhi/nama-repo.",
    };
  }

  const repo = parseGitHubRepoUrl(url);
  if (!repo) {
    return {
      error:
        "Link harus repository milik defrywidhi, contoh https://github.com/defrywidhi/nama-repo.",
    };
  }

  try {
    const existingSettings = (await getProjectSettings()) ?? [];
    if (
      existingSettings.some(
        (item) => item.github_repo?.toLowerCase() === repo.toLowerCase()
      )
    ) {
      return { error: "Repository ini sudah terdaftar." };
    }

    const repoData = await fetchRepoForImport(repo);
    if (!repoData) {
      return { error: "Repository tidak ditemukan atau privat." };
    }

    const readmeMarkdown = await fetchRepoReadme(repo);
    const readmeBlock = readmeMarkdown
      ? parsePortfolioBlock(readmeMarkdown)
      : null;
    const readmePatch = readmeBlock ? readmeToSanitizedPatch(readmeBlock) : {};
    const fromReadme = Object.keys(readmePatch).length > 0;

    const takenSlugs = new Set<string>([
      ...getAllProjects().map((item) => item.slug),
      ...existingSettings.map((item) => item.slug),
    ]);
    const slug = buildUniqueSlug(repoData.name, takenSlugs);

    const defaultTitle = repoData.name
      .replace(/[-_]+/g, " ")
      .trim()
      .slice(0, 160);
    const defaultSummary =
      (repoData.description ?? "").trim().slice(0, 1000) || null;
    const yearMatch = repoData.createdAt?.match(/^(\d{4})/);
    const defaultYear = yearMatch ? yearMatch[1] : null;

    const rawTech = [repoData.language, ...repoData.topics]
      .filter((item): item is string => Boolean(item && item.trim()))
      .map((item) => item.trim().slice(0, 40));
    const defaultTechStack = Array.from(new Set(rawTech)).slice(0, 8);

    let defaultDemoUrl: string | null = null;
    if (repoData.homepage && repoData.homepage.startsWith("https://")) {
      try {
        new URL(repoData.homepage);
        defaultDemoUrl = repoData.homepage.slice(0, 300);
      } catch {
        defaultDemoUrl = null;
      }
    }

    const maxOrder = existingSettings.reduce(
      (max, item) => Math.max(max, item.display_order),
      0
    );
    const displayOrder = Math.min(maxOrder + 1, 999);

    const inserted = await insertProjectSetting({
      slug,
      github_repo: repo,
      approved: false,
      display_order: displayOrder,
      title_id: readmePatch.title_id ?? defaultTitle,
      title_en: readmePatch.title_en ?? defaultTitle,
      summary_id: readmePatch.summary_id ?? defaultSummary,
      summary_en: readmePatch.summary_en ?? defaultSummary,
      category: readmePatch.category ?? "other",
      year: readmePatch.year ?? defaultYear,
      tech_stack: readmePatch.tech_stack ?? defaultTechStack,
      demo_url: readmePatch.demo_url ?? defaultDemoUrl,
      role_id: readmePatch.role_id ?? null,
      role_en: readmePatch.role_en ?? null,
      background_id: readmePatch.background_id ?? null,
      background_en: readmePatch.background_en ?? null,
      solution_id: readmePatch.solution_id ?? null,
      solution_en: readmePatch.solution_en ?? null,
      result_id: readmePatch.result_id ?? null,
      result_en: readmePatch.result_en ?? null,
    });

    if (!inserted) {
      return { error: "Gagal menyimpan proyek baru." };
    }

    updateTag("portfolio-project-settings");
    return { ok: true, slug: inserted.slug, fromReadme };
  } catch {
    return { error: "Gagal mengimpor repository dari GitHub." };
  }
}

export async function syncFromReadmeAction(
  slug: string
): Promise<{ project: PortfolioProjectSetting } | { error: string }> {
  if (!(await getAdminSession())) {
    return { error: "Unauthorized." };
  }

  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return { error: "Proyek tidak ditemukan." };
  }

  try {
    const settings = await getProjectSettings();
    const current = settings?.find((item) => item.slug === slug);
    if (!current) {
      return { error: "Proyek tidak ditemukan." };
    }
    if (!current.github_repo) {
      return { error: "Proyek belum terhubung ke repository." };
    }

    const readmeMarkdown = await fetchRepoReadme(current.github_repo);
    const readmeBlock = readmeMarkdown
      ? parsePortfolioBlock(readmeMarkdown)
      : null;
    if (!readmeBlock) {
      return { error: "Blok <!-- portfolio --> tidak ditemukan di README." };
    }

    const validPatch = readmeToSanitizedPatch(readmeBlock);
    if (Object.keys(validPatch).length === 0) {
      return { error: "Tidak ada field valid di blok <!-- portfolio -->." };
    }

    const updated = await updateProjectSetting(slug, validPatch);
    if (!updated) {
      return { error: "Proyek tidak ditemukan." };
    }

    updateTag("portfolio-project-settings");
    revalidatePath("/sitemap.xml");
    return { project: updated };
  } catch {
    return { error: "Gagal membaca README dari GitHub." };
  }
}

export async function updateProjectAction(
  slug: string,
  input: UpdateProjectInput
): Promise<{ project: PortfolioProjectSetting } | { error: string }> {
  if (!(await getAdminSession())) {
    return { error: "Unauthorized." };
  }

  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return { error: "Proyek tidak ditemukan." };
  }

  try {
    if (!(await validateProjectSlug(slug))) {
      return { error: "Proyek tidak ditemukan." };
    }

    if (!input || typeof input !== "object") {
      return { error: "Data tidak valid." };
    }

    if (
      typeof input.approved !== "boolean" ||
      typeof input.display_order !== "number" ||
      !Number.isInteger(input.display_order) ||
      input.display_order < 0 ||
      input.display_order > 999
    ) {
      return { error: "Status atau urutan tidak valid." };
    }

    let normalizedRepo: string | null = null;
    if (input.github_repo !== null && input.github_repo !== undefined) {
      if (typeof input.github_repo !== "string") {
        return { error: "Format repository tidak valid." };
      }
      const trimmed = input.github_repo.trim();
      if (trimmed) {
        if (!GITHUB_REPO_PATTERN.test(trimmed)) {
          return {
            error: "Repository harus berformat defrywidhi/nama-repo.",
          };
        }
        normalizedRepo = trimmed;
      }
    }

    const sanitized = sanitizeContent(input);
    if ("error" in sanitized) {
      return sanitized;
    }

    const values: PortfolioProjectSettingPatch = {
      approved: input.approved,
      display_order: input.display_order,
      github_repo: normalizedRepo,
      ...sanitized.values,
    };

    const updated = await updateProjectSetting(slug, values);
    if (!updated) {
      return { error: "Proyek tidak ditemukan." };
    }

    updateTag("portfolio-project-settings");
    revalidatePath("/sitemap.xml");

    return { project: updated };
  } catch {
    return { error: "Gagal menyimpan perubahan." };
  }
}

export async function deleteProjectAction(
  slug: string
): Promise<{ ok: true } | { error: string }> {
  if (!(await getAdminSession())) {
    return { error: "Unauthorized." };
  }

  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return { error: "Proyek tidak ditemukan." };
  }

  try {
    const deleted = await deleteProjectSetting(slug);
    if (!deleted) {
      return { error: "Proyek tidak ditemukan." };
    }

    updateTag("portfolio-project-settings");
    revalidatePath("/sitemap.xml");
    return { ok: true };
  } catch {
    return { error: "Gagal menghapus proyek." };
  }
}
