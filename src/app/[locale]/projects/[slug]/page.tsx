import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FolderGit2 } from "lucide-react";
import { isValidLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllProjects } from "@/data/projects";
import { getPublishedProjects } from "@/lib/portfolio-admin";
import { FadeIn } from "@/components/FadeIn";

export function generateStaticParams() {
  const projects = getAllProjects();
  return locales.flatMap((locale) =>
    projects.map((project) => ({
      locale,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};

  const projects = await getPublishedProjects(getAllProjects());
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};

  return {
    title: project.title[locale],
    description: project.summary[locale],
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: {
        id: `/id/projects/${slug}`,
        en: `/en/projects/${slug}`,
      },
    },
    openGraph: {
      title: project.title[locale],
      description: project.summary[locale],
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const projects = await getPublishedProjects(getAllProjects());
  const project = projects.find((item) => item.slug === slug);
  if (!project) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <FadeIn>
        <Link
          href={`/${locale}#projects`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.projects.backToProjects}
        </Link>

        <header className="mt-8 border-b border-zinc-200/80 pb-8 dark:border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium uppercase tracking-wide text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {project.category}
            </span>
            {project.role[locale] && (
              <span>
                {dict.projects.roleLabel}:{" "}
                <strong className="font-medium text-zinc-800 dark:text-zinc-200">
                  {project.role[locale]}
                </strong>
              </span>
            )}
            {project.role[locale] && project.year && <span>&bull;</span>}
            {project.year && (
              <span>
                {dict.projects.yearLabel}:{" "}
                <strong className="font-medium text-zinc-800 dark:text-zinc-200">
                  {project.year}
                </strong>
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            {project.title[locale]}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            {project.summary[locale]}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300"
              >
                <ExternalLink className="h-4 w-4" />
                {dict.projects.liveDemo}
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                <FolderGit2 className="h-4 w-4" />
                {dict.projects.sourceCode}
              </a>
            )}
          </div>
        </header>
      </FadeIn>

      <div className="mt-10 space-y-10">
        {project.caseStudy.background[locale] && (
          <FadeIn delay={0.05}>
            <section>
              <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {dict.projects.backgroundTitle}
              </h2>
              <p className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.caseStudy.background[locale]}
              </p>
            </section>
          </FadeIn>
        )}

        {project.caseStudy.solution[locale].length > 0 && (
          <FadeIn delay={0.1}>
            <section>
              <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {dict.projects.solutionTitle}
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-zinc-600 dark:text-zinc-400">
                {project.caseStudy.solution[locale].map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </FadeIn>
        )}

        {project.techStack.length > 0 && (
          <FadeIn delay={0.15}>
            <section>
              <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {dict.projects.techTitle}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </section>
          </FadeIn>
        )}

        {project.caseStudy.result[locale] && (
          <FadeIn delay={0.2}>
            <section>
              <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {dict.projects.resultTitle}
              </h2>
              <p className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.caseStudy.result[locale]}
              </p>
            </section>
          </FadeIn>
        )}
      </div>
    </article>
  );
}
