import Image from "next/image";
import { ArrowRight, Clock, MapPin, Phone, Plus } from "lucide-react";
import { images } from "@/config/images";
import { site, type Locale } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Reveal } from "../Reveal";
import { Eyebrow, SectionTitle } from "../ui";

export function Faq({ t }: { t: Dictionary["faq"] }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <SectionTitle id="faq-title" className="mt-4">
            {t.title}
          </SectionTitle>
        </div>
        <div className="divide-y divide-line border-y border-line lg:col-span-8">
          {t.items.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium transition-colors hover:text-accent">
                {item.q}
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line transition-transform duration-300 group-open:rotate-45 group-open:border-accent group-open:text-accent">
                  <Plus className="size-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="max-w-2xl pb-6 pe-12 text-pretty leading-relaxed text-ink-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact({ lang, t }: { lang: Locale; t: Dictionary["contact"] }) {
  const q = encodeURIComponent(site.mapQuery);
  return (
    <section id="contact" aria-labelledby="contact-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-7xl">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <SectionTitle id="contact-title" className="mt-4">
          {t.title}
        </SectionTitle>
        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            <div className="rounded-2xl bg-surface p-6">
              <MapPin className="size-6 text-accent" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-4 font-medium">{t.address}</h3>
              <p className="mt-1 leading-relaxed text-ink-2">{site.address[lang]}</p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${q}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:text-accent-hover"
              >
                {t.directions}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </a>
            </div>
            <div className="rounded-2xl bg-surface p-6">
              <Clock className="size-6 text-accent" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-4 font-medium">{t.hours}</h3>
              <dl className="mt-1 space-y-1 text-ink-2">
                {site.hours[lang].map((h) => (
                  <div key={h.days} className="flex flex-wrap justify-between gap-x-4">
                    <dt>{h.days}</dt>
                    <dd className="text-ink">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl bg-surface p-6">
              <Phone className="size-6 text-accent" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-4 font-medium">{t.phone}</h3>
              <a
                href={`tel:${site.phoneHref}`}
                dir="ltr"
                className="font-latin mt-1 inline-flex min-h-11 items-center text-xl text-ink hover:text-accent"
              >
                {site.phoneDisplay}
              </a>
            </div>
          </div>
          <div className="relative min-h-80 overflow-hidden rounded-2xl bg-surface-2 lg:col-span-7">
            <iframe
              title={t.mapTitle}
              src={`https://www.google.com/maps?q=${q}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 size-full border-0 grayscale-[35%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBanner({ t, bookHref }: { t: Dictionary["cta"]; bookHref: string }) {
  return (
    <section aria-labelledby="cta-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <Reveal className="relative mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[1.75rem] bg-[#e6ddd1] sm:block sm:rounded-[2.25rem]">
        {/* Phones: photo stacked under the text. Larger screens: photo fills the end side behind a fade. */}
        <div data-pan className="relative order-last h-52 w-full sm:absolute sm:inset-y-0 sm:end-0 sm:h-auto sm:w-3/5">
          <Image
            src={images.headlight.src}
            alt={t.imageAlt}
            fill
            sizes="(min-width: 640px) 60vw, 100vw"
            quality={70}
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-linear-to-r from-[#e6ddd1] from-45% to-transparent to-80% sm:block rtl:bg-linear-to-l"
        />
        <div className="relative px-8 pb-12 pt-14 sm:px-14 sm:py-20">
          <div className="max-w-md">
            <h2 id="cta-title" data-split className="section-title text-balance text-4xl font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl">
              {t.title}
            </h2>
            <p className="mt-5 text-pretty text-lg text-ink-2">{t.body}</p>
            <a
              href={bookHref}
              className="group mt-8 inline-flex h-13 items-center gap-2.5 rounded-full bg-ink px-6 font-medium text-white transition-colors duration-200 hover:bg-accent"
            >
              {t.button}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
