"use client";
import { useState } from "react";
import { BedDouble, PlaneTakeoff, RefreshCw } from "lucide-react";
import type { Bookmark } from "./bookmarks";
import { day } from "./data";

type Offer = {
  name: string;
  amount: number | null;
  currency: string | null;
  departure?: string;
  returning?: string;
};
type Result = { offers: Offer[]; error?: string };

function price(offer: Offer) {
  if (!offer.amount || !offer.currency) return "Price unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: offer.currency,
    currencyDisplay: "code",
  }).format(offer.amount);
}

function Lookup({
  kind,
  item,
  destination,
}: {
  kind: "flight" | "hotel";
  item: Bookmark;
  destination: string;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  const flight = kind === "flight";
  const label = flight ? "Round-trip flights" : "Hotels";
  const Icon = flight ? PlaneTakeoff : BedDouble;
  const rooms = Math.ceil(item.people / 2);
  async function check() {
    setBusy(true);
    try {
      const { id, code, start, nights, people } = item;
      const response = await fetch("/api/sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, origin: code, start, nights, people }),
      });
      const data = await response.json();
      if (data.error) setResult({ offers: [], error: data.error });
      else if (response.ok && Array.isArray(data.offers)) setResult(data);
      else throw Error();
    } catch {
      setResult({ offers: [], error: "Couldn’t connect. Please try again." });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="lookup">
      <div className="lookupHead">
        <Icon size={19} aria-hidden="true" />
        <div>
          <b>{label}</b>
          <small>
            {flight
              ? item.code + " ↔ " + destination
              : rooms +
                (rooms === 1 ? " room" : " rooms") +
                " · " +
                item.nights +
                (item.nights === 1 ? " night" : " nights")}
          </small>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={check}
          aria-label={(result ? "Refresh " : "Check ") + label.toLowerCase()}
        >
          {result && !busy && <RefreshCw size={14} aria-hidden="true" />}
          {busy ? "Checking…" : result ? "Refresh" : "Check"}
        </button>
      </div>
      <div role="status">
        {busy ? (
          <small>Checking {label.toLowerCase()}…</small>
        ) : (
          result &&
          (result.error ? (
            <small className="lookupError">{result.error}</small>
          ) : result.offers.length === 0 ? (
            <small>
              No {flight ? "round-trip flights" : "hotels"} found for these
              dates.
            </small>
          ) : (
            <>
              <ul>
                {result.offers.map((offer, i) => (
                  <li key={i}>
                    <div>
                      {offer.name}
                      {offer.departure && offer.returning && (
                        <small>
                          Out {offer.departure} · Back {offer.returning}
                        </small>
                      )}
                    </div>
                    <strong>{price(offer)}</strong>
                  </li>
                ))}
              </ul>
              {result.offers.some((o) => o.amount) && (
                <small>
                  {flight
                    ? "Quoted fares may cover multiple travellers."
                    : "The provider hasn’t specified whether rates are per night or for the full stay."}
                </small>
              )}
            </>
          ))
        )}
      </div>
    </div>
  );
}

export function Availability({
  item,
  destination,
}: {
  item: Bookmark;
  destination: string;
}) {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
  return (
    <div className="availability">
      <div className="availabilityTitle">
        <h3>Check for live data</h3>
        <span>Test data</span>
      </div>
      <p>
        {format.formatRange(item.start, item.start + item.nights * day)} ·{" "}
        {item.people} {item.people === 1 ? "traveller" : "travellers"}
      </p>
      <p>
        Live pricing is off. Sample results won’t change your estimate or saved
        price history.
      </p>
      <Lookup kind="flight" item={item} destination={destination} />
      <Lookup kind="hotel" item={item} destination={destination} />
    </div>
  );
}
