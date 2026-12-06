import type { ReactNode } from "react";
import { site, type Locale } from "@/config/site";

/** Placeholder logo: a hex-nut mark + wordmark. Replace with the real logo (SVG) when available. */
export function Logo({ lang, tone = "dark" }: { lang: Locale; tone?: "dark" | "light" }) {
  const ink = tone === "light" ? "text-white" : "text-ink";
  return (
    <span className={`flex items-center gap-2.5 ${ink}`}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <path
          d="M20 2.5 35.2 11.25v17.5L20 37.5 4.8 28.75v-17.5Z"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="6.5" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M20 13.5v-5M20 31.5v-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[1.2rem] font-semibold tracking-tight">{site.shortName[lang]}</span>
        <span className={`text-[0.78rem] ${tone === "light" ? "text-white/70" : "text-ink-2"}`}>
          {site.subName[lang]}
        </span>
      </span>
    </span>
  );
}

export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.56-.35ZM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.93.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.9.99 6.7 2.78a9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46Zm8.06-17.53A11.33 11.33 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2 .52 3.96 1.52 5.69L.55 23.6l6.04-1.58a11.36 11.36 0 0 0 5.44 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05Z" />
    </svg>
  );
}

export function Eyebrow({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <p
      className={`tracking-eyebrow text-[0.72rem] font-semibold uppercase ${
        tone === "light" ? "text-white/75" : "text-ink-2"
      }`}
    >
      {children}
    </p>
  );
}

export function SectionTitle({
  children,
  className = "",
  id,
  as: Tag = "h2",
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag id={id} data-split className={`section-title text-balance text-[2.1rem] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl ${className}`}>
      {children}
    </Tag>
  );
}

/** Small "Sample" tag shown next to placeholder stats and reviews until real data is added. */
export function SampleTag({ label }: { label: string }) {
  if (!site.isPlaceholder) return null;
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-accent/60 bg-accent-soft px-2 py-0.5 text-[0.7rem] font-medium text-accent">
      {label}
    </span>
  );
}
