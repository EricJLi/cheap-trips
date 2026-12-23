import { ArrowUpRight } from "lucide-react";
import { guidePath, photo } from "./destinations/catalog";
import { experiences, type Visit } from "./seasons";

export function DestinationLink({ code }: { code: string }) {
  return (
    <a
      className="guideLink"
      href={guidePath(code)}
      target="_blank"
      rel="noopener"
      aria-label="View destination guide (opens in a new tab)"
    >
      View destination guide <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
}

export function Guide({ trip }: { trip: Visit & { guided: boolean } }) {
  const entries = experiences(trip);
  if (!entries.length) return null;
  function render(e: (typeof entries)[number]) {
    return (
      <div className="season" key={e.period}>
        <small>{e.period}</small>
        <b>{e.title}</b>
        <p>{e.body}</p>
      </div>
    );
  }
  return (
    <div className="guide">
      <h3>Seasonal experiences</h3>
      {!trip.guided && (
        <p>
          Seasonal suggestions based on local guides and climate. Check access
          and opening hours.
        </p>
      )}
      {entries.filter((e) => e.active).map(render)}
      <details>
        <summary>Explore other seasons</summary>
        {entries.filter((e) => !e.active).map(render)}
      </details>
      <p>
        Typical seasonal windows. Check exact dates and local conditions before
        booking.
      </p>
    </div>
  );
}

export function DestinationPhoto({
  trip,
  eager = false,
  children,
}: {
  trip: { guided: boolean; id: number; code: string };
  eager?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="photo">
      <img
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        src={photo(trip)}
      />
      {children}
    </div>
  );
}
