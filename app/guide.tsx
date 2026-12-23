import { guidePath, photo } from "./destinations/catalog";
import { experiences, type Visit } from "./seasons";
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
      <a className="guideLink" href={guidePath(trip.code)}>
        View monthly weather and trip costs →
      </a>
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
