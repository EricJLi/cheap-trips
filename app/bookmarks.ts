import { airports, places, quote, day } from "./data";
export const rates = { CAD: 1, USD: 0.73, EUR: 0.67, GBP: 0.57 };
export function currencyPreference(): keyof typeof rates {
  const code = localStorage.currency;
  return Object.hasOwn(rates, code) ? code : "CAD";
}
export type Bookmark = {
  id: number;
  code: string;
  start: number;
  nights: number;
  people: number;
  extras: boolean;
  previous: number | null;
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
