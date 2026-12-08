import { cacheLife } from "next/cache";
import { profile } from "@/data/profile";

export type GitHubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
};

export type GitHubSummary = {
  username: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  topLanguages: string[];
  repos: GitHubRepo[];
};

const GITHUB_API_BASE = "https://api.github.com";

export async function getGitHubSummary(): Promise<GitHubSummary | null> {
  "use cache";
  cacheLife("hours");

  const username = profile.githubUsername;
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "porto-defry-app",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`${GITHUB_API_BASE}/users/${username}`, { headers }),
      fetch(
        `${GITHUB_API_BASE}/users/${username}/repos?sort=updated&per_page=10&type=owner`,
        { headers }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return null;
    }

    const userData = (await userRes.json()) as {
      public_repos: number;
      followers: number;
      html_url: string;
    };

    const rawRepos = (await reposRes.json()) as GitHubRepo[];
    const ownRepos = rawRepos.filter((repo) => !repo.fork);

    const languageCount = new Map<string, number>();
    for (const repo of ownRepos) {
      if (repo.language) {
        languageCount.set(
          repo.language,
          (languageCount.get(repo.language) ?? 0) + 1
        );
      }
    }

    const topLanguages = Array.from(languageCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([lang]) => lang);

    return {
      username,
      profileUrl: userData.html_url || profile.githubUrl,
      publicRepos: userData.public_repos ?? ownRepos.length,
      followers: userData.followers ?? 0,
      topLanguages,
      repos: ownRepos.slice(0, 4),
    };
  } catch {
    return null;
  }
}
