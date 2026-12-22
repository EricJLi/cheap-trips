import locations from "../../locations.json";
import type { Forecast } from "../../weather";
const cities = Object.entries(locations);
const params = new URLSearchParams({
  latitude: cities.map(([, pair]) => pair[0]).join(","),
  longitude: cities.map(([, pair]) => pair[1]).join(","),
  daily:
    "temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration",
  timezone: "auto",
  forecast_days: "16",
});
// One shared request for the entire catalogue. Never send a traveller's dates or origin.
export async function GET() {
  try {
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?" + params,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(11000),
      },
    );
    if (!res.ok) throw Error();
    const data = await res.json();
    if (!Array.isArray(data) || data.length !== cities.length) throw Error();
    const forecast: Forecast = {};
    cities.forEach(([code, [lat, lng]], idx) => {
      const { latitude, longitude, daily } = data[idx] ?? {};
      if (
        !Array.isArray(daily?.time) ||
        !(Math.hypot(latitude - lat, longitude - lng) < 0.5)
      )
        return;
      const days: Forecast[string] = {};
      daily.time.forEach((date: string, i: number) => {
        const high = daily.temperature_2m_max?.[i],
          low = daily.temperature_2m_min?.[i],
          rain = daily.precipitation_sum?.[i],
          seconds = daily.sunshine_duration?.[i];
        if (
          [high, low, rain, seconds].every(Number.isFinite) &&
          high >= low &&
          rain >= 0 &&
          seconds >= 0 &&
          seconds <= 86400
        ) {
          days[date] = {
            high,
            low,
            wet: rain >= 1 ? 100 : 0,
            precipitation: rain,
            sun: seconds / 3600,
          };
        }
      });
      if (Object.keys(days).length) forecast[code] = days;
    });
    if (!Object.keys(forecast).length) throw Error();
    return Response.json(forecast, {
      headers: { "Cache-Control": "private, max-age=900" },
    });
  } catch {
    return Response.json({ error: "Forecast unavailable" }, { status: 503 });
  }
}
