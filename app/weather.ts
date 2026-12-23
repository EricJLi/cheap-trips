import { localMonth } from "./local-seasons";
import climate from "./climate.json";
import { day } from "./data";
export type Conditions = {
  high: number;
  low: number;
  wet: number;
  sun: number;
};
export type Forecast = Record<
  string,
  Record<string, Conditions & { precipitation: number }>
>;
export type Stay = { code: string; start: number; end: number };
export const archivePeriod = climate.startYear + "–" + climate.endYear;
export function inRange({ start, end }: Stay, now = Date.now()) {
  const today = Math.floor(now / day) * day;
  // Allow local dates one day either side of UTC. Actual coverage is checked below.
  return (
    start >= today - day && end <= today + 16 * day && end - start < 16 * day
  );
}
export function outlook({ code, start, end }: Stay, forecast: Forecast) {
  const months: Conditions[] = climate.cities[code];
  const local: ReturnType<typeof localMonth>[] = [];
  const predictions: Conditions[] = [],
    seasonal: Conditions[] = [];
  for (let t = start; t <= end; t += day) {
    const date = new Date(t);
    const predicted = forecast[code]?.[date.toISOString().slice(0, 10)];
    if (predicted) predictions.push(predicted);
    if (!months) local.push(localMonth(code, date.getUTCMonth()));
    else seasonal.push(months[date.getUTCMonth()]);
  }
  const covered = predictions.length === seasonal.length + local.length;
  if (!covered && local.length) {
    const average = (key: "high" | "low" | "light" | "rain") =>
      local.reduce((sum, row) => sum + row[key], 0) / local.length;
    return {
      covered: false,
      high: Math.round(average("high")),
      low: Math.round(average("low")),
      light: +average("light").toFixed(1),
      rain: Math.round(average("rain")),
    };
  }
  const rows = covered ? predictions : seasonal;
  function mean(key: keyof Conditions) {
    return rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
  }
  return {
    covered,
    high: Math.round(mean("high")),
    low: Math.round(mean("low")),
    wet: Math.round((mean("wet") * rows.length) / 100),
    days: rows.length,
    sun: +mean("sun").toFixed(1),
  };
}
