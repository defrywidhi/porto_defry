import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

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

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      {/* Hero Section Placeholder */}
      <section className="py-20 sm:py-28">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
          {dict.hero.greeting}
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          {dict.hero.role}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
          {dict.hero.tagline}
        </p>
      </section>

      {/* About Section Placeholder */}
      <section id="about" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-zinc-800/80">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {dict.about.title}
        </h2>
        <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
          {dict.about.description}
        </p>
      </section>

      {/* Projects Section Placeholder */}
      <section id="projects" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-zinc-800/80">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {dict.projects.title}
        </h2>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {dict.projects.subtitle}
        </p>
      </section>

      {/* GitHub Section Placeholder */}
      <section className="border-t border-zinc-200/80 py-16 dark:border-zinc-800/80">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {dict.github.title}
        </h2>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {dict.github.subtitle}
        </p>
      </section>

      {/* Contact Section Placeholder */}
      <section id="contact" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-zinc-800/80">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {dict.contact.title}
        </h2>
        <p className="mt-2 max-w-xl text-zinc-600 dark:text-zinc-400">
          {dict.contact.subtitle}
        </p>
      </section>
    </div>
  );
}
