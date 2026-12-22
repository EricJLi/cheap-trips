// Run manually once per year, outside the request path. Keep free-tier usage below 600 units/min.
import locations from "../app/locations.json" with { type: "json" };
import { writeFile, readFile } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";
const endYear = new Date().getUTCFullYear() - 1;
const startYear = endYear - 2;
const tmp = ".climate-progress-" + endYear + ".json";
const cities = JSON.parse(await readFile(tmp, "utf8").catch(() => "{}"));
const codes = Object.keys(locations).filter((c) => !cities[c]);
for (let i = 0; i < codes.length; i += 6) {
  if (i) await pause(62000);
  const batch = codes.slice(i, i + 6);
  const query = new URLSearchParams({
    latitude: batch.map((c) => locations[c][0]).join(","),
    longitude: batch.map((c) => locations[c][1]).join(","),
    start_date: startYear + "-01-01",
    end_date: endYear + "-12-31",
    daily:
      "temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration",
    timezone: "auto",
  });
  const response = await fetch(
    "https://archive-api.open-meteo.com/v1/archive?" + query,
    { signal: AbortSignal.timeout(45000) },
  );
  if (!response.ok)
    throw Error(response.status + " " + (await response.text()).slice(0, 130));
  const result = await response.json();
  for (const [j, c] of batch.entries()) {
    const { daily, latitude, longitude } = Array.isArray(result)
      ? result[j]
      : result;
    if (
      Math.hypot(latitude - locations[c][0], longitude - locations[c][1]) > 0.5
    )
      throw Error(c + " coordinates");
    cities[c] = Array.from({ length: 12 }, (_, m) => {
      const days = daily.time.flatMap((date, d) =>
        Number(date.slice(5, 7)) === m + 1 ? [d] : [],
      );
      function mean(field, fn = (x) => x) {
        const vals = days.map((d) => daily[field][d]).filter(Number.isFinite);
        if (vals.length < 80) throw Error(c + " missing " + field);
        return +(vals.reduce((sum, x) => sum + fn(x), 0) / vals.length).toFixed(
          2,
        );
      }
      return {
        high: mean("temperature_2m_max"),
        low: mean("temperature_2m_min"),
        wet: mean("precipitation_sum", (x) => (x >= 1 ? 100 : 0)),
        sun: mean("sunshine_duration", (x) => x / 3600),
      };
    });
  }
  await writeFile(tmp, JSON.stringify(cities));
  console.log(batch.join(" "));
}
await writeFile(
  "app/climate.json",
  JSON.stringify({ startYear, endYear, cities }, null, 2) + "\n",
);
