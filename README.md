# Cheap Trips

Explore 1,147 airports worldwide by total trip cost, available dates, and interests. The prototype runs without API keys. Saved trips stay in the current browser. The saved page records each distinct per-person estimate when visited, keeping timestamps and amounts in CAD per itinerary. Cards show the last change. Opening details does not clear history. Older destination-only bookmarks use a labelled default itinerary. Estimates are deterministic until the underlying data or model changes.

## Development

Use Node 24 and run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

For production checks run `npm run build` and `npm start`. In another terminal run `node smoke.mjs`. Set CHROME to a Chromium executable and URL to a different server if necessary.

## How estimates work

For each eligible destination the app checks all departure dates in a window of up to 90 days. It selects one itinerary using the current sort. Best match rewards affordability, selected interests, seasonal highlights and shorter distances. Interest chips include trips matching any selected interest.

Travel costs on the cards are illustrative. Round-trip fares use distance between approximate city coordinates with a simulated Tuesday discount and seasonal premium. Rooms sleep two. Daily expenses cover both travel days. Do not use these estimates to book travel.

The map uses [Natural Earth](https://www.naturalearthdata.com/) public-domain land polygons at 1:110m. Small islands may be omitted. See [photo sources](PHOTOS.md).

## Weather and exchange rates

These integrations work without RouteStack credentials. For Node 24.5+ on networks requiring an HTTP proxy, use `NODE_USE_ENV_PROXY=1` during development. The production start script already enables the environment proxy.

- `/api/rates` requests daily CAD reference rates for USD, GBP and EUR from [Frankfurter](https://frankfurter.dev/). Budgets retain their entered currency. Saved prices remain in CAD and both sides of a comparison use the same rate. During an outage, a dated Frankfurter reference snapshot supports approximate conversions.
- `/api/weather` requests 16 days in one batch for the original destinations and on demand in details for other airports from [Open-Meteo](https://open-meteo.com/en/docs) in destination-local time. It uses city locations in `app/locations.json` and never sends user search details. The UI only fetches forecasts for potentially eligible itineraries. A full set of local days from departure through return is required. The two server feeds use hourly revalidation.
- For the original 30 locations with later dates or incomplete forecasts, the app uses three complete calendar years from the [Open-Meteo historical weather API](https://open-meteo.com/en/docs/historical-weather-api). The derived monthly means in `app/climate.json` weight each month by trip days. Wet days use the fraction of days with at least 1 mm of precipitation. The short historical sample illustrates recent patterns and is not a long-term climate normal.
- Weather data © [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), aggregated and converted for display. Check [commercial licensing and usage limits](https://open-meteo.com/en/pricing) before monetizing. The free API is for non-commercial use.
- Refresh the historical file annually with `node --use-env-proxy scripts/climate.mjs`. The script spaces batches to respect usage limits and can resume interrupted runs using a local progress file. Do not run this at build time or on user searches.
- With the app running, run `node scripts/travel-data-test.mjs` to validate all 30 historical series and test complete, incomplete and unavailable API responses in Chromium.

## Next steps

Validate ranking with travellers. Add verified seasonal windows, accommodation preferences and crowd data. Evaluate fare and hotel provider coverage, caching terms and costs before integrating live quotes.

## RouteStack sandbox

Set ROUTESTACK_API_KEY and ROUTESTACK_API_SECRET in .env.local using the sandbox pair. Restart the server. Node 24.5+ supports the start command's environment proxy flag. The server route only calls the RouteStack sandbox and rejects production credentials.

In Explore or Saved Trips, open a trip and select a flight or hotel check. These use the selected dates and adult count. Each click authenticates and searches one category. The first results are illustrative, with no guarantee of coverage. No booking or production calls are implemented. Provider rates remain separate from per-person estimates and history until fare and occupancy units are confirmed. The request limit is per server process. Add access controls and shared quota enforcement before public deployment.

## Worldwide discovery

The unified list loads 24 cards at a time and includes the 30 guided destinations and 1,117 additional airports from [OurAirports](https://ourairports.com/data/) (public domain). Regenerate the snapshot with `python3 scripts/catalog.py /path/to/airports.csv`. Only large airports with scheduled service, a municipality and an IATA code are added. Counts represent airports, so a metro area may appear several times. New entries use airport coordinates and coarse country-based budget assumptions in CAD. The original 30 have editorial guides and interest tags. Other seasonal suggestions use local temperature, precipitation and daylight. They do not verify events or opening hours.

The [RouteStack API specification](https://mcp.routestack.ai/openapi.yaml) gives a single destination in the flight search example and does not document an anywhere search. Discovery runs locally without provider calls for fares. Sandbox checks in details are optional and cannot establish live availability. Run `node scripts/worldwide-test.mjs` against a running build.


The 1,117 additional airports use [WorldClim 2.1](https://www.worldclim.org/data/worldclim21.html) 1970–2000 monthly temperature highs, lows and precipitation (Fick and Hijmans, 2017, doi:10.1002/joc.5086). Run `python3 scripts/normals.py tmax.zip tmin.zip prec.zip` with the respective 10 arc-minute archives, Pillow, SciPy and NumPy. Values are rounded from the nearest valid land cell. The app weights monthly normals by trip dates. Daylight is a mid-month solar approximation. Review data licensing before commercial use. Regenerate card maps with `python3 scripts/atlas.py`.

## Seasonal suggestions

The original 30 guides remain in `app/seasons.ts`. The added airports use four seasonal windows, with southern hemisphere timing reversed for temperate climates. Six destinations have individually written guides in `app/local-seasons.ts`. Elsewhere the app pairs nearby sights with activity prompts and weather guidance. Where coverage is sparse it uses climate-based ideas. Names, operating status, category assignments and accessibility need local confirmation. Distances are approximate straight lines from the airport.

Place names and coordinates come from [English Wikivoyage contributors](https://en.wikivoyage.org/wiki/Wikivoyage:Database_dump) (December 2026 snapshot, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Source article titles are retained in the listing data. The filtered and categorized listing data in `app/seasonal-places.json` is shared under that same license. Country boundaries use public-domain Natural Earth data.

To refresh, download [pages-articles](https://dumps.wikimedia.org/enwikivoyage/latest/enwikivoyage-latest-pages-articles.xml.bz2) and [Natural Earth admin 0 countries](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson). With SciPy and Shapely 2 installed, run the following from the repository root.

```sh
python3 scripts/listings.py enwikivoyage-latest-pages-articles.xml.bz2 > /tmp/points
python3 scripts/seasonal-places.py /tmp/points ne_10m_admin_0_countries.geojson
node scripts/travel-data-test.mjs
```

## Natural-language trip filters

The Describe your trip feature proposes existing filters for explicit user review and never supplies fare or hotel prices. It uses the browser's on-device Prompt API when a compatible English-language model is already available (supported desktop Chrome devices), or built-in text matching on other browsers. It does not download a model automatically or call a paid AI service. If the model is unavailable, times out or produces invalid output, normal text matching remains available. Budget currency and per-person versus total scope must be explicit; dates must fit the existing 90-day search window. Live fares remain disabled. Run `node scripts/trip-description-test.mjs` for fixture-based parsing and fallback checks.
