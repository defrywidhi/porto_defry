"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, FolderGit2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Project, ProjectCategory } from "@/data/projects";
import { FadeIn } from "@/components/FadeIn";

type RepoMeta = {
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string | null;
};

type ProjectsSectionProps = {
  locale: Locale;
  dict: Dictionary;
  projects: Project[];
  repoMetaBySlug?: Record<string, RepoMeta | null>;
};

type FilterValue = "all" | ProjectCategory;

export function ProjectsSection({
  locale,
  dict,
  projects,
  repoMetaBySlug,
}: ProjectsSectionProps) {
  const [filter, setFilter] = useState<FilterValue>("all");

  const filters: { value: FilterValue; label: string }[] = [
    { value: "all", label: dict.projects.filterAll },
    { value: "web", label: dict.projects.filterWeb },
    { value: "mobile", label: dict.projects.filterMobile },
    { value: "other", label: dict.projects.filterOther },
  ];

  const filteredProjects =
    filter === "all"
      ? projects
      : projects.filter((project) => project.category === filter);

  return (
    <section
      id="projects"
      className="scroll-mt-20 border-t border-zinc-200/80 py-16 sm:py-20 dark:border-zinc-800/80"
    >
      <FadeIn>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {dict.projects.title}
            </h2>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              {dict.projects.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Project category filter"
            className="flex flex-wrap gap-1.5"
          >
            {filters.map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "border border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </FadeIn>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project, index) => {
          const repoMeta = repoMetaBySlug?.[project.slug];
          return (
          <FadeIn key={project.slug} delay={index * 0.06} className="flex">
            <article className="group flex w-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/90 dark:bg-zinc-900/50 dark:hover:border-zinc-700">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium uppercase tracking-wide text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {project.category}
                  </span>
                  <span>
                    {repoMeta
                      ? `${repoMeta.language ? `${repoMeta.language} · ` : ""}★ ${repoMeta.stars}`
                      : project.year}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold tracking-tight text-zinc-900 group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                  <Link href={`/${locale}/projects/${project.slug}`}>
                    {project.title[locale]}
                  </Link>
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {project.summary[locale]}
                </p>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-4 text-xs font-medium dark:border-zinc-800">
                <Link
                  href={`/${locale}/projects/${project.slug}`}
                  className="inline-flex items-center gap-1 text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                >
                  {dict.projects.viewDetail}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {dict.projects.liveDemo}
                  </a>
                )}

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" />
                    {dict.projects.sourceCode}
                  </a>
                )}
              </div>
            </article>
          </FadeIn>
          );
        })}
      </div>
    </section>
  );
}
