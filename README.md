# Cheap Trips

**[Live site](https://cheap-trips.vercel.app/)** (Vercel · `main`) · [Browse destination guides](https://cheap-trips.vercel.app/destinations)

Cheap Trips helps you find destinations that fit your dates and budget. Compare per-person costs for round-trip flights, accommodation and daily expenses, then explore local weather and seasonal activities.

Describe a trip in plain English or set filters manually. Browse results on a map or in a list, then save trips and track price changes in your browser.

Prices are estimates. Check current fares and availability before booking.

## Run locally

Use Node.js 24.5 or later. No API keys are required.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To test a production build, run `npm run build` followed by `npm start`.

## Documentation

- [Project guide](AGENTS.md) links to the architecture, design system, decisions and roadmap.
- [Technical notes](docs/technical-notes.md) cover pricing, data sources, licensing, tests and optional Gemini and RouteStack integrations.
- [Photo credits](PHOTOS.md)
