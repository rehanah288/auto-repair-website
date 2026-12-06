import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { images } from "@/config/images";
import type { Locale } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Eyebrow, WhatsAppIcon } from "../ui";

export function Hero({ lang, t, bookHref }: { lang: Locale; t: Dictionary["hero"]; bookHref: string }) {
  return (
    <section aria-labelledby="hero-title" className="px-2 sm:px-4">
      <div data-hero className="relative isolate overflow-hidden rounded-[1.75rem] bg-night sm:rounded-[2.25rem]">
        <div data-hero-media className="absolute inset-0 -z-10 will-change-transform">
          <Image
            src={images.hero.src}
            alt={t.imageAlt}
            fill
            preload
            sizes="100vw"
            quality={70}
            className="object-cover object-[60%_center]"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-black/80 via-black/55 to-black/15 rtl:bg-linear-to-l"
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-black/50 to-transparent" />

        <div className="mx-auto max-w-7xl px-6 pb-48 pt-20 sm:px-10 sm:pb-56 sm:pt-28 lg:pb-64 lg:pt-32">
          <div data-hero-content className="max-w-2xl">
            <div data-hero-in>
              <Eyebrow tone="light">{t.eyebrow}</Eyebrow>
            </div>
            <h1
              id="hero-title"
              data-hero-in
              className="mt-5 text-balance text-[2.75rem] font-light leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl lg:text-[5.25rem]"
            >
              {t.titleA}{" "}
              <span className={lang === "en" ? "font-normal italic" : "text-[#f0cfae]"}>{t.titleB}</span>
            </h1>
            <p data-hero-in className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-white/85">
              {t.sub}
            </p>

            <div data-hero-in className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href={bookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center gap-2.5 rounded-full bg-accent px-6 text-[1.02rem] font-medium text-white shadow-lg shadow-black/20 transition-colors duration-200 hover:bg-accent-hover"
              >
                <WhatsAppIcon className="size-5" />
                {t.ctaBook}
              </a>
              <a
                href="#workshop"
                className="group inline-flex h-13 items-center gap-2 rounded-full border border-white/50 px-6 text-[1.02rem] font-medium text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white hover:text-ink"
              >
                {t.ctaTour}
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100" aria-hidden="true" />
              </a>
            </div>

            <ul data-hero-in className="mt-10 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.95rem] text-white/85">
              {t.trust.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="flex size-5 items-center justify-center rounded-full bg-white/15">
                    <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
