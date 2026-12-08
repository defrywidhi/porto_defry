import { ArrowUpRight, GitFork, Star } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { GitHubSummary } from "@/lib/github";
import { profile } from "@/data/profile";
import { FadeIn } from "@/components/FadeIn";

type GitHubSectionProps = {
  dict: Dictionary;
  summary: GitHubSummary | null;
};

export function GitHubSection({ dict, summary }: GitHubSectionProps) {
  return (
    <section className="border-t border-zinc-200/80 py-16 sm:py-20 dark:border-zinc-800/80">
      <FadeIn>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {dict.github.title}
            </h2>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              {dict.github.subtitle}
            </p>
          </div>

          <a
            href={summary?.profileUrl ?? profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            {dict.github.viewProfile}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </FadeIn>

      {summary ? (
        <div className="mt-8 space-y-6">
          {/* Stats Bar */}
          <FadeIn delay={0.05}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 dark:border-zinc-800/90 dark:bg-zinc-900/40">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  {dict.github.totalRepos}
                </p>
                <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  {summary.publicRepos}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 dark:border-zinc-800/90 dark:bg-zinc-900/40">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  {dict.github.topLanguages}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {summary.topLanguages.length > 0 ? (
                    summary.topLanguages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-md bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
                      >
                        {lang}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-zinc-500">—</span>
                  )}
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Latest Repos */}
          {summary.repos.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {summary.repos.map((repo, index) => (
                <FadeIn key={repo.id} delay={0.08 + index * 0.05}>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800/90 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-zinc-900 group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                          {repo.name}
                        </h3>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      {repo.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                          {repo.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                      {repo.language && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-blue-500" />
                          {repo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5" />
                        {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5" />
                        {repo.forks_count}
                      </span>
                    </div>
                  </a>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      ) : (
        <FadeIn delay={0.05}>
          <div className="mt-8 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-6 dark:border-zinc-800/90 dark:bg-zinc-900/40">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              @{profile.githubUsername}
            </p>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {dict.github.viewProfile}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </FadeIn>
      )}
    </section>
  );
}
