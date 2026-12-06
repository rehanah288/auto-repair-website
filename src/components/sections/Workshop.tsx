import Image from "next/image";
import { BadgeCheck, CalendarDays, FileText, ShieldCheck, Star, Timer, Users } from "lucide-react";
import { images } from "@/config/images";
import { site } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Reveal } from "../Reveal";
import { Eyebrow, SampleTag, SectionTitle } from "../ui";

export function Workshop({ t, promise }: { t: Dictionary["workshop"]; promise: Dictionary["promise"] }) {
  const stats = [
    { icon: CalendarDays, value: site.stats.years, label: t.yearsLabel },
    { icon: Users, value: site.stats.cars, label: t.carsLabel },
    { icon: Star, value: site.stats.rating, label: t.ratingLabel },
  ];
  const promiseIcons = [FileText, BadgeCheck, ShieldCheck, Timer];

  return (
    <section id="workshop" aria-labelledby="workshop-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <SectionTitle id="workshop-title" className="mt-4 max-w-lg">
            {t.title}
          </SectionTitle>
          <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-ink-2">{t.body}</p>

          <div className="mt-10">
            <SampleTag label={t.sample} />
            <dl className="mt-3 grid grid-cols-3 divide-x divide-line rtl:divide-x-reverse">
              {stats.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex flex-col gap-1 px-3 first:ps-0 sm:px-6">
                  <dt className="order-2 text-sm leading-snug text-ink-2">{label}</dt>
                  <dd className="order-1 flex items-center gap-2">
                    <Icon className="size-5 shrink-0 text-accent" strokeWidth={1.6} aria-hidden="true" />
                    <span dir="ltr" data-count={value} className="font-latin tabular-nums text-3xl font-normal tracking-tight sm:text-[2.1rem]">
                      {value}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <Reveal delay={120} className="relative">
          <div data-parallax className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-surface-2">
            <Image
              src={images.facility.src}
              alt={t.imageAlt}
              fill
              sizes="(min-width: 1024px) 46vw, 92vw"
              quality={70}
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 start-6 hidden w-56 overflow-hidden rounded-2xl border-4 border-bg shadow-xl sm:block">
            <div className="relative aspect-[4/3]">
              <Image src={images.mechanic.src} alt="" fill sizes="224px" quality={65} className="object-cover" />
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto mt-24 max-w-7xl sm:mt-28">
        <Eyebrow>{promise.eyebrow}</Eyebrow>
        <SectionTitle className="mt-4 max-w-2xl">{promise.title}</SectionTitle>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promise.items.map((item, i) => {
            const Icon = promiseIcons[i] ?? BadgeCheck;
            return (
              <Reveal as="li" key={item.title} delay={i * 70} className="rounded-2xl border border-line/80 bg-surface p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="font-latin text-sm text-ink-2/70" aria-hidden="true">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-medium tracking-tight">{item.title}</h3>
                <p className="mt-2 text-[0.97rem] leading-relaxed text-ink-2">{item.desc}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
