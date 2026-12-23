import assert from "node:assert/strict";
import { parseTripDescription, describeTrip } from "../app/trip-description.ts";
const current = {
  code: "YYZ",
  from: "2027-01-20",
  to: "2027-02-02",
  nights: 6,
  people: 2,
  budget: 1500,
  budgetCurrency: "CAD",
  extras: true,
};
const airports = [
  { code: "YYZ", city: "Toronto" },
  { code: "YTZ", city: "Toronto" },
  { code: "YUL", city: "Montreal" },
];
const today = "2026-12-23";
const parse = (s, model) =>
  parseTripDescription(s, current, airports, today, model);
let p = parse("7 days from Toronto under $900 CAD per person for two adults");
assert.deepEqual(p.issues, []);
assert.equal(p.filters.code, "YYZ");
assert.equal(p.filters.nights, 6);
assert.equal(p.filters.people, 2);
assert.equal(p.filters.budget, 900);
assert.equal(p.filters.budgetCurrency, "CAD");
p = parse("$900 for two");
assert.equal(p.issues.length, 2);
p = parse("USD 1000 total for two adults, beach");
assert.deepEqual(p.issues, []);
assert.equal(p.filters.budget, 500);
assert.equal(p.filters.budgetCurrency, "USD");
assert.deepEqual(p.interests, ["Beach"]);
assert(parse("2027-01-01 to 2027-06-01").issues.length);
assert(parse("show me live fares").issues.length);
assert(parse("2027-02-30 to 2027-03-08").issues.length);
assert(parse("from Atlantis for 7 days").issues.length);
assert(parse("50 nights from Toronto").issues.length);
assert.deepEqual(
  parse("7 days from Toronto under $900 CAD per person", {
    origin: "YUL",
    nights: 1,
  }).filters,
  parse("7 days from Toronto under $900 CAD per person").filters,
);
const unavailable = {
  availability: async () => "unavailable",
  create: async () => {
    throw Error("must not create");
  },
};
assert.equal(
  (
    await describeTrip(
      "7 days from Toronto",
      current,
      airports,
      today,
      unavailable,
    )
  ).source,
  "Built-in text matching",
);
const model = {
  availability: async () => "available",
  create: async () => ({
    prompt: async () =>
      JSON.stringify({
        origin: "YUL",
        from: null,
        to: null,
        nights: 5,
        people: null,
        interests: ["Food"],
      }),
    destroy() {},
  }),
};
p = await describeTrip(
  "Depart Montreal, a short foodie break",
  current,
  airports,
  today,
  model,
);
assert.equal(p.source, "On-device AI");
assert.equal(p.filters.code, "YUL");
assert.deepEqual(p.interests, ["Food"]);
model.create = async () => ({ prompt: async () => "{invalid", destroy() {} });
assert.equal(
  (await describeTrip("7 days from Toronto", current, airports, today, model))
    .source,
  "Built-in text matching",
);
assert.deepEqual(current, {
  code: "YYZ",
  from: "2027-01-20",
  to: "2027-02-02",
  nights: 6,
  people: 2,
  budget: 1500,
  budgetCurrency: "CAD",
  extras: true,
});
console.log("Trip description fixtures passed");
