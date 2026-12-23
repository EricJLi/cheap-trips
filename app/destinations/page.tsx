import { destinations, photo, type Destination } from "./catalog";
import { pageMeta } from "../seo";
export const metadata = pageMeta(
  "/destinations",
  "Budget travel guides by country | Cheap Trips",
  "Browse destination guides by country. Compare sample trip budgets, monthly temperatures and seasonal activities before choosing where to travel.",
);
const guides = Array.from(destinations.values()).sort(
  (a, b) =>
    a.country.localeCompare(b.country, "en") ||
    a.city.localeCompare(b.city, "en"),
);
const groups = new Map<string, Destination[]>();
for (const g of guides) {
  if (!groups.has(g.country)) groups.set(g.country, []);
  groups.get(g.country)!.push(g);
}
const initials = [...new Set([...groups.keys()].map((c) => c[0]))];
export default function Directory() {
  return (
    <>
      <h1>Budget travel guides</h1>
      <p>
        Explore {guides.length.toLocaleString("en")} destinations by country.
        Compare sample budgets, monthly weather and things to do each season.
      </p>
      <div className="guideCards">
        {["cancun", "lisbon", "tokyo"].map((slug) => {
          const d = destinations.get(slug)!;
          return (
            <a key={slug} href={"/destinations/" + slug}>
              <img src={photo(d.primary)} alt="" />
              {d.city}, {d.country}
            </a>
          );
        })}
      </div>
      <div className="letters">
        {initials.map((letter) => (
          <a key={letter} href={"#country-" + letter}>
            {letter}
          </a>
        ))}
      </div>
      {Array.from(groups, ([country, items], i) => {
        const initial = country[0];
        return (
          <div
            key={country}
            className="countryRow"
            id={
              i === 0 || [...groups.keys()][i - 1][0] !== initial
                ? "country-" + initial
                : undefined
            }
          >
            <h2>{country}</h2>
            <div>
              {items.map((d) => (
                <a key={d.slug} href={"/destinations/" + d.slug}>
                  {d.city}
                </a>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
