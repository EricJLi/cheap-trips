"use client";
import { useEffect, useState } from "react";
import { Sun, CloudRain, Thermometer } from "lucide-react";
import { day } from "./data";
import {
  type Currency,
  fallbackRates as fallback,
  formatTemperature,
} from "./bookmarks";
import {
  type Forecast,
  type Stay,
  inRange,
  outlook,
  archivePeriod,
} from "./weather";

type Exchange = {
  date: string;
  rates: typeof fallback & Record<string, number>;
};
function useFeed<T>(url: string, enabled = true) {
  const [data, set] = useState<T>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    const controller = new AbortController();
    async function update() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw Error();
        const next = await response.json();
        if (current) {
          set(next);
          fail(false);
        }
      } catch {
        if (current) {
          set(undefined);
          fail(true);
        }
      }
    }
    update();
    const timer = setInterval(update, 3600000);
    return () => {
      current = false;
      controller.abort();
      clearInterval(timer);
    };
  }, [url, enabled]);
  return { data, failed };
}
export function useExchange() {
  const { data, failed } = useFeed<Exchange>("/api/rates");
  // Keep the selector limited to supported display currencies.
  const sourceRates: Record<string, number> = data?.rates ?? fallback;
  const { CAD, USD, EUR, GBP } = sourceRates;
  return {
    rates: { CAD, USD, EUR, GBP },
    sourceRates,
    asOf: data?.date,
    failed,
  };
}
export function RateInfo({
  fx,
  currency,
}: {
  fx: ReturnType<typeof useExchange>;
  currency: Currency;
}) {
  if (currency === "CAD") return null;
  return (
    <span className="fxNote">
      {fx.asOf ? (
        <>
          <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">
            Frankfurter
          </a>{" "}
          · 1 CAD = {fx.rates[currency].toFixed(4)} {currency} · {fx.asOf}
        </>
      ) : fx.failed ? (
        "Exchange rates unavailable · Approximate conversion using 2026-12-22 rates"
      ) : (
        "Updating exchange rates…"
      )}
    </span>
  );
}
export function useForecast(needed: boolean) {
  return useFeed<Forecast>("/api/weather", needed);
}
type WeatherProps = {
  trip: Stay;
  feed: ReturnType<typeof useForecast>;
  currency: Currency;
};
export function WeatherBadge({ trip, feed, currency }: WeatherProps) {
  const w = outlook(trip, feed.data ?? {});
  if (!w) return null;
  return (
    <span
      title={w.covered ? "Forecast average high" : "Historical average high"}
    >
      <Thermometer size={16} />
      {formatTemperature(w.high, currency)} {w.covered ? "forecast" : "avg"}
    </span>
  );
}
const dayLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});
function DailyForecast({ trip, feed, currency }: WeatherProps) {
  return (
    <details className="dailyForecast" key={trip.code + trip.start}>
      <summary>Daily forecast</summary>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>High / low</th>
            <th>Precip.</th>
            <th>Sun</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 1 + (trip.end - trip.start) / day }, (_, i) => {
            const date = new Date(trip.start + i * day);
            const { high, low, precipitation, sun } =
              feed.data[trip.code][date.toISOString().slice(0, 10)];
            const temp = (n: number) =>
              formatTemperature(Math.round(n), currency);
            return (
              <tr key={i}>
                <th scope="row">{dayLabel.format(date)}</th>
                <td>
                  {temp(high)} / {temp(low)}
                </td>
                <td>
                  {currency === "USD"
                    ? (precipitation / 25.4).toFixed(2) + " in"
                    : precipitation.toFixed(1) + " mm"}
                </td>
                <td>{sun.toFixed(1)} h</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </details>
  );
}
export function WeatherPanel({
  trip,
  feed: batch,
  currency,
}: WeatherProps & { trip: Stay & { guided: boolean } }) {
  const local = useFeed<Forecast>(
    "/api/weather?code=" + trip.code,
    !trip.guided && inRange(trip),
  );
  const feed = trip.guided ? batch : local;
  const w = outlook(trip, feed.data ?? {});
  if (!w) return null;
  const regional = w.light !== undefined;
  const pending = inRange(trip) && !feed.failed && !feed.data;
  return (
    <div className="weatherPanel">
      <div className="line">
        <b>{w.covered ? "Trip forecast" : "Typical weather"}</b>
      </div>
      <div className="weatherMetrics">
        <div>
          <Thermometer size={18} />
          <b>
            {formatTemperature(w.high, currency)} /{" "}
            {formatTemperature(w.low, currency)}
          </b>
          High / low
        </div>
        <div>
          <Sun size={18} />
          <b>{regional ? w.light : w.sun} h</b>
          {regional ? "Daylight" : "Sun per day"}
        </div>
        <div>
          <CloudRain size={18} />
          <b>
            {regional
              ? currency === "USD"
                ? (w.rain / 25.4).toFixed(1) + " in"
                : w.rain + " mm"
              : w.wet + " of " + w.days}
          </b>
          {regional ? "Precip. / month" : "Wet days"}
        </div>
      </div>
      {w.covered && (
        <DailyForecast trip={trip} feed={feed} currency={currency} />
      )}
      <p>
        {w.covered
          ? "Average highs, lows and sunshine for your dates."
          : (pending
              ? "Checking forecast… "
              : inRange(trip)
                ? "Full forecast unavailable. "
                : "") +
            (regional ? "WorldClim 1970–2000" : archivePeriod) +
            " monthly averages weighted by your dates."}{" "}
        {regional
          ? "Approximate daylight and monthly precipitation near the airport."
          : "Wet days have at least 1 mm of precipitation."}
      </p>
    </div>
  );
}
