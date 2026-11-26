"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type NavbarProps = {
  locale: Locale;
  dict: Dictionary;
};

export function Navbar({ locale, dict }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const switchLocaleHref = (targetLocale: Locale) => {
    if (!pathname) return `/${targetLocale}`;
    const segments = pathname.split("/");
    segments[1] = targetLocale;
    return segments.join("/") || `/${targetLocale}`;
  };

  const navItems = [
    { label: dict.nav.about, href: `/${locale}#about` },
    { label: dict.nav.projects, href: `/${locale}#projects` },
    { label: dict.nav.contact, href: `/${locale}#contact` },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6"
      >
        <Link
          href={`/${locale}`}
          className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          Defry<span className="text-blue-600 dark:text-blue-400">.</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-6 md:flex">
          <ul className="flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-full border border-zinc-200 p-0.5 text-xs font-medium dark:border-zinc-800"
          >
            {(["id", "en"] as const).map((lang) => {
              const active = locale === lang;
              return (
                <Link
                  key={lang}
                  href={switchLocaleHref(lang)}
                  className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
                    active
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {lang}
                </Link>
              );
            })}
          </div>

          {/* Download CV */}
          <a
            href={`/cv-${locale}.pdf`}
            download
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300"
          >
            <Download className="h-3.5 w-3.5" />
            {dict.nav.downloadCv}
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
          <ul className="flex flex-col gap-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="flex items-center rounded-full border border-zinc-200 p-0.5 text-xs font-medium dark:border-zinc-800">
              {(["id", "en"] as const).map((lang) => {
                const active = locale === lang;
                return (
                  <Link
                    key={lang}
                    href={switchLocaleHref(lang)}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-full px-3 py-1 uppercase transition-colors ${
                      active
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {lang}
                  </Link>
                );
              })}
            </div>

            <a
              href={`/cv-${locale}.pdf`}
              download
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Download className="h-3.5 w-3.5" />
              {dict.nav.downloadCv}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
