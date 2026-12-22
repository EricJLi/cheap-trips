# Cheap Trips

Explore 30 destinations by total trip cost, available dates, and interests. The prototype runs without API keys. Saved trips stay in the current browser. The saved page records each distinct per-person estimate when visited, keeping timestamps and amounts in CAD per itinerary. Cards show the last change. Opening details does not clear history. Older destination-only bookmarks use a labelled default itinerary. Estimates are deterministic until the underlying data or model changes.

## Development

Use Node 24 and run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

For production checks run `npm run build` and `npm start`. In another terminal run `node smoke.mjs`. Set CHROME to a Chromium executable and URL to a different server if necessary.

## How estimates work

For each eligible destination the app checks all departure dates in a window of up to 90 days. It selects one itinerary using the current sort. Best match rewards affordability, selected interests, seasonal highlights and shorter distances. Interest chips include trips matching any selected interest.

All data is illustrative. Round-trip fares use distance between approximate city coordinates with a simulated Tuesday discount and seasonal premium. Rooms sleep two. Daily expenses cover both travel days. Currency conversions are fixed. Monthly highs interpolate January and July values. Do not use these estimates to book travel.

The map uses [Natural Earth](https://www.naturalearthdata.com/) public-domain land polygons at 1:110m. Small islands may be omitted. See [photo sources](PHOTOS.md).

## Next steps

Validate ranking with travellers. Add historical weather and precipitation, verified seasonal windows, accommodation preferences and crowd data. Evaluate fare and hotel provider coverage, caching terms and costs before integrating live quotes.

## RouteStack sandbox

Set ROUTESTACK_API_KEY and ROUTESTACK_API_SECRET in .env.local using the sandbox pair. Restart the server. Node 24.5+ supports the start command's environment proxy flag. The server route only calls the RouteStack sandbox and rejects production credentials.

In Explore or Saved Trips, open a trip and select a flight or hotel check. These use the selected dates and adult count. Each click authenticates and searches one category. The first results are illustrative, with no guarantee of coverage. No booking or production calls are implemented. Provider rates remain separate from per-person estimates and history until fare and occupancy units are confirmed. The request limit is per server process. Add access controls and shared quota enforcement before public deployment.
