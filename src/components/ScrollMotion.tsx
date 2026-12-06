"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * Scroll-driven motion for the whole page, wired up through data attributes
 * so the sections themselves can stay Server Components:
 *
 *   data-hero / data-hero-media / data-hero-content / data-hero-in
 *   data-parallax   image box whose <img> drifts vertically
 *   data-pan        image box whose <img> drifts sideways
 *   data-zoom       image box whose <img> settles from a zoom
 *   data-split      heading revealed word by word
 *   data-count      number that counts up (value in the attribute)
 *   data-marquee    brand strip that loops and speeds up with scroll
 *   data-clip       box that opens from an inset clip
 *
 * Everything runs only when the visitor has not asked for reduced motion.
 */
export function ScrollMotion({ rtl }: { rtl: boolean }) {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Smooth scrolling, kept in sync with ScrollTrigger.
      const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -88 } });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Reading-progress line.
      gsap.to("[data-progress]", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });

      // Hero: staggered entrance, then zoom + drift as the page scrolls.
      gsap.to("[data-hero-in]", { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.15 });
      const hero = document.querySelector("[data-hero]");
      if (hero) {
        gsap.to("[data-hero-media]", {
          scale: 1.18,
          yPercent: 10,
          ease: "none",
          scrollTrigger: { trigger: hero, start: 0, end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-content]", {
          yPercent: -22,
          opacity: 0.1,
          ease: "none",
          scrollTrigger: { trigger: hero, start: 0, end: "bottom 25%", scrub: true },
        });
      }

      // Images drifting at a different speed from the page.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((box) => {
        const img = box.querySelector("img");
        if (!img) return;
        gsap.fromTo(
          img,
          { yPercent: -7, scale: 1.16 },
          { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-pan]").forEach((box) => {
        const img = box.querySelector("img");
        if (!img) return;
        gsap.fromTo(
          img,
          { xPercent: rtl ? -8 : 8, scale: 1.18 },
          { xPercent: 0, scale: 1.06, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom 40%", scrub: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((box) => {
        const img = box.querySelector("img");
        if (!img) return;
        gsap.fromTo(
          img,
          { scale: 1.3 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "center 45%", scrub: true } },
        );
      });

      // Headings rise in word by word. Nastaliq is tall, so Urdu skips the clipping mask.
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "words",
          mask: rtl ? undefined : "words",
          autoSplit: true,
          onSplit(self) {
            // Explicit end values: a plain from() can capture an already-hidden state on re-split.
            return gsap.fromTo(self.words, { yPercent: rtl ? 40 : 110, opacity: 0 }, {
              yPercent: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.06,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          },
        });
      });

      // Stats count up once.
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const match = (el.dataset.count ?? "").match(/^([^\d]*)([\d.,]+)(.*)$/);
        if (!match) return;
        const [, prefix, num, suffix] = match;
        const target = parseFloat(num.replace(/,/g, ""));
        const decimals = (num.split(".")[1] ?? "").length;
        const grouped = num.includes(",");
        const format = (v: number) =>
          prefix + (grouped ? Math.round(v).toLocaleString("en-US") : v.toFixed(decimals)) + suffix;
        const counter = { v: 0 };
        el.textContent = format(0);
        gsap.to(counter, {
          v: target,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = format(counter.v);
          },
        });
      });

      // Brand strip: endless loop that speeds up while scrolling.
      gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((track) => {
        const loop = gsap.to(track, { xPercent: rtl ? 50 : -50, duration: 32, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          trigger: track,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 5);
            gsap.timeline({ overwrite: true })
              .to(loop, { timeScale: boost, duration: 0.2 })
              .to(loop, { timeScale: 1, duration: 1.2, ease: "power2.out" });
          },
        });
      });

      // Boxes that open up as they arrive.
      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(14% 14% 14% 14% round 28px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: true },
          },
        );
      });

      // Web fonts change heights; re-measure once they are in.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    return () => mm.revert();
  });

  return (
    <div
      aria-hidden="true"
      data-progress
      style={{ transform: "scaleX(0)" }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-accent rtl:origin-right"
    />
  );
}
