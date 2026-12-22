import { experiences, type Visit } from "./seasons";
export function Guide({ trip }: { trip: Visit }) {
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

export function cover(trip: { guided: boolean; id: number; code: string }) {
  return trip.guided
    ? { backgroundImage: "url(/" + trip.id + ".jpg)" }
    : {
        backgroundImage: "url(/atlas.svg)",
      };
}
