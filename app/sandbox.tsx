"use client";
import { useState } from "react";
import type { Bookmark } from "./bookmarks";
function Lookup({ kind, item }: { kind: "flight" | "hotel"; item: Bookmark }) {
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  async function check() {
    setBusy(true);
    setLines([]);
    try {
      const { id, code, start, nights, people } = item;
      const r = await fetch("/api/sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, origin: code, start, nights, people }),
      });
      const data = await r.json();
      setLines(
        data.error
          ? [data.error]
          : data.offers?.length
            ? data.offers
            : ["No matching sandbox results."],
      );
    } catch {
      setLines(["Connection failed. Try again."]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button className="outline" disabled={busy} onClick={check}>
        {busy
          ? "Checking…"
          : kind === "flight"
            ? "Check round-trip flights"
            : "Check hotels"}
      </button>
      <div aria-live="polite">
        {lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </div>
  );
}
export function Sandbox({ item }: { item: Bookmark }) {
  return (
    <div className="guide sandbox">
      <h3>RouteStack sandbox</h3>
      <p>
        Test inventory only. These checks leave estimates and price history
        unchanged.
      </p>
      <Lookup item={item} kind="flight" />
      <Lookup item={item} kind="hotel" />
    </div>
  );
}
