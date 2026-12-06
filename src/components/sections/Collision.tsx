import Image from "next/image";
import { Check } from "lucide-react";
import { images } from "@/config/images";
import { whatsappLink } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Reveal } from "../Reveal";
import { Eyebrow, SectionTitle, WhatsAppIcon } from "../ui";

const brandList = [
  "Toyota",
  "Honda",
  "Suzuki",
  "Kia",
  "Hyundai",
  "Changan",
  "MG",
  "Nissan",
  "Daihatsu",
  "Mitsubishi",
  "Haval",
  "Proton",
  "Mercedes-Benz",
  "BMW",
  "Audi",
  "Lexus",
];

function BrandList({ label, dup = false }: { label?: string; dup?: boolean }) {
  return (
    <ul
      aria-label={dup ? undefined : label}
      aria-hidden={dup || undefined}
      className={`flex shrink-0 flex-wrap gap-2 pe-2 ${dup ? "marquee-dup" : ""}`}
    >
      {brandList.map((b) => (
        <li
          key={b}
          className="font-latin whitespace-nowrap rounded-full border border-white/15 px-4 py-2 text-[0.92rem] text-white/80"
        >
          {b}
        </li>
      ))}
    </ul>
  );
}

export function Collision({ t, brands }: { t: Dictionary["collision"]; brands: Dictionary["brands"] }) {
  return (
    <section aria-labelledby="collision-title" className="px-2 pt-24 sm:px-4 sm:pt-32">
      <div className="overflow-hidden rounded-[1.75rem] bg-night text-white sm:rounded-[2.25rem]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div data-clip data-zoom className="relative aspect-[5/4] overflow-hidden rounded-2xl lg:order-last">
            <Image
              src={images.collision.src}
              alt={t.imageAlt}
              fill
              sizes="(min-width: 1024px) 46vw, 92vw"
              quality={70}
              className="object-cover"
            />
          </div>
          <Reveal delay={100}>
            <Eyebrow tone="light">{t.eyebrow}</Eyebrow>
            <SectionTitle id="collision-title" className="mt-4 max-w-lg">
              {t.title}
            </SectionTitle>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-white/75">{t.body}</p>
            <ul className="mt-8 space-y-3">
              {t.list.map((item) => (
                <li key={item} className="flex items-start gap-3 text-white/90">
                  <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent">
                    <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={whatsappLink(t.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-flex h-13 items-center gap-2.5 rounded-full bg-white px-6 font-medium text-ink transition-colors duration-200 hover:bg-accent hover:text-white"
            >
              <WhatsAppIcon className="size-5" />
              {t.cta}
            </a>
          </Reveal>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
              <div className="shrink-0 lg:w-72">
                <Eyebrow tone="light">{brands.eyebrow}</Eyebrow>
                <h2 className="mt-2 text-xl font-light leading-snug text-white">{brands.title}</h2>
              </div>
              {/* Wraps as plain chips; loops as a marquee when motion is allowed (see globals.css). */}
              <div className="marquee-mask min-w-0 flex-1">
                <div data-marquee className="marquee-track">
                  <BrandList label={brands.eyebrow} />
                  <BrandList dup />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
