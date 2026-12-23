import { places } from "../data";

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ø/g, "o")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
const countries: Record<string, string> = {
  UK: "United Kingdom",
  USA: "United States",
  UAE: "United Arab Emirates",
};
const names: Record<string, string> = {
  PDX: "Portland, Oregon",
  PWM: "Portland, Maine",
  CXR: "Nha Trang",
};
type Place = (typeof places)[number];
export type Destination = {
  city: string;
  country: string;
  slug: string;
  primary: Place;
  codes: string[];
};
const groups = new Map<string, Destination>();
const byCode = new Map<string, Destination>();
const counts = new Map<string, number>();
for (const p of places) {
  const city = names[p.code] ?? p.city,
    country = countries[p.country] ?? p.country;
  const slug = slugify(city) || p.code.toLowerCase();
  const key = slug + "-" + slugify(country);
  let entry = groups.get(key);
  if (!entry) {
    entry = { city, country, slug, primary: p, codes: [] };
    groups.set(key, entry);
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  entry.codes.push(p.code);
  byCode.set(p.code, entry);
}
export const destinations = new Map<string, Destination>();
for (const [key, item] of groups) {
  if (counts.get(item.slug)! > 1) item.slug = key;
  if (destinations.has(item.slug))
    throw Error("Duplicate destination slug " + item.slug);
  destinations.set(item.slug, item);
}
export function guidePath(code: string) {
  return "/destinations/" + byCode.get(code)!.slug;
}
export function photo(p: Pick<Place, "guided" | "id" | "code">) {
  return p.guided ? "/" + p.id + ".jpg" : "/places/" + p.code + ".webp";
}
