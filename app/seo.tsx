import type { Metadata } from "next";

const base = new URL(process.env.SITE_URL || "https://cheap-trips.vercel.app");
export const absolute = (path: string) => new URL(path, base).href;
export function pageMeta(
  path: string,
  title: string,
  description: string,
  image = "/hero.jpg",
  alt = "Cheap Trips travel inspiration",
): Metadata {
  const url = absolute(path);
  const images = [{ url: absolute(image), alt }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Cheap Trips",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
export function Schema({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
