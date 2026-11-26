import type { Dictionary } from "@/i18n/dictionaries";

type FooterProps = {
  dict: Dictionary;
};

export function Footer({ dict }: FooterProps) {
  return (
    <footer className="border-t border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
        <p>
          &copy; 2026 Defry. {dict.footer.rights}
        </p>
        <p>{dict.footer.builtWith}</p>
      </div>
    </footer>
  );
}
