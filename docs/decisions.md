# Product decisions

These defaults reflect the current product. Update them when a decision changes.

## Costs and saved trips

- Show estimated prices **per person**. Use “round-trip” for flights. Include accommodation and, when selected, meals, local transport and activities.
- Keep budgets in the entered currency. Store price observations in CAD and compare both amounts at the same exchange rate so currency movements alone do not create a price change.
- Keep saved trips in the current browser. Show the latest change on the card and history for that itinerary in its modal. The navigation label stays “Saved Trips”.
- Keep RouteStack sandbox examples separate from estimates and history. Booking and verified live fares are unavailable.

## Discovery

- Use one worldwide list with infinite scroll. Keep the sort dropdown hidden in map view.
- Show Fahrenheit for USD and Celsius for other currencies. Weather is planning context. Keep the temperature filter and group pricing toggle out of the search form.
- Review proposed natural-language filters before applying them. Ask for clarification when budget scope is ambiguous. Let the pricing code calculate totals.
- Open destination guides in a new tab from both trip modals to preserve search state. Group airports serving the same city and distinguish namesakes.
- Describe seasonal windows as typical. Verify event dates and access before claiming availability.

## Operations

Keep core discovery usable without credentials. Prefer free infrastructure. Review quotas, licensing and privacy before enabling paid services or commercial use. Keep optional API keys in server environment variables. See [technical notes](technical-notes.md).
