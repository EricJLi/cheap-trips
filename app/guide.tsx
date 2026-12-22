import { experiences, type Visit } from "./seasons";
export function Guide({ trip }: { trip: Visit }) {
  const entries = experiences(trip);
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
