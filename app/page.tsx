"use client";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Heart,
  PlaneTakeoff,
  Search,
  CalendarDays,
  Wallet,
  Users,
  Map as MapIcon,
  LayoutGrid,
  Globe2,
  X,
  Sun,
  Compass,
  SlidersHorizontal,
  ArrowUpRight,
  Utensils,
  Mountain,
  Landmark,
  Umbrella,
  ChevronDown,
} from "lucide-react";
import { airports, places, quote, day } from "./data";
const World = dynamic(() => import("./map"), { ssr: false });
const rates = { CAD: 1, USD: 0.73, EUR: 0.67, GBP: 0.57 };
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const short = (t: number) =>
  new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const initial = {
  code: "YYZ",
  from: "",
  to: "",
  nights: 6,
  people: 2,
  budget: 1500,
  group: false,
  extras: true,
  ideal: 25,
};
type Trip = ReturnType<typeof quote>;
export default function Home() {
  const [q, set] = useState(initial),
    [draft, edit] = useState(initial),
    [today, date] = useState(""),
    [currency, money] = useState<keyof typeof rates>("CAD");
  const [tags, tag] = useState<string[]>([]),
    [saved, save] = useState<number[]>([]),
    [only, showSaved] = useState(false),
    [map, toggle] = useState(false),
    [sort, order] = useState("Best match");
  const [panel, open] = useState(""),
    [trip, select] = useState<Trip>();
  const dialog = useRef<HTMLDialogElement>(null),
    results = useRef<HTMLElement>(null);
  useEffect(() => {
    const now = Date.now();
    date(iso(now));
    set({ ...initial, from: iso(now + 30 * day), to: iso(now + 43 * day) });
    save(JSON.parse(localStorage.trips || "[]"));
  }, []);
  const rate = rates[currency];
  const price = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
    }).format(n * rate);
  const divisor = q.group ? 1 : q.people;
  const unit = q.group ? "group" : "person";
  const airport = airports.find((a) => a.code === q.code)!;
  function launch(name: string) {
    edit({ ...q, budget: Math.round(q.budget * rate) });
    open(name);
    dialog.current?.showModal();
  }
  function scroll() {
    results.current?.scrollIntoView({ behavior: "smooth" });
  }
  function heart(id: number) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(next);
    localStorage.trips = JSON.stringify(next);
  }
  const start = Date.parse(q.from),
    last = Date.parse(q.to) - day * q.nights;
  const trips: Trip[] = [];
  if (q.from)
    for (const p of places) {
      if (!only && tags.length && !tags.some((x) => p.tags.includes(x)))
        continue;
      if (p.code === q.code || (only && !saved.includes(p.id))) continue;
      let best: Trip | undefined;
      for (let t = start; t <= last; t += day) {
        const a = quote(
          p,
          airport,
          t,
          q.nights,
          q.people,
          q.extras,
          tags,
          q.ideal,
        );
        if (!only && a.total / divisor > q.budget) continue;
        if (
          !best ||
          (sort === "Lowest price"
            ? a.total < best.total
            : sort === "Best weather"
              ? Math.abs(a.temp - q.ideal) < Math.abs(best.temp - q.ideal)
              : a.score > best.score)
        )
          best = a;
      }
      if (best) trips.push(best);
    }
  trips.sort((a, b) =>
    sort === "Lowest price"
      ? a.total - b.total
      : sort === "Best weather"
        ? Math.abs(a.temp - q.ideal) - Math.abs(b.temp - q.ideal)
        : b.score - a.score,
  );
  const view = (t: Trip) => {
    select(t);
    launch("Trip");
  };
  const invalid =
    !draft.from ||
    !draft.to ||
    Date.parse(draft.to) - Date.parse(draft.from) < draft.nights * day ||
    Date.parse(draft.to) - Date.parse(draft.from) > 90 * day;
  const controls = [
    [PlaneTakeoff, "Flying from", airport.city + " (" + airport.code + ")"],
    [
      CalendarDays,
      "Travel dates",
      q.from ? short(start) + " – " + short(Date.parse(q.to)) : "Select dates",
    ],
    [
      Users,
      "Travellers",
      q.people +
        " adult" +
        (q.people === 1 ? "" : "s") +
        " · " +
        q.nights +
        " nights",
    ],
    [Wallet, "Budget", price(q.budget) + " / " + unit],
  ] as const;
  return (
    <>
      <header>
        <nav>
          <strong>
            <span>
              <PlaneTakeoff size={23} />
            </span>
            Cheap Trips
          </strong>
          <div className="actions">
            <button
              onClick={() => {
                showSaved(!only);
                scroll();
              }}
            >
              <Heart size={18} fill={only ? "currentColor" : "none"} />
              {only ? "Explore" : "Saved"} {(!only && saved.length) || ""}
            </button>
            <label className="currency">
              <Globe2 size={17} />
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => money(e.target.value as keyof typeof rates)}
              >
                {Object.keys(rates).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
        </nav>
        <div className="hero">
          <h1>Where can your budget take you?</h1>
          <p>
            Discover trips that fit your budget, your dates and your kind of
            weather.
          </p>
        </div>
        <div className="bar">
          {controls.map(([Icon, label, value]) => (
            <button key={label} onClick={() => launch("Plan your trip")}>
              <Icon size={21} />
              <div>
                <small>{label}</small>
                {value}
              </div>
            </button>
          ))}
          <button
            className="primary"
            onClick={() => {
              showSaved(false);
              scroll();
            }}
          >
            <Search size={20} />
            Search
          </button>
        </div>
      </header>
      <main ref={results}>
        <div className="toolbar">
          <div className="chips">
            {["All trips", "Beach", "Nature", "Culture", "Food"].map((x, i) => {
              const Icon = [Compass, Umbrella, Mountain, Landmark, Utensils][i];
              return (
                <button
                  key={x}
                  aria-pressed={i ? tags.includes(x) : !tags.length}
                  onClick={() =>
                    tag(
                      !i
                        ? []
                        : tags.includes(x)
                          ? tags.filter((y) => y !== x)
                          : [...tags, x],
                    )
                  }
                >
                  <Icon size={17} />
                  {x}
                </button>
              );
            })}
          </div>
          <button onClick={() => launch("Plan your trip")}>
            <SlidersHorizontal size={17} />
            Filters
          </button>
        </div>
        <div className="heading">
          <div>
            <h2>{only ? "Saved destinations" : "Trips within budget"}</h2>
            <p aria-live="polite">
              {trips.length} destinations · Sample prices in {currency} per{" "}
              {unit}
            </p>
          </div>
          <div className="actions">
            <label className="sort">
              <select
                aria-label="Sort results"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                <option>Best match</option>
                <option>Lowest price</option>
                <option>Best weather</option>
              </select>
              <ChevronDown size={16} />
            </label>
            <button className="outline" onClick={() => toggle(!map)}>
              {map ? (
                <>
                  <LayoutGrid size={17} />
                  List
                </>
              ) : (
                <>
                  <MapIcon size={17} />
                  Map
                </>
              )}
            </button>
          </div>
        </div>
        {!trips.length ? (
          <section>
            <h3>
              {only
                ? "Save a destination with the heart on its photo."
                : "No trips fit this budget."}
            </h3>
            <button
              className="primary"
              onClick={() =>
                only ? showSaved(false) : launch("Plan your trip")
              }
            >
              {only ? "Explore trips" : "Adjust search"}
            </button>
          </section>
        ) : map ? (
          <World
            points={trips.map((t) => ({
              ...t,
              label: price(t.total / divisor),
              open: () => view(t),
            }))}
          />
        ) : (
          <div className="grid">
            {trips.map((t) => (
              <article key={t.id}>
                <button className="card" onClick={() => view(t)}>
                  <div
                    className="photo"
                    style={{ backgroundImage: "url(/" + t.id + ".jpg)" }}
                  >
                    <span>
                      <Sun size={16} />
                      {t.temp}°C
                    </span>
                  </div>
                  <div className="line">
                    <h3>{t.city}</h3>
                    <b>{price(t.total / divisor)}</b>
                  </div>
                  <div className="line muted">
                    {t.country} · {short(t.start)} – {short(t.end)}
                    <span>per {unit}</span>
                  </div>
                  <div className="tip">
                    {t.seasonal ? t.event : t.tip}
                    <ArrowUpRight size={17} />
                  </div>
                </button>
                <button
                  className="heart"
                  aria-label={"Save " + t.city}
                  aria-pressed={saved.includes(t.id)}
                  onClick={() => heart(t.id)}
                >
                  <Heart
                    size={19}
                    fill={saved.includes(t.id) ? "#ed624c" : "none"}
                  />
                </button>
              </article>
            ))}
          </div>
        )}
        <footer>
          Illustrative estimates only ·{" "}
          {q.extras
            ? "Flights, rooms, meals, local transport and activities"
            : "Flights and rooms only"}{" "}
          · Monthly highs are approximate. Exchange rates are fixed.
        </footer>
      </main>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} />
        </button>
        {panel === "Trip" && trip ? (
          <>
            <div
              className="photo"
              style={{ backgroundImage: "url(/" + trip.id + ".jpg)" }}
            />
            <section>
              <h2>
                {trip.city}, {trip.country}
              </h2>
              <p>
                {short(trip.start)} – {short(trip.end)} · {q.nights} nights ·{" "}
                {q.people} travelling
              </p>
              <h3>{trip.temp}°C typical high</h3>
              <p>
                {trip.tip}.{" "}
                {trip.temp >= 32
                  ? "Expect midday heat."
                  : trip.temp < 12
                    ? "Pack warm layers."
                    : ""}
              </p>
              <p>
                <b>
                  {new Date(2026, trip.peak - 1, 1).toLocaleString("en", {
                    month: "long",
                  })}{" "}
                  highlight
                </b>{" "}
                · {trip.event}. Timing can vary.
              </p>
              <h3>
                Sample costs per {unit} · {currency}
              </h3>
              {Object.entries({
                ["Return flights · " + q.code + " – " + trip.code]: trip.flight,
                [Math.ceil(q.people / 2) + " room(s)"]: trip.stay,
                ...(q.extras
                  ? { "Food, transport & activities": trip.spend }
                  : {}),
                "Estimated total": trip.total,
              }).map(([k, v]) => (
                <div key={k} className="cost">
                  {k}
                  <b>{price(v / divisor)}</b>
                </div>
              ))}
              <p>
                Simulated fares and room rates. Airport transfers, baggage and
                insurance excluded.
              </p>
              <button className="primary" onClick={() => heart(trip.id)}>
                {saved.includes(trip.id)
                  ? "Remove from saved"
                  : "Save destination"}
              </button>
            </section>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (invalid) return;
              set({ ...draft, budget: draft.budget / rate });
              showSaved(false);
              dialog.current?.close();
              scroll();
            }}
          >
            <h2>Plan your trip</h2>
            <label>
              Flying from
              <select
                value={draft.code}
                onChange={(e) => edit({ ...draft, code: e.target.value })}
              >
                {[...airports]
                  .sort((a, b) => a.city.localeCompare(b.city))
                  .map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.city} ({a.code})
                    </option>
                  ))}
              </select>
            </label>
            <div className="pair">
              {(["from", "to"] as const).map((k) => (
                <label key={k}>
                  {k === "from" ? "Earliest departure" : "Latest return"}
                  <input
                    type="date"
                    required
                    min={today}
                    value={draft[k]}
                    onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <div className="pair">
              {(["nights", "people"] as const).map((k) => (
                <label key={k}>
                  {k === "people" ? "Adults" : "Nights"}
                  <input
                    required
                    type="number"
                    min={1}
                    max={k === "people" ? 12 : 30}
                    value={draft[k] || ""}
                    onChange={(e) => edit({ ...draft, [k]: +e.target.value })}
                  />
                </label>
              ))}
            </div>
            {invalid && (
              <p>Allow enough days for your stay within a 90-day window.</p>
            )}
            <div className="pair">
              <label>
                Budget ({currency})
                <input
                  required
                  type="number"
                  min={1}
                  value={draft.budget || ""}
                  onChange={(e) => edit({ ...draft, budget: +e.target.value })}
                />
              </label>
              <label>
                Applies to
                <select
                  value={+draft.group}
                  onChange={(e) => edit({ ...draft, group: !!+e.target.value })}
                >
                  <option value="0">Per person</option>
                  <option value="1">Whole group</option>
                </select>
              </label>
            </div>
            <label>
              Ideal daytime temperature · {draft.ideal}°C
              <input
                type="range"
                min={0}
                max={38}
                value={draft.ideal}
                onChange={(e) => edit({ ...draft, ideal: +e.target.value })}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.extras}
                onChange={() => edit({ ...draft, extras: !draft.extras })}
              />{" "}
              Include food, local transport and activities
            </label>
            <button disabled={invalid} className="primary">
              Find trips
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
