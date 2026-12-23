"use client";
import { useState } from "react";
import credits from "./credits.json";
import catalog from "../catalog.json";

export default function Photos() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const results = Object.entries(credits).filter(([code, [, author]]) =>
    [code, catalog[code][0], author].join(" ").toLowerCase().includes(needle),
  );
  return (
    <main className="credits">
      <a href="/">← Explore trips</a>
      <h1>Destination photo credits</h1>
      <p>
        These Wikimedia Commons photos show destinations and nearby attractions.
        We resized them for the web and cropped them to fit the cards. Each
        photo retains its original license.
      </p>
      <input
        type="search"
        aria-label="Search photo credits"
        placeholder="City, airport code or photographer"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {!results.length && <p>No matching photo credits.</p>}
      {results.map(([code, [file, author, license, url]]) => (
        <article key={code}>
          <img
            src={"/places/" + code + ".webp"}
            loading="lazy"
            alt=""
            width="104"
            height="76"
          />
          <div>
            <b>
              {catalog[code][0]} ({code})
            </b>
            <div>
              <a
                href={
                  "https://commons.wikimedia.org/wiki/File:" +
                  encodeURIComponent(file)
                }
              >
                {file.replaceAll("_", " ")}
              </a>
            </div>
            {author} · {url ? <a href={url}>{license}</a> : license}
          </div>
        </article>
      ))}
    </main>
  );
}
