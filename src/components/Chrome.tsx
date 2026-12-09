import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { site, type Locale } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Logo, WhatsAppIcon } from "./ui";

function Facebook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 21.9v-7.5h2.53l.38-2.93H13.5V9.6c0-.85.24-1.43 1.45-1.43h1.55V5.55a20.7 20.7 0 0 0-2.26-.12c-2.24 0-3.77 1.37-3.77 3.88v2.16H7.94v2.93h2.53v7.5h3.03Z" />
    </svg>
  );
}

function Instagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PlaceholderBanner({ text }: { text: string }) {
  if (!site.isPlaceholder) return null;
  return (
    <div className="bg-accent-soft px-5 py-1.5 text-center text-[0.8rem] text-accent-hover">{text}</div>
  );
}

export function TopBar({ lang }: { lang: Locale }) {
  const firstHours = site.hours[lang][0];
  return (
    <div className="hidden bg-night text-[0.85rem] text-white/75 md:block">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-6 px-8">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <MapPin className="size-3.5 text-[#d9a77c]" aria-hidden="true" />
            {site.address[lang]}
          </span>
          <span className="hidden items-center gap-2 lg:flex">
            <Clock className="size-3.5 text-[#d9a77c]" aria-hidden="true" />
            {firstHours.days}: {firstHours.time}
          </span>
        </div>
        <a href={`tel:${site.phoneHref}`} dir="ltr" className="font-latin flex items-center gap-2 hover:text-white">
          <Phone className="size-3.5 text-[#d9a77c]" aria-hidden="true" />
          {site.phoneDisplay}
        </a>
      </div>
    </div>
  );
}

/** Year is fixed when the page is built (Cache Components disallow reading the clock in render). */
async function getYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer({
  lang,
  t,
  nav,
  services,
}: {
  lang: Locale;
  t: Dictionary["footer"];
  nav: Dictionary["nav"];
  services: Dictionary["services"]["items"];
}) {
  const links = [
    { href: `/${lang}#services`, label: nav.services },
    { href: `/${lang}#workshop`, label: nav.workshop },
    { href: `/${lang}#gallery`, label: nav.gallery },
    ...(site.showReviews ? [{ href: `/${lang}#reviews`, label: nav.reviews }] : []),
    { href: `/${lang}#contact`, label: nav.contact },
  ];
  const socials = [
    { href: site.socials.facebook, label: "Facebook", Icon: Facebook },
    { href: site.socials.instagram, label: "Instagram", Icon: Instagram },
  ].filter((s) => s.href);
  return (
    <footer className="mt-24 bg-night text-white/70 sm:mt-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo lang={lang} tone="light" />
          <p className="mt-5 max-w-xs leading-relaxed">{t.tagline}</p>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white hover:text-white"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
        <nav aria-label={t.explore} className="lg:col-span-2">
          <h2 className="font-medium text-white">{t.explore}</h2>
          <ul className="mt-4 space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-9 items-center hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="lg:col-span-3">
          <h2 className="font-medium text-white">{t.services}</h2>
          <ul className="mt-4 space-y-2">
            {services.slice(0, 6).map((s) => (
              <li key={s.id}>{s.title}</li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className="font-medium text-white">{t.contact}</h2>
          <ul className="mt-4 space-y-3">
            <li className="leading-relaxed">{site.address[lang]}</li>
            <li>
              <a href={`tel:${site.phoneHref}`} dir="ltr" className="font-latin hover:text-white">
                {site.phoneDisplay}
              </a>
            </li>
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className="font-latin hover:text-white">
                  {site.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-sm sm:px-8">
          <p>
            © <span className="font-latin">{await getYear()}</span> {site.name[lang]}. {t.rights}
          </p>
          <nav aria-label={`${t.privacy} / ${t.terms}`} className="flex gap-5">
            <Link href={`/${lang}/privacy`} className="inline-flex min-h-9 items-center hover:text-white">
              {t.privacy}
            </Link>
            <Link href={`/${lang}/terms`} className="inline-flex min-h-9 items-center hover:text-white">
              {t.terms}
            </Link>
          </nav>
          {site.isPlaceholder && <p className="text-white/50">{t.photos}</p>}
        </div>
      </div>
    </footer>
  );
}

export function FloatingWhatsApp({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed bottom-5 end-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#1f8f4e] text-white shadow-lg shadow-black/25 transition-transform duration-200 hover:scale-105 sm:bottom-7 sm:end-7"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
