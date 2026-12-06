import Image from "next/image";
import { images } from "@/config/images";
import type { Dictionary } from "@/dictionaries/en";
import { Reveal } from "../Reveal";
import { Eyebrow, SectionTitle } from "../ui";

// Bento layout: first tile large, last two wide.
const spans = [
  "col-span-2 row-span-2",
  "",
  "",
  "",
  "",
  "col-span-2 md:col-span-2",
  "col-span-2 md:col-span-2",
];

export function Gallery({ t }: { t: Dictionary["gallery"] }) {
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-7xl">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <SectionTitle id="gallery-title" className="mt-4">
          {t.title}
        </SectionTitle>

        <ul className="mt-10 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] sm:gap-4 md:grid-cols-4 lg:auto-rows-[220px]">
          {images.gallery.map((img, i) => (
            <Reveal
              as="li"
              key={img.key}
              delay={(i % 4) * 60}
              className={`group relative overflow-hidden rounded-2xl bg-surface-2 ${spans[i] ?? ""}`}
            >
              <div data-zoom className="absolute inset-0">
                <Image
                  src={img.src}
                  alt={t.alts[img.key]}
                  fill
                  sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  quality={65}
                  className="object-cover"
                />
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
