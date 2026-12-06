/**
 * Stock photos from Unsplash (free licence), used as placeholders.
 * Replace `src` with the workshop's own photos (put files in /public/images
 * and use e.g. "/images/workshop.jpg") as soon as they are available.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const images = {
  hero: { src: u("1792010025571-58898f12dc49"), w: 2400, h: 1600 },
  facility: { src: u("1727893119356-1702fe921cf9"), w: 2000, h: 1333 },
  brakes: { src: u("1760317890314-e964ffd7e6a6"), w: 1600, h: 1067 },
  mechanic: { src: u("1615906655593-ad0386982a0f"), w: 1600, h: 1067 },
  collision: { src: u("1788030467582-663f136ce63f"), w: 1600, h: 1067 },
  taillight: { src: u("1777009617077-4a1ce507b515"), w: 1600, h: 1067 },
  headlight: { src: u("1708226633190-d5b9fe523b24"), w: 2000, h: 1333 },
  diagnostics: { src: u("1795165317596-ebadd73937c3"), w: 1600, h: 1067 },
  gallery: [
    { key: "bays", src: u("1767681092416-bccf9410bda4") },
    { key: "lift", src: u("1786490002518-8b5af5f2b537") },
    { key: "engine", src: u("1786198984387-b63cdf520602") },
    { key: "polish", src: u("1632823469901-5d2cfff5ba50") },
    { key: "interior", src: u("1649136378672-b965cb9935d5") },
    { key: "under", src: u("1702146713858-8e7d1cc29fe8") },
    { key: "showroom", src: u("1779599507365-1944b37b2980") },
  ],
} as const;
