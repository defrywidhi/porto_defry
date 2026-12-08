import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getAllProjects } from "@/data/projects";
import { getPublishedProjects } from "@/lib/portfolio-admin";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://defry.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects(getAllProjects());

  const homeRoutes: MetadataRoute.Sitemap = locales.map((locale) => ({
    url: `${siteUrl}/${locale}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 1,
  }));

  const projectRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    projects.map((project) => ({
      url: `${siteUrl}/${locale}/projects/${project.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))
  );

  return [...homeRoutes, ...projectRoutes];
}
