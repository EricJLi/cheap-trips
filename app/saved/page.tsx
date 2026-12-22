"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowLeft, Heart, PlaneTakeoff, X, Search } from "lucide-react";
import {
  type Bookmark,
  estimate,
  key,
  readTrips,
  storeTrips,
  rates,
  currencyPreference,
} from "../bookmarks";

const date = (d: number) =>
  new Date(d).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
function row(item: Bookmark, rate: number) {
  const trip = estimate(item);
  const current = trip.total / item.people;
  const change =
    item.previous === null
      ? 0
      : Math.round(current * rate) - Math.round(item.previous * rate);
  return { item, trip, current, change };
}
export default function Saved() {
  const [items, set] = useState<Bookmark[]>(),
    [currency, money] = useState<keyof typeof rates>("CAD");
  const [search, find] = useState(""),
    [filter, filterBy] = useState("All prices"),
    [sort, sortBy] = useState("Recently saved");
  const [detail, select] = useState<ReturnType<typeof row>>();
  const dialog = useRef<HTMLDialogElement>(null);
  function sync() {
    set(readTrips());
    money(currencyPreference());
  }
  useEffect(() => {
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  const rate = rates[currency];
  const format = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });
  const price = (n: number) => format.format(n * rate);
  function badge({ item, change }: ReturnType<typeof row>) {
    if (item.previous === null)
      return <span className="delta">First estimate</span>;
    if (!change) return <span className="delta">Price unchanged</span>;
    return (
      <span className={"delta " + (change < 0 ? "down" : "up")}>
        {change < 0 ? "↓ Down" : "↑ Up"} {format.format(Math.abs(change))} · was{" "}
        {price(item.previous)}
      </span>
    );
  }
  function view(entry: ReturnType<typeof row>) {
    select(entry);
    dialog.current?.showModal();
    storeTrips(
      readTrips().map((x) =>
        key(x) === key(entry.item) ? { ...x, previous: entry.current } : x,
      ),
    );
  }
  const list = (items || [])
    .map((x) => row(x, rate))
    .filter(
      ({ trip, item, change }) =>
        [trip.city, trip.country, trip.code, item.code]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()) &&
        (filter === "All prices" ||
          (filter === "Price drops"
            ? change < 0
            : filter === "Price increases"
              ? change > 0
              : change === 0 && item.previous !== null)),
    )
    .sort((a, b) =>
      sort === "Lowest price"
        ? a.current - b.current
        : sort === "Highest price"
          ? b.current - a.current
          : sort === "Soonest departure"
            ? a.item.start - b.item.start
            : sort === "Biggest drop"
              ? a.change - b.change
              : 0,
    );
  return (
    <div className="savedPage">
      <nav>
        <strong>
          <span>
            <PlaneTakeoff size={22} />
          </span>
          Cheap Trips
        </strong>
        <a className="navLink" href="/">
          <ArrowLeft size={17} />
          Explore
        </a>
      </nav>
      <main>
        <div className="line">
          <h1>Saved trips</h1>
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
        </div>
        <p>
          Sample prices per person in {currency}. Changes compare the same trip
          with its price when you saved it or last opened its details here.
        </p>
        {!!items?.length && (
          <div className="tools">
            <label>
              <Search size={19} />
              <input
                type="search"
                aria-label="Search saved trips"
                placeholder="City, country or airport"
                value={search}
                onChange={(e) => find(e.target.value)}
              />
            </label>
            <select
              aria-label="Price change"
              value={filter}
              onChange={(e) => filterBy(e.target.value)}
            >
              {[
                "All prices",
                "Price drops",
                "Price increases",
                "Unchanged",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              aria-label="Sort saved trips"
              value={sort}
              onChange={(e) => sortBy(e.target.value)}
            >
              {[
                "Recently saved",
                "Lowest price",
                "Highest price",
                "Soonest departure",
                "Biggest drop",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        )}
        {!items ? (
          <p>Loading trips…</p>
        ) : !items.length ? (
          <section>
            <Heart size={35} />
            <h2>No saved trips yet</h2>
            <p>
              Tap the heart on a trip to keep its dates and track its estimated
              price here.
            </p>
            <a className="primary" href="/">
              Explore trips
            </a>
          </section>
        ) : !list.length ? (
          <section>
            <h3>No matching trips</h3>
            <button
              className="outline"
              onClick={() => {
                find("");
                filterBy("All prices");
              }}
            >
              Clear filters
            </button>
          </section>
        ) : (
          <div className="grid">
            {list.map((entry) => {
              const { item, trip, current } = entry;
              return (
                <article key={key(item)}>
                  <button className="card" onClick={() => view(entry)}>
                    <div
                      className="photo"
                      style={{ backgroundImage: "url(/" + trip.id + ".jpg)" }}
                    >
                      {badge(entry)}
                    </div>
                    <div className="line">
                      <h3>{trip.city}</h3>
                      <b>{price(current)}</b>
                    </div>
                    <div className="muted">
                      {item.code} → {trip.code} · {trip.country} · {item.people}{" "}
                      {item.people === 1 ? "adult" : "adults"}
                    </div>
                    <div className="tip">
                      {date(trip.start)} – {date(trip.end)}
                    </div>
                    {item.legacy && (
                      <small>Earlier bookmark · default itinerary</small>
                    )}
                  </button>
                  <button
                    className="heart"
                    aria-label={"Remove " + trip.city}
                    onClick={() =>
                      set(
                        storeTrips(
                          readTrips().filter((x) => key(x) !== key(item)),
                        ),
                      )
                    }
                  >
                    <Heart size={19} fill="#ed624c" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
        <footer>
          Saved on this browser only. Prices are simulated and refresh when you
          visit this page.
        </footer>
      </main>
      <dialog
        ref={dialog}
        onClose={sync}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {detail && (
          <section>
            <h2>{detail.trip.city}</h2>
            <p>
              {detail.item.code} → {detail.trip.code} ·{" "}
              {date(detail.trip.start)} – {date(detail.trip.end)} ·{" "}
              {detail.item.people} travelling
            </p>
            {badge(detail)}
            <h3>Sample costs per person · {currency}</h3>
            {Object.entries({
              "Return flights": detail.trip.flight,
              ["Stay · " + detail.item.nights + " nights"]: detail.trip.stay,
              ...(detail.item.extras
                ? { "Food, transport & activities": detail.trip.spend }
                : {}),
              "Estimated total": detail.trip.total,
            }).map(([label, n]) => (
              <div className="cost" key={label}>
                {label}
                <b>{price(n / detail.item.people)}</b>
              </div>
            ))}
            <p>
              {detail.trip.temp}°C typical high ·{" "}
              {detail.trip.seasonal ? detail.trip.event : detail.trip.tip}
            </p>
            <p>This estimate will be used for your next price comparison.</p>
            <button className="primary" onClick={() => dialog.current?.close()}>
              Done
            </button>
          </section>
        )}
      </dialog>
    </div>
  );
}
