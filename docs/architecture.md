# Architecture

Paths are relative to the repository root. Start with the row that matches the change.

| Area | Entry points | Responsibility |
| --- | --- | --- |
| Explore | `app/page.tsx`, `app/explore.tsx` | Server metadata, then client search state, filters, ranking and infinite scroll |
| Trip estimates | `app/data.ts` | Builds places and airports, calculates group costs and scores in `quote()` |
| Map | `app/map.tsx` | Leaflet view of filtered results |
| Plain English | `app/trip-prompt.tsx`, `app/api/interpret/` | Review UI, POST handler, parser, interest classifier and optional Gemini extraction |
| Saved trips | `app/bookmarks.ts`, `app/saved/page.tsx` | Browser storage, itinerary identity, price history, filtering and sorting |
| Weather and currency | `app/travel-data.tsx`, `app/weather.ts`, `app/api/weather/`, `app/api/rates/` | Client feeds, forecast coverage, climate fallback and exchange rates |
| Provider checks | `app/availability.tsx`, `app/api/sandbox/route.ts` | On-demand RouteStack sandbox requests |
| Photos and activities | `app/guide.tsx`, `app/seasons.ts`, `app/local-seasons.ts` | Shared trip details, seasonal windows and climate-based suggestions |
| Destination pages | `app/destinations/catalog.ts`, `app/destinations/page.tsx`, `app/destinations/[slug]/page.tsx` | Airport grouping, directory and server-rendered guides |
| Search visibility | `app/seo.tsx`, `app/sitemap.ts`, `app/robots.ts` | Canonical URLs, social cards, structured data and discovery |
| Shared UI | `app/layout.tsx`, `app/style.css`, `app/destinations/guides.css` | Fonts, global styles and guide-specific layout |

## Follow a search

1. Manual filters or a reviewed text proposal update Explore state. The interpreter returns proposed changes and validation issues.
2. Explore converts the budget to CAD, evaluates eligible departure dates and selects one itinerary per airport. Divide the group total by the adult count before comparing with the budget.
3. The list and map share the filtered results. Bookmarks save itinerary details locally. Destination links use `guidePath(code)` because multiple airports can share a guide.

## Large data

Look at the consumer first. Airport rows live in `app/catalog.json`, weather in `app/{locations,climate,normals}.json`, activities in `app/seasonal-places.json` and credits in `app/photos/credits.json`. Use one airport code to inspect records. See [technical notes](technical-notes.md) for regeneration and licensing.

## Focused checks

Run `node --import tsx scripts/test-intent.mjs` without a server for parser and mocked Gemini tests. For browser checks, start the app, set `URL=http://localhost:3000` in the test shell and run the relevant script with Node. Set `CHROME` if Chromium is outside `/usr/bin/chromium`.

| Change | Script |
| --- | --- |
| Explore, saved trips or modal links | `smoke.mjs` |
| Text filters | `scripts/test-intent-ui.mjs` |
| Destination pages and metadata | `scripts/test-seo.mjs` against a production build |
| Weather, exchange rates or provider results | `scripts/travel-data-test.mjs`, `scripts/availability-test.mjs` |
| Catalog, imagery or banners | `scripts/worldwide-test.mjs`, `scripts/photo-test.mjs`, `scripts/banner-test.mjs` |
