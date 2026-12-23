import Explore from "./explore";
import { absolute, pageMeta, Schema } from "./seo";
export const metadata = pageMeta(
  "/",
  "Cheap Trips | Find affordable destinations from your airport",
  "Compare estimated round-trip flights, accommodation and daily costs per person. Discover affordable trips from your home airport by budget, dates and weather.",
);
export default function Home() {
  return (
    <>
      <Schema
        data={{ "@type": "WebSite", name: "Cheap Trips", url: absolute("/") }}
      />
      <Explore />
    </>
  );
}
