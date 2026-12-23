"use client";
import {
  WeatherBadge,
  WeatherPanel,
  RateInfo,
  useForecast,
  useExchange,
} from "./travel-data";
import { inRange } from "./weather";
import { Availability } from "./availability";
import { Guide, DestinationPhoto } from "./guide";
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
import { describeTrip, type TripProposal } from "./trip-description";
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
function bannerSeason(departure: string, latitude: number) {
  if (!departure) return undefined;
  const month = new Date(departure).getUTCMonth();
  const quarter = Math.floor(((month + 1) % 12) / 3);
  return ["winter", "spring", "summer", "autumn"][
    (quarter + (latitude < 0 ? 2 : 0)) % 4
  ];
}

export default function Home() {
  const [q, set] = useState(initial),
    [draft, edit] = useState(initial),
    [today, date] = useState(""),
    [currency, money] = useState<Currency>("CAD");
  const sentinel = useRef<HTMLDivElement>(null);
  const [query, search] = useState("");
  const [description, setDescription] = useState("");
  const [proposal, setProposal] = useState<TripProposal>();
  const [interpreting, setInterpreting] = useState(false);
  async function interpretDescription() {
    if (!description.trim() || interpreting || !today) return;
    setInterpreting(true);
    setProposal(undefined);
    try {
      const model = (
        globalThis as typeof globalThis & {
          LanguageModel?: Parameters<typeof describeTrip>[4];
        }
      ).LanguageModel;
      setProposal(
        await describeTrip(description.trim(), q, airports, today, model),
      );
    } finally {
      setInterpreting(false);
    }
  }
  function applyDescription() {
    if (!proposal || proposal.issues.length) return;
    set(proposal.filters);
    if (proposal.interests !== null) tag(proposal.interests);
    search("");
    show(24);
    setProposal(undefined);
    scroll();
  }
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
  }, [q, sort, tags, budgetCAD, airport]);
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
  useEffect(() => show(24), [ranked, needle]);
  useEffect(() => {
    const node = sentinel.current;
    if (!node || map || limit >= trips.length) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting)
          show((count) => Math.min(count + 24, trips.length));
      },
      { rootMargin: "500px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [limit, map, trips.length]);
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
      <header data-season={bannerSeason(q.from, airport.lat)}>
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
        <section className="describe-trip" aria-labelledby="describe-heading">
          <h2 id="describe-heading">Describe your trip</h2>
          <p>
            Turn your travel ideas into search filters. Prices remain estimates.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void interpretDescription();
            }}
          >
            <input
              aria-label="Describe your trip"
              placeholder="7 days from Toronto under $900 CAD per person"
              value={description}
              maxLength={500}
              disabled={interpreting}
              onChange={(e) => {
                setDescription(e.target.value);
                setProposal(undefined);
              }}
            />
            <button
              className="primary"
              disabled={interpreting || !description.trim() || !today}
            >
              {interpreting ? "Interpreting…" : "Review filters"}
            </button>
          </form>
          {proposal && (
            <div className="trip-proposal" aria-live="polite">
              <small>{proposal.source} · No fare lookup or paid AI calls</small>
              {proposal.issues.length ? (
                <>
                  <h3>Clarify your trip</h3>
                  <ul>
                    {proposal.issues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                  <p>Update your description or use the manual filters.</p>
                  <button
                    type="button"
                    onClick={() => launch("Plan your trip")}
                  >
                    Open manual filters
                  </button>
                </>
              ) : (
                <>
                  <h3>Review your filters</h3>
                  <dl>
                    <div>
                      <dt>Flying from</dt>
                      <dd>
                        {
                          airports.find((a) => a.code === proposal.filters.code)
                            ?.city
                        }{" "}
                        ({proposal.filters.code})
                      </dd>
                    </div>
                    <div>
                      <dt>Dates</dt>
                      <dd>
                        {proposal.filters.from} to {proposal.filters.to}
                      </dd>
                    </div>
                    <div>
                      <dt>Duration / travellers</dt>
                      <dd>
                        {proposal.filters.nights} nights ·{" "}
                        {proposal.filters.people} adult(s)
                      </dd>
                    </div>
                    <div>
                      <dt>Budget per person</dt>
                      <dd>
                        {proposal.filters.budgetCurrency}{" "}
                        {proposal.filters.budget.toLocaleString("en-CA", {
                          maximumFractionDigits: 2,
                        })}
                      </dd>
                    </div>
                    <div>
                      <dt>Interests</dt>
                      <dd>
                        {(proposal.interests ?? tags).join(", ") || "All trips"}
                      </dd>
                    </div>
                  </dl>
                  <button
                    className="primary"
                    type="button"
                    onClick={applyDescription}
                  >
                    Apply filters
                  </button>
                </>
              )}
            </div>
          )}
        </section>
        <div className="discovery">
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
        </div>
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
            <h2>Trips within budget</h2>
            <p aria-live="polite">
              {trips.length} destinations · Sample prices in {currency} per
              person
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
            <div className="grid">
              {trips.slice(0, limit).map((t) => (
                <article key={t.id}>
                  <button className="card" onClick={() => view(t)}>
                    <DestinationPhoto trip={t}>
                      <WeatherBadge trip={t} feed={feed} currency={currency} />
                    </DestinationPhoto>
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
            {trips.length > limit && (
              <div ref={sentinel} className="nextTrips" role="status">
                Loading more trips…
              </div>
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
          </a>{" "}
          and{" "}
          <a href="https://www.worldclim.org/data/worldclim21.html">
            WorldClim
          </a>
          {" · "}
          <a href="/photos" target="_blank" rel="noreferrer">
            Photo credits
          </a>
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
            <DestinationPhoto trip={trip} eager />
            <section>
              <h2>
                {trip.city}, {trip.country}
              </h2>
              <p>
                {short(trip.start)} – {short(trip.end)} · {q.nights} nights ·{" "}
                {q.people} travelling
              </p>
              <WeatherPanel trip={trip} feed={feed} currency={currency} />
              <p>{trip.tip}.</p>
              <Guide key={trip.code} trip={trip} />
              <Availability
                currency={currency}
                fx={fx}
                destination={trip.code}
                key={key(bookmark(trip))}
                item={bookmark(trip)}
              />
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
