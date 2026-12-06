"use client";

type LoaderArgs = { src: string; width: number; quality?: number };

/**
 * Stock photos are resized by Unsplash's / Pexels' own CDNs (fast, no server work).
 * Local images (e.g. /images/workshop.jpg) use Next.js' built-in optimizer.
 */
export default function imageLoader({ src, width, quality }: LoaderArgs) {
  const q = quality ?? 75;
  if (src.startsWith("https://images.unsplash.com/")) {
    return `${src}?w=${width}&q=${q}&auto=format&fit=max`;
  }
  if (src.startsWith("https://images.pexels.com/")) {
    return `${src}?auto=compress&cs=tinysrgb&w=${width}`;
  }
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${q}`;
}
