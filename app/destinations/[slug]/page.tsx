import { notFound } from "next/navigation";
import { destinations, photo, type Destination } from "../catalog";
import { absolute, pageMeta, Schema } from "../../seo";
import { airports, quote, day } from "../../data";
import { experiences } from "../../seasons";
import { outlook } from "../../weather";

type Props = { params: Promise<{ slug: string }> };
// Build featured guides up front. Next caches other guides on first request.
export function generateStaticParams() {
  return Array.from(destinations.values())
    .filter((d) => d.primary.guided || d.slug === "lisbon")
    .map(({ slug }) => ({ slug }));
}
async function findGuide({ params }: Props) {
  const entry = destinations.get((await params).slug);
  if (!entry) notFound();
  return entry;
}
export async function generateMetadata(props: Props) {
  const { city, country, slug, primary } = await findGuide(props);
  return pageMeta(
    "/destinations/" + slug,
    city + ", " + country + " travel costs & best time to visit | Cheap Trips",
    "Plan a budget trip to " +
      city +
      ", " +
      country +
      ". Compare six-night cost estimates, monthly highs and lows, and seasonal activities near " +
      primary.code +
      ".",
    photo(primary),
    city + ", " + country,
  );
}
function nearby({ primary: p, slug }: Destination) {
  const distance = (d: Destination) =>
    Math.hypot(
      d.primary.lat - p.lat,
      Math.cos((p.lat * Math.PI) / 180) *
        Math.min(
          Math.abs(d.primary.lng - p.lng),
          360 - Math.abs(d.primary.lng - p.lng),
        ),
    );
  return Array.from(destinations.values())
    .filter((d) => d.slug !== slug)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 3);
}
const cad = (amount: number) => "$" + amount.toLocaleString("en-CA");
const monthNames =
  "January February March April May June July August September October November December".split(
    " ",
  );
export default async function DestinationPage(props: Props) {
  const guide = await findGuide(props);
  const { primary: p, city, country, codes, slug } = guide;
  const url = absolute("/destinations/" + slug);
  const months = monthNames.map((name, index) => {
    const start = Date.UTC(2025, index, 1),
      end = Date.UTC(2025, index + 1, 0);
    const w = outlook({ code: p.code, start, end }, {});
    return { name, index, high: w.high, low: w.low, rain: w.rain ?? w.wet };
  });
  // Compare months within one series. Rain is either mm or wet days.
  const driest = months.reduce((a, b) => (a.rain <= b.rain ? a : b));
  const warmest = months.reduce((a, b) => (a.high >= b.high ? a : b));
  const origin = airports.find(
    (a) => a.code === (p.code === "YYZ" ? "YVR" : "YYZ"),
  )!;
  // The pricing model uses only weekday and month. Use a Tuesday for the example.
  const first = Date.UTC(2025, driest.index, 1);
  const start = first + ((9 - new Date(first).getUTCDay()) % 7) * day;
  const estimate = quote(p, origin, start, 6, 2, true, []);
  const seasons = experiences(estimate);
  return (
    <>
      <Schema
        data={{
          "@graph": [
            {
              "@type": "TouristDestination",
              name: city,
              url,
              image: absolute(photo(p)),
              containedInPlace: { "@type": "Country", name: country },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                ["Cheap Trips", "/"],
                ["Destinations", "/destinations"],
                [city, "/destinations/" + slug],
              ].map(([name, path], index) => ({
                "@type": "ListItem",
                position: index + 1,
                name,
                item: absolute(path),
              })),
            },
          ],
        }}
      />
      <div className="guideHero">
        <img src={photo(p)} alt={city + ", " + country} fetchPriority="high" />
        <div>
          <b>
            {country} · {codes.join(" / ")}
          </b>
          <h1>{city}</h1>
        </div>
      </div>
      <div className="guideColumns">
        <div>
          <h2>Best time to visit {city}</h2>
          <p>
            For drier weather, consider {driest.name}. Typical temperatures
            range from {driest.low}°C to {driest.high}°C, with{" "}
            {p.guided
              ? "about " + driest.rain + " wet days"
              : driest.rain + " mm of precipitation"}{" "}
            for the month.{" "}
            {warmest.index !== driest.index && (
              <>
                For warmth, {warmest.name} has an average high of {warmest.high}
                °C.
              </>
            )}
          </p>
          <h3>
            {seasons[0].title} · {seasons[0].period}
          </h3>
          <p>{seasons[0].body}</p>
        </div>
        <aside>
          <b>Six nights from {origin.city}</b>
          <h2>{cad(estimate.total / 2)} CAD</h2>
          <small>Estimated per person · Two adults sharing</small>
          <dl>
            {[
              ["Round-trip flight", estimate.flight],
              ["Accommodation", estimate.stay],
              ["Meals, transport and activities", estimate.spend],
            ].map(([name, amount]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{cad(Number(amount) / 2)}</dd>
              </div>
            ))}
          </dl>
          <small>
            Example for a Tuesday departure in {driest.name} to {p.code}. Costs
            are illustrative and availability is unverified.
          </small>
          <a className="primary" href={"/?destination=" + p.code}>
            Price your trip to {city} →
          </a>
        </aside>
      </div>
      <h2>Monthly weather in {city}</h2>
      <p>
        Typical conditions near {p.code} based on{" "}
        {p.guided
          ? "Open-Meteo historical data from 2023–2025"
          : "WorldClim averages from 1970–2000"}
        .
      </p>
      <table aria-label={"Monthly climate for " + city}>
        <thead>
          <tr>
            <th>Month</th>
            <th>High</th>
            <th>Low</th>
            <th>{p.guided ? "Wet days" : "Precipitation"}</th>
          </tr>
        </thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.name}>
              <th scope="row">{m.name}</th>
              <td>{m.high}°C</td>
              <td>{m.low}°C</td>
              <td>
                {m.rain}
                {!p.guided && " mm"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Things to do in other seasons</h2>
      <div className="guideCards">
        {seasons.slice(1).map((e) => (
          <div key={e.index}>
            <b>{e.period}</b>
            <h3>{e.title}</h3>
            <p>{e.body}</p>
          </div>
        ))}
      </div>
      <p>
        Check local conditions, opening hours and event dates before booking.
      </p>
      <h2>Explore nearby destinations</h2>
      <div className="guideCards">
        {nearby(guide).map((d) => (
          <a key={d.slug} href={"/destinations/" + d.slug}>
            <img loading="lazy" src={photo(d.primary)} alt="" />
            {d.city}, {d.country}
          </a>
        ))}
      </div>
    </>
  );
}
