"use client";
import {
  WeatherPanel,
  RateInfo,
  useForecast,
  useExchange,
} from "../travel-data";
import { inRange } from "../weather";
import { Availability } from "../availability";
import { Guide, DestinationPhoto, DestinationLink } from "../guide";
import { useEffect, useState, useRef } from "react";
import { ArrowLeft, Heart, PlaneTakeoff, X, Search } from "lucide-react";
import {
  type Bookmark,
  estimate,
  key,
  recordPrices,
  readTrips,
  storeTrips,
  type Currency,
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
  const history = item.history ?? [];
  const prior = history.at(-2)?.amount;
  const change =
    prior === undefined
      ? 0
      : Math.round(current * rate) - Math.round(prior * rate);
  return { item, trip, current, change, history, prior };
}
export default function Saved() {
  const [items, set] = useState<Bookmark[]>(),
    [currency, money] = useState<Currency>("CAD");
  const [search, find] = useState(""),
    [filter, filterBy] = useState("All prices"),
    [sort, sortBy] = useState("Recently saved");
  const [selected, select] = useState<Bookmark>();
  const dialog = useRef<HTMLDialogElement>(null);
  function sync() {
    set(recordPrices());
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
  const fx = useExchange();
  const { rates } = fx;
  const rate = rates[currency];
  const detail = selected ? row(selected, rate) : undefined;
  const feed = useForecast(
    !!detail && detail.trip.guided && inRange(detail.trip),
  );

  const format = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });
  const price = (n: number) => format.format(n * rate);
  function badge({ change, prior }: ReturnType<typeof row>) {
    if (!change) return null;
    return (
      <span className={"delta " + (change < 0 ? "down" : "up")}>
        {change < 0 ? "↓ Down" : "↑ Up"} {format.format(Math.abs(change))}{" "}
        <s>{price(prior!)}</s>
      </span>
    );
  }
  function trend({ history, change }: ReturnType<typeof row>) {
    if (history.length < 2) return null;
    const points = history.map((h) => h.amount);
    const low = Math.min(...points),
      range = Math.max(...points) - low || 1;
    const xy = points.map((n, i) => [
      3 + (i * 114) / (points.length - 1),
      34 - (30 * (n - low)) / range,
    ]);
    return (
      <svg
        aria-hidden="true"
        className="spark"
        viewBox="0 0 120 38"
        style={{ color: change > 0 ? "#b04727" : "#007964" }}
      >
        <polyline
          points={xy.map((p) => p.join(",")).join(" ")}
          stroke="currentColor"
          strokeWidth="2.5"
          fill="none"
          strokeLinejoin="round"
        />
        <circle cx="117" cy={xy.at(-1)![1]} r="3" fill="currentColor" />
      </svg>
    );
  }
  function view(entry: ReturnType<typeof row>) {
    select(entry.item);
    dialog.current?.showModal();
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
              : change === 0)),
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
          Sample prices in {currency} per person · Changes show the latest move.
          <RateInfo currency={currency} fx={fx} />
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
                    <DestinationPhoto trip={trip} />
                    <div className="inset">
                      <div className="line">
                        <h3>{trip.city}</h3>
                        <span className="route">
                          {item.code} → {trip.code}
                        </span>
                      </div>
                      <div className="muted">
                        {date(trip.start)} – {date(trip.end)}
                      </div>
                      <div className="muted">
                        {trip.country} · {item.nights} nights · {item.people}{" "}
                        {item.people === 1 ? "adult" : "adults"}
                      </div>
                      {item.legacy && (
                        <small>Earlier bookmark · default itinerary</small>
                      )}
                      <div className="fare">
                        <div>
                          <b>{price(current)}</b> <span>per person</span>
                          {badge(entry)}
                        </div>
                        {trend(entry)}
                      </div>
                      <div className="historyLink">
                        Price history{" "}
                        <span>
                          {entry.history.length}{" "}
                          {entry.history.length === 1 ? "price" : "prices"}{" "}
                          &nbsp; →
                        </span>
                      </div>
                    </div>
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
          visit this page. Weather from{" "}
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
            <DestinationLink code={detail.trip.code} />
            <div className="historyPanel">
              <div className="line">
                <h3>Price history</h3>
                <b>{price(detail.current)}</b>
              </div>
              {badge(detail)}
              {trend(detail)}
              <div className="observations">
                {detail.history
                  .slice()
                  .reverse()
                  .map(({ at, amount }, i) => (
                    <div key={i} className="line">
                      <span>
                        {at === null
                          ? "Earlier estimate"
                          : new Date(at).toLocaleString("en-CA", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                      </span>
                      <b>{price(amount)}</b>
                    </div>
                  ))}
              </div>
              {detail.history.length === 1 && (
                <p>
                  Tracking started. New prices will appear here when the
                  estimate changes.
                </p>
              )}
            </div>
            <Availability
              currency={currency}
              fx={fx}
              destination={detail.trip.code}
              key={key(detail.item)}
              item={detail.item}
            />
            <h3>Sample costs per person · {currency}</h3>
            {Object.entries({
              "Round-trip flights": detail.trip.flight,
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
            <WeatherPanel trip={detail.trip} currency={currency} feed={feed} />
            <Guide key={detail.trip.code} trip={detail.trip} />

            <button className="primary" onClick={() => dialog.current?.close()}>
              Done
            </button>
          </section>
        )}
      </dialog>
    </div>
  );
}
