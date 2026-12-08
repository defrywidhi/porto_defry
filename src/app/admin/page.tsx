import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPortfolio } from "@/components/AdminPortfolio";
import { getAllProjects } from "@/data/projects";
import {
  getAdminProjects,
  getAdminSession,
  getRepoMeta,
  isAdminConfigured,
  type AdminProjectItem,
  type RepoMeta,
} from "@/lib/portfolio-admin";

export const metadata: Metadata = {
  title: "Admin Portofolio",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  const configured = isAdminConfigured();
  if (!configured) {
    return (
      <p className="max-w-xl rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        Admin belum dikonfigurasi. Ikuti langkah di{" "}
        <code>ADMIN_SETUP.md</code> dan isi environment variables Supabase
        sebelum login.
      </p>
    );
  }

  const authenticated = await getAdminSession();
  let initialItems: AdminProjectItem[] | null = null;
  const repoMetaBySlug: Record<string, RepoMeta | null> = {};

  if (authenticated) {
    try {
      initialItems = await getAdminProjects(getAllProjects());
    } catch {
      initialItems = [];
    }

    if (initialItems) {
      await Promise.all(
        initialItems.map(async ({ setting }) => {
          if (setting.github_repo) {
            repoMetaBySlug[setting.slug] = await getRepoMeta(
              setting.github_repo
            );
          }
        })
      );
    }
  }

  const listKey = authenticated
    ? `auth:${(initialItems ?? []).map((item) => item.setting.slug).join(",")}`
    : "guest";

  return (
    <AdminPortfolio
      key={listKey}
      initialItems={initialItems}
      repoMetaBySlug={repoMetaBySlug}
    />
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">
        Kurasi Portofolio
      </h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Memuat…</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}
