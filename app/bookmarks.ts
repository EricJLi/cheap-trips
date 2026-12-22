import { airports, places, quote, day } from "./data";
export const fallbackRates = {
  CAD: 1,
  USD: 0.69664,
  EUR: 0.65168,
  GBP: 0.54486,
};
export type Currency = keyof typeof fallbackRates;
export function currencyPreference(): Currency {
  const code = localStorage.currency;
  return Object.hasOwn(fallbackRates, code) ? code : "CAD";
}
export type Bookmark = {
  id: number;
  code: string;
  start: number;
  nights: number;
  people: number;
  extras: boolean;
  previous?: number | null;
  history?: { at: number | null; amount: number }[];
  legacy?: boolean;
};
export const key = (b: Bookmark) =>
  [b.id, b.code, b.start, b.nights, b.people, b.extras].join("/");
export function estimate(b: Bookmark) {
  return quote(
    places.find((p) => p.id === b.id)!,
    airports.find((a) => a.code === b.code)!,
    b.start,
    b.nights,
    b.people,
    b.extras,
    [],
  );
}
export function storeTrips(items: Bookmark[]) {
  localStorage.trips = JSON.stringify(items);
  return items;
}
export function readTrips(): Bookmark[] {
  const data: (Bookmark | number)[] = JSON.parse(localStorage.trips || "[]");
  if (!data.some((x) => typeof x === "number")) return data as Bookmark[];
  return storeTrips(
    data.map((x) =>
      typeof x === "number"
        ? {
            id: x,
            code:
              places.find((p) => p.id === x)?.code === "YYZ" ? "YUL" : "YYZ",
            start: (Math.floor(Date.now() / day) + 30) * day,
            nights: 6,
            people: 2,
            extras: true,
            previous: null,
            legacy: true,
          }
        : x,
    ),
  );
}

// Keep distinct per-person quotes in CAD so changing currency never creates a price event.
export function recordPrices() {
  const items = readTrips();
  let changed = false;
  const next = items.map((item) => {
    const trip = estimate(item);
    const amount = trip.total / item.people;
    const history =
      item.history ??
      (item.previous == null ? [] : [{ at: null, amount: item.previous }]);
    if (item.history && history.at(-1)?.amount === amount) return item;
    changed = true;
    const { previous, ...rest } = item;
    return {
      ...rest,
      history:
        history.at(-1)?.amount === amount
          ? history
          : [...history, { amount, at: Date.now() }],
    };
  });
  return changed ? storeTrips(next) : items;
}

export function formatTemperature(celsius: number, currency: Currency) {
  return currency === "USD"
    ? Math.round((celsius * 9) / 5 + 32) + "°F"
    : celsius + "°C";
}
