import Image from "next/image";
import {
  ArrowRight,
  BatteryCharging,
  CarFront,
  CircleDot,
  Disc3,
  Droplets,
  ScanLine,
  Snowflake,
  SprayCan,
  type LucideIcon,
} from "lucide-react";
import { images } from "@/config/images";
import { whatsappLink } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Reveal } from "../Reveal";
import { Eyebrow, SectionTitle } from "../ui";

const icons: Record<string, LucideIcon> = {
  maintenance: Droplets,
  diagnostics: ScanLine,
  brakes: Disc3,
  suspension: CarFront,
  ac: Snowflake,
  body: SprayCan,
  tyres: CircleDot,
  electrical: BatteryCharging,
};

export function Services({ t, waPrefix }: { t: Dictionary["services"]; waPrefix: string }) {
  return (
    <section id="services" aria-labelledby="services-title" className="relative z-10 -mt-36 px-3 sm:-mt-40 sm:px-6 lg:-mt-44">
      <div className="mx-auto max-w-7xl rounded-[1.75rem] bg-surface p-6 shadow-[0_30px_80px_-30px_rgba(28,25,23,0.35)] sm:rounded-[2.25rem] sm:p-10 lg:p-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Eyebrow>{t.eyebrow}</Eyebrow>
              <SectionTitle id="services-title" className="mt-4">
                {t.title}
              </SectionTitle>
              <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-ink-2">{t.intro}</p>
              <div data-parallax className="relative mt-8 aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
                <Image
                  src={images.brakes.src}
                  alt={t.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 34vw, 92vw"
                  quality={70}
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {t.items.map((s, i) => {
              const Icon = icons[s.id] ?? Droplets;
              return (
                <Reveal as="li" key={s.id} delay={(i % 2) * 70}>
                  <article className="group flex h-full flex-col rounded-2xl border border-line/80 bg-bg/60 p-6 transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_18px_40px_-24px_rgba(28,25,23,0.4)]">
                    <Icon className="size-8 text-accent" strokeWidth={1.4} aria-hidden="true" />
                    <h3 className="mt-5 text-[1.35rem] font-medium leading-snug tracking-tight">{s.title}</h3>
                    <p className="mt-2 flex-1 text-[0.97rem] leading-relaxed text-ink-2">{s.desc}</p>
                    <a
                      href={whatsappLink(`${waPrefix} ${s.title}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex h-11 w-fit items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-white"
                    >
                      {t.book}
                      <span className="sr-only">: {s.title}</span>
                      <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                    </a>
                  </article>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
