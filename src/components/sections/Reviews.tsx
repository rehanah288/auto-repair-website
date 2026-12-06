"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { images } from "@/config/images";
import type { Dictionary } from "@/dictionaries/en";
import { SampleTag } from "../ui";

export function Reviews({ t }: { t: Dictionary["reviews"] }) {
  const [index, setIndex] = useState(0);
  const count = t.items.length;
  const review = t.items[index];
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-12">
        <div data-parallax className="relative min-h-64 overflow-hidden rounded-[1.75rem] bg-surface-2 md:col-span-5">
          <Image
            src={images.taillight.src}
            alt={t.imageAlt}
            fill
            sizes="(min-width: 768px) 40vw, 92vw"
            quality={65}
            className="object-cover"
          />
        </div>

        <div className="flex flex-col rounded-[1.75rem] bg-surface p-8 sm:p-12 md:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="reviews-title" className="tracking-eyebrow text-[0.72rem] font-semibold uppercase text-ink-2">
              {t.eyebrow}
            </h2>
            <SampleTag label={t.sample} />
          </div>

          <figure className="mt-8 flex-1" aria-live="polite">
            <span aria-hidden="true" className="font-latin block h-10 text-7xl leading-none text-accent">
              &ldquo;
            </span>
            <blockquote className="mt-4 text-pretty text-2xl font-light leading-snug tracking-tight sm:text-[1.9rem]">
              {review.quote}
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-lg font-medium text-accent"
                >
                  {review.name.charAt(0)}
                </span>
                <span>
                  <span className="block font-medium">{review.name}</span>
                  <span className="font-latin block text-sm text-ink-2">{review.car}</span>
                </span>
              </div>
              <span className="flex gap-0.5" role="img" aria-label="5/5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-5 fill-accent text-accent" aria-hidden="true" />
                ))}
              </span>
            </figcaption>
          </figure>

          <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
            <div className="flex gap-2" aria-hidden="true">
              {t.items.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? "w-8 bg-accent" : "w-3 bg-line"
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t.prev}
                className="flex size-11 items-center justify-center rounded-full border border-line transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-white"
              >
                <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t.next}
                className="flex size-11 items-center justify-center rounded-full border border-line transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-white"
              >
                <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
