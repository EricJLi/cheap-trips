"use client";
import {
  WeatherBadge,
  WeatherPanel,
  RateInfo,
  useForecast,
  useExchange,
} from "./travel-data";
import { inRange } from "./weather";
import { Sandbox } from "./sandbox";
import { Guide, cover } from "./guide";
import { experiences } from "./seasons";
import { useMemo, useState, useEffect, useRef } from "react";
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
import {
  type Currency,
  currencyPreference,
  type Bookmark,
  key,
  readTrips,
  storeTrips,
} from "./bookmarks";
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
  budgetCurrency: "CAD" as Currency,
  extras: true,
};
type Trip = ReturnType<typeof quote>;
export default function Home() {
  const [q, set] = useState(initial),
    [draft, edit] = useState(initial),
    [today, date] = useState(""),
    [currency, money] = useState<Currency>("CAD");
  const [worldwide, expand] = useState(false);
  const [query, search] = useState("");
  const [limit, show] = useState(24);
  const [tags, tag] = useState<string[]>([]),
    [saved, save] = useState<Bookmark[]>([]),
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
    function sync() {
      save(readTrips());
      money(currencyPreference());
    }
    sync();
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const fx = useExchange();
  const { rates } = fx;
  const rate = rates[currency];
  const budgetCAD = q.budget / rates[q.budgetCurrency];

  const price = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
    }).format(n * rate);
  const airport = airports.find((a) => a.code === q.code)!;
  function launch(name: string) {
    edit({ ...q, budget: Math.round(budgetCAD * rate) });
    open(name);
    dialog.current?.showModal();
  }
  function scroll() {
    results.current?.scrollIntoView({ behavior: "smooth" });
  }
  function bookmark(t: Trip): Bookmark {
    return {
      id: t.id,
      start: t.start,
      code: q.code,
      people: q.people,
      nights: q.nights,
      extras: q.extras,
      history: [{ at: Date.now(), amount: t.total / q.people }],
    };
  }
  function isSaved(t: Trip) {
    return saved.some((x) => key(x) === key(bookmark(t)));
  }
  function heart(t: Trip) {
    const item = bookmark(t);
    const items = readTrips();
    save(
      storeTrips(
        items.some((x) => key(x) === key(item))
          ? items.filter((x) => key(x) !== key(item))
          : [item, ...items],
      ),
    );
  }
  const ranked = useMemo(() => {
    const start = Date.parse(q.from),
      last = Date.parse(q.to) - day * q.nights;
    const trips: Trip[] = [];
    if (q.from)
      for (const p of places) {
        if (!worldwide && !p.guided) continue;
        if (tags.length && !tags.some((x) => p.tags.includes(x))) continue;
        if (p.code === q.code) continue;
        let best: Trip | undefined;
        for (let t = start; t <= last; t += day) {
          const a = quote(p, airport, t, q.nights, q.people, q.extras, tags);
          if (a.total / q.people > budgetCAD) continue;
          if (
            !best ||
            (sort === "Lowest price"
              ? a.total < best.total
              : a.score > best.score)
          )
            best = a;
        }
        if (best) trips.push(best);
      }
    trips.sort((a, b) =>
      sort === "Lowest price" ? a.total - b.total : b.score - a.score,
    );
    return trips;
  }, [q, sort, tags, worldwide, budgetCAD, airport]);
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const needle = normalize(query.trim());
  const trips = needle
    ? ranked.filter((t) =>
        normalize([t.city, t.country, t.code].join(" ")).includes(needle),
      )
    : ranked;
  const feed = useForecast(trips.some((t) => t.guided && inRange(t)));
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
      q.from
        ? short(Date.parse(q.from)) + " – " + short(Date.parse(q.to))
        : "Select dates",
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
    [Wallet, "Budget", price(budgetCAD) + " / person"],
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
            <a className="navLink" href="/saved">
              <Heart size={18} />
              Saved Trips
            </a>
            <label className="currency">
              <Globe2 size={17} />
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => {
                  localStorage.currency = e.target.value;
                  money(currencyPreference());
                }}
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
          <p>Discover trips that fit your budget, dates and interests.</p>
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
              scroll();
            }}
          >
            <Search size={20} />
            Search
          </button>
        </div>
      </header>
      <main ref={results}>
        <div className="discovery">
          <div className="chips">
            {[false, true].map((all) => (
              <button
                key={String(all)}
                aria-pressed={worldwide === all}
                onClick={() => {
                  expand(all);
                  tag([]);
                  search("");
                  show(24);
                }}
              >
                {all ? "Worldwide" : "Seasonal picks"}
              </button>
            ))}
          </div>
          {worldwide && (
            <input
              type="search"
              aria-label="Search destinations"
              placeholder="City, country or airport code"
              value={query}
              onChange={(e) => {
                search(e.target.value);
                show(24);
              }}
            />
          )}
        </div>
        {worldwide ? (
          <p className="catalogNote">
            Explore {places.length.toLocaleString("en-US")} airports. Estimates
            use distance and daily allowances. Routes and availability are
            unverified. Seasonal picks include weather and local guides.
          </p>
        ) : (
          <div className="toolbar">
            <div className="chips">
              {["All trips", "Beach", "Nature", "Culture", "Food"].map(
                (x, i) => {
                  const Icon = [
                    Compass,
                    Umbrella,
                    Mountain,
                    Landmark,
                    Utensils,
                  ][i];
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
                },
              )}
            </div>
            <button onClick={() => launch("Plan your trip")}>
              <SlidersHorizontal size={17} />
              Filters
            </button>
          </div>
        )}
        <div className="heading">
          <div>
            <h2>Trips within budget</h2>
            <p aria-live="polite">
              {trips.length} {worldwide ? "airports" : "destinations"} · Sample
              prices in {currency} per person
              <RateInfo currency={currency} fx={fx} />
            </p>
          </div>
          <div className="actions">
            {!map && (
              <label className="sort">
                <select
                  aria-label="Sort results"
                  value={sort}
                  onChange={(e) => order(e.target.value)}
                >
                  <option>Best match</option>
                  <option>Lowest price</option>
                </select>
                <ChevronDown size={16} />
              </label>
            )}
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
              {needle
                ? "No matching airports within budget."
                : "No trips fit this budget."}
            </h3>
            <button
              className="primary"
              onClick={() => launch("Plan your trip")}
            >
              Adjust search
            </button>
          </section>
        ) : map ? (
          <World
            points={trips.map((t) => ({
              ...t,
              name: t.city + " (" + t.code + ")",
              label: price(t.total / q.people),
              open: () => view(t),
            }))}
          />
        ) : (
          <>
            <div className={worldwide ? "routes" : "grid"}>
              {trips.slice(0, worldwide ? limit : undefined).map((t) => (
                <article key={t.id}>
                  <button className="card" onClick={() => view(t)}>
                    {worldwide ? (
                      <div className="routeRow">
                        <strong>{t.code}</strong>
                        <div>
                          <h3>{t.city}</h3>
                          <small>
                            {t.country} · {short(t.start)} – {short(t.end)}
                          </small>
                        </div>
                        <div>
                          <b>{price(t.total / q.people)}</b>
                          <small>per person</small>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div
                          className="photo"
                          style={{ backgroundImage: "url(/" + t.id + ".jpg)" }}
                        >
                          <WeatherBadge
                            trip={t}
                            feed={feed}
                            currency={currency}
                          />
                        </div>
                        <div className="line">
                          <h3>{t.city}</h3>
                          <b>{price(t.total / q.people)}</b>
                        </div>
                        <div className="line muted">
                          {t.country} · {short(t.start)} – {short(t.end)}
                          <span>per person</span>
                        </div>
                        <div className="tip">
                          {experiences(t)[0].title}
                          <ArrowUpRight size={17} />
                        </div>
                      </>
                    )}
                  </button>
                  <button
                    className="heart"
                    aria-label={"Save " + t.city}
                    aria-pressed={isSaved(t)}
                    onClick={() => heart(t)}
                  >
                    <Heart size={19} fill={isSaved(t) ? "#ed624c" : "none"} />
                  </button>
                </article>
              ))}
            </div>
            {worldwide && trips.length > limit && (
              <button className="primary more" onClick={() => show(limit + 24)}>
                Show {Math.min(24, trips.length - limit)} more
              </button>
            )}
          </>
        )}
        <footer>
          Illustrative estimates only ·{" "}
          {q.extras
            ? "Flights, rooms, meals, local transport and activities"
            : "Flights and rooms only"}{" "}
          · Weather from{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>
          .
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
              style={cover(trip)}
              data-airport={trip.guided ? undefined : trip.code}
            />
            <section>
              <h2>
                {trip.city}, {trip.country}
              </h2>
              <p>
                {short(trip.start)} – {short(trip.end)} · {q.nights} nights ·{" "}
                {q.people} travelling
              </p>
              <WeatherPanel trip={trip} feed={feed} currency={currency} />
              <p>
                {!trip.guided &&
                  "Weather and seasonal guides are unavailable for this airport. "}
                {trip.tip}.
              </p>
              <Guide key={trip.code} trip={trip} />
              <Sandbox key={key(bookmark(trip))} item={bookmark(trip)} />
              <h3>Sample costs per person · {currency}</h3>
              {Object.entries({
                ["Round-trip flights · " + q.code + " – " + trip.code]:
                  trip.flight,
                [Math.ceil(q.people / 2) + " room(s)"]: trip.stay,
                ...(q.extras
                  ? { "Food, transport & activities": trip.spend }
                  : {}),
                "Estimated total": trip.total,
              }).map(([k, v]) => (
                <div key={k} className="cost">
                  {k}
                  <b>{price(v / q.people)}</b>
                </div>
              ))}
              <p>
                Simulated fares and room rates. Airport transfers, baggage and
                insurance excluded.
              </p>
              <button className="primary" onClick={() => heart(trip)}>
                {isSaved(trip) ? "Remove from saved" : "Save trip"}
              </button>
            </section>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (invalid) return;
              set({ ...draft, budgetCurrency: currency });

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
            <label>
              Budget per person ({currency})
              <input
                required
                type="number"
                min={1}
                value={draft.budget || ""}
                onChange={(e) => edit({ ...draft, budget: +e.target.value })}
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
