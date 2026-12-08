import { notFound } from "next/navigation";
import { ArrowDown, Download, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/SocialIcons";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { profile } from "@/data/profile";
import { getAllProjects } from "@/data/projects";
import { getPublishedProjects, getRepoMeta } from "@/lib/portfolio-admin";
import { getGitHubSummary } from "@/lib/github";
import { FadeIn } from "@/components/FadeIn";
import { ProjectsSection } from "@/components/ProjectsSection";
import { GitHubSection } from "@/components/GitHubSection";

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const projects = await getPublishedProjects(getAllProjects());
  const repoMetaEntries = await Promise.all(
    projects.map(async (project) => [
      project.slug,
      project.repo ? await getRepoMeta(project.repo) : null,
    ] as const)
  );
  const repoMetaBySlug = Object.fromEntries(repoMetaEntries);
  const githubSummary = await getGitHubSummary();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      {/* Hero Section */}
      <section className="py-20 sm:py-28">
        <FadeIn>
          <p className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50/70 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
            {dict.hero.greeting}
          </p>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-zinc-50">
            {dict.hero.role}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            {dict.hero.tagline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300"
            >
              {dict.hero.viewProjects}
              <ArrowDown className="h-4 w-4" />
            </a>

            <a
              href={profile.cv[locale]}
              download
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
            >
              <Download className="h-4 w-4" />
              {dict.hero.downloadCv}
            </a>

            <div className="flex items-center gap-2 sm:ml-2">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>

              <a
                href={`mailto:${profile.email}`}
                aria-label="Email"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* About & Tech Stack Section */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-zinc-200/80 py-16 sm:py-20 dark:border-zinc-800/80"
      >
        <FadeIn>
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                {dict.about.title}
              </h2>
              <p className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.about.description}
              </p>
            </div>

            <div className="md:col-span-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {dict.about.techStackTitle}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {profile.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* Projects Section */}
      <ProjectsSection
        locale={locale}
        dict={dict}
        projects={projects}
        repoMetaBySlug={repoMetaBySlug}
      />

      {/* GitHub Activity Section */}
      <GitHubSection dict={dict} summary={githubSummary} />

      {/* Contact Section */}
      <section
        id="contact"
        className="scroll-mt-20 border-t border-zinc-200/80 py-16 sm:py-20 dark:border-zinc-800/80"
      >
        <FadeIn>
          <div className="rounded-3xl border border-zinc-200/90 bg-zinc-50/80 p-8 sm:p-10 dark:border-zinc-800/90 dark:bg-zinc-900/50">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {dict.contact.title}
            </h2>
            <p className="mt-3 max-w-xl text-zinc-600 dark:text-zinc-400">
              {dict.contact.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300"
              >
                <Mail className="h-4 w-4" />
                {dict.contact.sendEmail}
              </a>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <LinkedInIcon className="h-4 w-4" />
                {dict.contact.linkedin}
              </a>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <GitHubIcon className="h-4 w-4" />
                {dict.contact.github}
              </a>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
