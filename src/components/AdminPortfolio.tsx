"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Project, ProjectCategory } from "@/data/projects";
import {
  deleteProjectAction,
  importFromGitHubAction,
  loginAction,
  logoutAction,
  syncFromReadmeAction,
  updateProjectAction,
} from "@/app/admin/actions";

type ProjectSetting = {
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

type AdminProjectItem = {
  project: Project;
  setting: ProjectSetting;
  isStatic: boolean;
};

type RepoMeta = {
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string | null;
};

type EditableProject = {
  slug: string;
  isStatic: boolean;
  fallbackTitleId: string;
  fallbackTitleEn: string;
  fallbackSummaryId: string;
  fallbackSummaryEn: string;
  approved: boolean;
  display_order: number;
  github_repo: string | null;
  title_id: string;
  title_en: string;
  summary_id: string;
  summary_en: string;
  category: ProjectCategory;
  year: string;
  tech_stack_text: string;
  demo_url: string;
  role_id: string;
  role_en: string;
  background_id: string;
  background_en: string;
  solution_id: string;
  solution_en: string;
  result_id: string;
  result_en: string;
};

function toEditable(item: AdminProjectItem): EditableProject {
  const { project, setting, isStatic } = item;
  return {
    slug: setting.slug,
    isStatic,
    fallbackTitleId: project.title.id,
    fallbackTitleEn: project.title.en,
    fallbackSummaryId: project.summary.id,
    fallbackSummaryEn: project.summary.en,
    approved: setting.approved,
    display_order: setting.display_order,
    github_repo: setting.github_repo,
    title_id: setting.title_id ?? project.title.id,
    title_en: setting.title_en ?? project.title.en,
    summary_id: setting.summary_id ?? project.summary.id,
    summary_en: setting.summary_en ?? project.summary.en,
    category: setting.category ?? project.category ?? "other",
    year: setting.year ?? "",
    tech_stack_text: (setting.tech_stack ?? []).join(", "),
    demo_url: setting.demo_url ?? "",
    role_id: setting.role_id ?? "",
    role_en: setting.role_en ?? "",
    background_id: setting.background_id ?? "",
    background_en: setting.background_en ?? "",
    solution_id: setting.solution_id ?? "",
    solution_en: setting.solution_en ?? "",
    result_id: setting.result_id ?? "",
    result_en: setting.result_en ?? "",
  };
}

export function AdminPortfolio({
  initialItems,
  repoMetaBySlug,
}: {
  initialItems: AdminProjectItem[] | null;
  repoMetaBySlug: Record<string, RepoMeta | null>;
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<EditableProject[]>(() =>
    initialItems ? initialItems.map(toEditable) : []
  );
  const [message, setMessage] = useState("");
  const [importUrl, setImportUrl] = useState("");
  const [importFeedback, setImportFeedback] = useState<{
    text: string;
    tone: "error" | "success";
  } | null>(null);
  const [cardFeedback, setCardFeedback] = useState<{
    slug: string;
    text: string;
    tone: "error" | "success";
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const authenticated = initialItems !== null;

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setMessage("");

    startTransition(async () => {
      const result = await loginAction(formData);
      if ("error" in result) {
        setMessage(result.error);
      }
    });
  }

  function handleImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setImportFeedback(null);

    startTransition(async () => {
      const result = await importFromGitHubAction(importUrl);
      if ("error" in result) {
        setImportFeedback({ text: result.error, tone: "error" });
        return;
      }

      setImportUrl("");
      setImportFeedback({
        text: result.fromReadme
          ? `Proyek "${result.slug}" berhasil diimpor sebagai Draft (diisi dari README).`
          : `Proyek "${result.slug}" berhasil diimpor sebagai Draft (dari metadata GitHub; tambahkan blok portfolio di README untuk auto-fill).`,
        tone: "success",
      });
      router.refresh();
    });
  }

  function applySavedProject(slug: string, saved: ProjectSetting) {
    setProjects((current) =>
      current.map((item) =>
        item.slug === slug
          ? {
              ...item,
              approved: saved.approved,
              display_order: saved.display_order,
              github_repo: saved.github_repo,
              title_id: saved.title_id ?? item.fallbackTitleId,
              title_en: saved.title_en ?? item.fallbackTitleEn,
              summary_id: saved.summary_id ?? item.fallbackSummaryId,
              summary_en: saved.summary_en ?? item.fallbackSummaryEn,
              category: saved.category ?? item.category,
              year: saved.year ?? "",
              tech_stack_text: (saved.tech_stack ?? []).join(", "),
              demo_url: saved.demo_url ?? "",
              role_id: saved.role_id ?? "",
              role_en: saved.role_en ?? "",
              background_id: saved.background_id ?? "",
              background_en: saved.background_en ?? "",
              solution_id: saved.solution_id ?? "",
              solution_en: saved.solution_en ?? "",
              result_id: saved.result_id ?? "",
              result_en: saved.result_en ?? "",
            }
          : item
      )
    );
  }

  function handleSave(project: EditableProject) {
    setCardFeedback(null);
    startTransition(async () => {
      const result = await updateProjectAction(project.slug, {
        approved: project.approved,
        display_order: project.display_order,
        github_repo: project.github_repo,
        title_id: project.title_id,
        title_en: project.title_en,
        summary_id: project.summary_id,
        summary_en: project.summary_en,
        category: project.category,
        year: project.year,
        tech_stack: project.tech_stack_text
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        demo_url: project.demo_url,
        role_id: project.role_id,
        role_en: project.role_en,
        background_id: project.background_id,
        background_en: project.background_en,
        solution_id: project.solution_id,
        solution_en: project.solution_en,
        result_id: project.result_id,
        result_en: project.result_en,
      });

      if ("error" in result) {
        setCardFeedback({
          slug: project.slug,
          text: result.error,
          tone: "error",
        });
        return;
      }

      applySavedProject(project.slug, result.project);
      setCardFeedback({
        slug: project.slug,
        text: `Perubahan untuk ${project.title_id || project.slug} tersimpan.`,
        tone: "success",
      });
    });
  }

  function handleSyncReadme(project: EditableProject) {
    setCardFeedback(null);
    startTransition(async () => {
      const result = await syncFromReadmeAction(project.slug);
      if ("error" in result) {
        setCardFeedback({
          slug: project.slug,
          text: result.error,
          tone: "error",
        });
        return;
      }

      applySavedProject(project.slug, result.project);
      setCardFeedback({
        slug: project.slug,
        text: `Data untuk ${project.title_id || project.slug} berhasil diisi ulang dari README.`,
        tone: "success",
      });
    });
  }

  function handleDelete(project: EditableProject) {
    if (!window.confirm(`Hapus proyek "${project.title_id || project.slug}"?`)) {
      return;
    }

    setCardFeedback(null);
    startTransition(async () => {
      const result = await deleteProjectAction(project.slug);
      if ("error" in result) {
        setCardFeedback({
          slug: project.slug,
          text: result.error,
          tone: "error",
        });
        return;
      }
      router.refresh();
    });
  }

  function handleLogout() {
    setMessage("");
    startTransition(async () => {
      await logoutAction();
    });
  }

  function updateProject(slug: string, patch: Partial<EditableProject>) {
    setProjects((current) =>
      current.map((project) =>
        project.slug === slug ? { ...project, ...patch } : project
      )
    );
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-xl font-semibold">Login admin</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Gunakan akun Supabase Auth yang email-nya terdaftar sebagai
          ADMIN_EMAIL.
        </p>
        <form className="mt-6 space-y-4" onSubmit={handleLogin}>
          <label className="block text-sm font-medium">
            Email
            <input
              required
              name="email"
              type="email"
              autoComplete="username"
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              required
              name="password"
              type="password"
              autoComplete="current-password"
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
            />
          </label>
          {message && (
            <p role="alert" className="text-sm text-red-600">
              {message}
            </p>
          )}
          <button
            disabled={isPending}
            className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950"
          >
            {isPending ? "Memproses…" : "Masuk"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Kelola proyek portofolio atau impor repository baru dari GitHub.
        </p>
        <button
          type="button"
          disabled={isPending}
          onClick={handleLogout}
          className="rounded-full border border-zinc-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-700"
        >
          Keluar
        </button>
      </div>

      {message && (
        <p role="status" className="mb-4 text-sm text-blue-700 dark:text-blue-300">
          {message}
        </p>
      )}

      <form
        onSubmit={handleImport}
        className="mb-8 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-base font-semibold">Tambah proyek dari GitHub</h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Tempel link repository publik milik <code>defrywidhi</code>. Proyek
          baru akan tersimpan sebagai Draft terlebih dahulu.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            required
            placeholder="https://github.com/defrywidhi/nama-repo"
            value={importUrl}
            onChange={(event) => {
              setImportUrl(event.target.value);
              if (importFeedback) setImportFeedback(null);
            }}
            className="flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950"
          >
            {isPending ? "Mengimpor…" : "Impor"}
          </button>
        </div>
        {importFeedback && (
          <p
            role={importFeedback.tone === "error" ? "alert" : "status"}
            className={
              importFeedback.tone === "error"
                ? "mt-3 text-sm text-red-600 dark:text-red-400"
                : "mt-3 text-sm text-green-700 dark:text-green-400"
            }
          >
            {importFeedback.text}
          </p>
        )}
      </form>

      <div className="space-y-6">
        {projects.map((project) => {
          const meta = repoMetaBySlug[project.slug];
          return (
            <article
              key={project.slug}
              className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">
                      {project.title_id || project.slug}
                    </h2>
                    {!project.approved && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">
                    {project.github_repo ?? "Tidak terhubung ke repository"}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={project.approved}
                    onChange={(event) =>
                      updateProject(project.slug, {
                        approved: event.target.checked,
                      })
                    }
                  />
                  Tampilkan di situs
                </label>
              </div>

              {meta && (
                <p className="mt-3 text-xs text-zinc-500">
                  {meta.language ?? "Bahasa tidak tersedia"} · ★ {meta.stars} ·{" "}
                  {meta.forks} forks
                </p>
              )}

              <div className="mt-4">
                <label className="block text-sm">
                  Repository GitHub (opsional)
                  <input
                    type="text"
                    placeholder="defrywidhi/nama-repo"
                    value={project.github_repo ?? ""}
                    onChange={(event) => {
                      if (cardFeedback?.slug === project.slug) {
                        setCardFeedback(null);
                      }
                      updateProject(project.slug, {
                        github_repo: event.target.value || null,
                      });
                    }}
                    className="mt-1 block w-full max-w-md rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                  />
                </label>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {(["id", "en"] as const).map((locale) => (
                  <div key={locale} className="space-y-3">
                    <h3 className="text-sm font-semibold uppercase">
                      {locale}
                    </h3>
                    <label className="block text-sm">
                      Judul
                      <input
                        maxLength={160}
                        value={project[`title_${locale}`]}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            [`title_${locale}`]: event.target.value,
                          } as Partial<EditableProject>)
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                    <label className="block text-sm">
                      Deskripsi
                      <textarea
                        maxLength={1000}
                        rows={3}
                        value={project[`summary_${locale}`]}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            [`summary_${locale}`]: event.target.value,
                          } as Partial<EditableProject>)
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block text-sm">
                      Kategori
                      <select
                        value={project.category}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            category: event.target.value as ProjectCategory,
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        <option value="web">web</option>
                        <option value="mobile">mobile</option>
                        <option value="other">other</option>
                      </select>
                    </label>
                    <label className="block text-sm">
                      Tahun
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="2026"
                        value={project.year}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            year: event.target.value,
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                    <label className="block text-sm sm:col-span-2">
                      Demo URL (opsional)
                      <input
                        type="url"
                        maxLength={300}
                        placeholder="https://..."
                        value={project.demo_url}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            demo_url: event.target.value,
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <label className="block text-sm md:col-span-1">
                      Tech stack (pisahkan koma)
                      <input
                        type="text"
                        placeholder="Next.js, TypeScript, Tailwind"
                        value={project.tech_stack_text}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            tech_stack_text: event.target.value,
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                    <label className="block text-sm">
                      Role (ID)
                      <input
                        maxLength={160}
                        placeholder="Fullstack Developer"
                        value={project.role_id}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            role_id: event.target.value,
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                    <label className="block text-sm">
                      Role (EN)
                      <input
                        maxLength={160}
                        placeholder="Fullstack Developer"
                        value={project.role_en}
                        onChange={(event) =>
                          updateProject(project.slug, {
                            role_en: event.target.value,
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                      />
                    </label>
                  </div>

                  <details className="mt-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                    <summary className="cursor-pointer text-sm font-medium">
                      Detail studi kasus
                    </summary>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      {(["id", "en"] as const).map((locale) => (
                        <div key={locale} className="space-y-3">
                          <h4 className="text-xs font-semibold uppercase text-zinc-500">
                            {locale}
                          </h4>
                          <label className="block text-sm">
                            Latar belakang
                            <textarea
                              maxLength={2000}
                              rows={3}
                              value={project[`background_${locale}`]}
                              onChange={(event) =>
                                updateProject(project.slug, {
                                  [`background_${locale}`]: event.target.value,
                                } as Partial<EditableProject>)
                              }
                              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                            />
                          </label>
                          <label className="block text-sm">
                            Solusi (satu poin per baris)
                            <textarea
                              maxLength={2000}
                              rows={3}
                              value={project[`solution_${locale}`]}
                              onChange={(event) =>
                                updateProject(project.slug, {
                                  [`solution_${locale}`]: event.target.value,
                                } as Partial<EditableProject>)
                              }
                              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                            />
                          </label>
                          <label className="block text-sm">
                            Hasil
                            <textarea
                              maxLength={2000}
                              rows={3}
                              value={project[`result_${locale}`]}
                              onChange={(event) =>
                                updateProject(project.slug, {
                                  [`result_${locale}`]: event.target.value,
                                } as Partial<EditableProject>)
                              }
                              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  </details>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <label className="block text-sm">
                  Urutan tampil
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={project.display_order}
                    onChange={(event) =>
                      updateProject(project.slug, {
                        display_order: Number(event.target.value),
                      })
                    }
                    className="mt-1 block w-28 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {project.github_repo && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSyncReadme(project)}
                      className="rounded-full border border-zinc-300 px-4 py-2.5 text-sm font-medium disabled:opacity-50 dark:border-zinc-700"
                    >
                      Isi ulang dari README
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(project)}
                    className="rounded-full border border-red-300 px-4 py-2.5 text-sm font-medium text-red-700 disabled:opacity-50 dark:border-red-900 dark:text-red-400"
                  >
                    Hapus
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleSave(project)}
                    className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    {isPending ? "Menyimpan…" : "Simpan perubahan"}
                  </button>
                </div>
              </div>
              {cardFeedback?.slug === project.slug && (
                <p
                  role={cardFeedback.tone === "error" ? "alert" : "status"}
                  className={
                    cardFeedback.tone === "error"
                      ? "mt-3 text-sm text-red-600 dark:text-red-400"
                      : "mt-3 text-sm text-green-700 dark:text-green-400"
                  }
                >
                  {cardFeedback.text}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
