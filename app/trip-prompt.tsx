import { useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import type { Currency } from "./bookmarks";
import type { interpret } from "./api/interpret/parse";
type Proposal = ReturnType<typeof interpret> & { source: string };
export default function TripPrompt({
  today,
  nights,
  currency,
  windowDays,
  apply,
}: {
  today: string;
  nights: number;
  currency: Currency;
  windowDays: number;
  apply: (p: Proposal) => void;
}) {
  const [text, write] = useState("");
  const [proposal, review] = useState<Proposal>();
  const [busy, loading] = useState(false);
  const [error, warn] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy || !today) return;
    loading(true);
    review(undefined);
    warn("");
    try {
      const response = await fetch("/api/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, today, nights, currency }),
        signal: AbortSignal.timeout(12000),
      });
      if (response.status === 429) {
        warn("Please wait a minute before trying again.");
        return;
      }
      if (!response.ok) throw Error();
      const result: Proposal = await response.json();
      if (result.issues.length) warn(result.issues.join(" "));
      else if (!result.patch.from && result.patch.nights > windowDays)
        warn(
          "Include a travel month or a wider date range for this longer stay.",
        );
      else review(result);
    } catch {
      warn("Couldn’t read your trip. Try again or use the manual filters.");
    } finally {
      loading(false);
    }
  }
  const p = proposal?.patch;
  return (
    <section className="promptBox">
      <form onSubmit={submit}>
        <label htmlFor="trip-idea">
          <Sparkles size={19} />
          Describe your trip
        </label>
        <div className="promptRow">
          <input
            id="trip-idea"
            placeholder="Hiking from YVR in July under $1k"
            maxLength={400}
            value={text}
            disabled={busy}
            onChange={(e) => {
              write(e.target.value);
              review(undefined);
              warn("");
            }}
          />
          <button className="primary" disabled={!text.trim() || busy || !today}>
            {busy ? "Reading…" : "Review filters"}
            <ArrowRight size={16} />
          </button>
        </div>
        <small>
          Use {currency} or specify a currency. Gemini may process your text.
          Omit personal details.
        </small>
      </form>
      <div aria-live="polite">
        {error && <p>{error}</p>}
        {proposal && (
          <div className="promptReview">
            <small>
              {proposal.source} · Review changes
              {proposal.include.length || proposal.exclude.length
                ? " · Replaces current interests"
                : ""}
            </small>
            <ul>
              {p.code && <li>From {p.code}</li>}
              {proposal.destination && <li>To {proposal.destination}</li>}
              {p.from && (
                <li>
                  {p.from} – {p.to}
                </li>
              )}
              {p.nights && <li>{p.nights} nights</li>}
              {p.people && (
                <li>
                  {p.people} {p.people === 1 ? "adult" : "adults"}
                </li>
              )}
              {p.budget && (
                <li>
                  {p.budgetCurrency}{" "}
                  {p.budget.toLocaleString("en-CA", {
                    maximumFractionDigits: 2,
                  })}{" "}
                  per person
                </li>
              )}
              {proposal.include.map((t) => (
                <li key={t}>{t}</li>
              ))}
              {proposal.exclude.map((t) => (
                <li key={t}>Exclude {t}</li>
              ))}
            </ul>
            <button
              className="primary"
              onClick={() => {
                apply(proposal);
                review(undefined);
                write("");
              }}
            >
              Apply filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
