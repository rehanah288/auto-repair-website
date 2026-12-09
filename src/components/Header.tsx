"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Languages, Menu, UserRound, X } from "lucide-react";
import { onlineBookingEnabled } from "@/config/supabase";
import { site, type Locale } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Logo, WhatsAppIcon } from "./ui";

type Props = {
  lang: Locale;
  nav: Dictionary["nav"];
  bookHref: string;
  /** On the home page section links are plain #anchors; elsewhere they point back to it. */
  home?: boolean;
};

export function Header({ lang, nav, bookHref, home = true }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const otherLang = lang === "en" ? "ur" : "en";
  const pathname = usePathname();
  const otherHref = pathname?.replace(/^\/(en|ur)(?=\/|$)/, `/${otherLang}`) || `/${otherLang}`;
  const base = home ? "" : `/${lang}`;

  const links = [
    { href: `${base}#services`, label: nav.services },
    { href: `${base}#workshop`, label: nav.workshop },
    { href: `${base}#gallery`, label: nav.gallery },
    ...(site.showReviews ? [{ href: `${base}#reviews`, label: nav.reviews }] : []),
    { href: `${base}#contact`, label: nav.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? "bg-bg/90 shadow-[0_1px_0_var(--line)] backdrop-blur-md" : "bg-bg"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href={`/${lang}`} className="rounded-lg">
          <Logo lang={lang} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-full px-3.5 py-2 text-[0.95rem] text-ink-2 transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href={otherHref}
            hrefLang={otherLang}
            lang={otherLang}
            aria-label={nav.langAria}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-[0.95rem] text-ink-2 transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            <Languages className="size-4" aria-hidden="true" />
            <span className={otherLang === "ur" ? "font-urdu" : "font-latin"}>{nav.langLabel}</span>
          </Link>
          {onlineBookingEnabled && (
            <Link
              href={`/${lang}/account`}
              aria-label={nav.account}
              title={nav.account}
              className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
            >
              <UserRound className="size-5" aria-hidden="true" />
            </Link>
          )}
          {onlineBookingEnabled ? (
            <Link
              href={`/${lang}/book`}
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.95rem] font-medium text-white transition-colors duration-200 hover:bg-accent"
            >
              {nav.bookOnline}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
            </Link>
          ) : (
            <a
              href={bookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.95rem] font-medium text-white transition-colors duration-200 hover:bg-accent"
            >
              {nav.book}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? nav.close : nav.menu}
          className="inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 lg:hidden"
        >
          {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </div>

      <div id="mobile-menu" hidden={!open} className="border-t border-line bg-bg lg:hidden">
        <nav aria-label="Mobile" className="mx-auto max-w-7xl px-5 pb-6 pt-2 sm:px-8">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center border-b border-line/70 text-lg text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          {onlineBookingEnabled && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href={`/${lang}/book`}
                onClick={() => setOpen(false)}
                className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-5 font-medium text-white"
              >
                {nav.bookOnline}
              </Link>
              <Link
                href={`/${lang}/account`}
                onClick={() => setOpen(false)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line px-5 text-ink"
              >
                <UserRound className="size-4" aria-hidden="true" />
                {nav.account}
              </Link>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={bookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 font-medium text-white"
            >
              <WhatsAppIcon className="size-5" />
              {nav.book}
            </a>
            <Link
              href={otherHref}
              hrefLang={otherLang}
              lang={otherLang}
              aria-label={nav.langAria}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 text-ink"
            >
              <Languages className="size-4" aria-hidden="true" />
              <span className={otherLang === "ur" ? "font-urdu" : "font-latin"}>{nav.langLabel}</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
