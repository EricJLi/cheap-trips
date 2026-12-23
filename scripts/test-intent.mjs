import assert from "node:assert/strict";
import { interpret } from "../app/api/interpret/parse.ts";
import { POST } from "../app/api/interpret/route.ts";
const today = "2026-12-23";
function read(text) {
  const result = interpret(text, today, 6, "CAD");
  assert.deepEqual(result.issues, [], text);
  return result;
}
assert.deepEqual(read("solo for five nights leaving Vancouver").patch, {
  people: 1,
  nights: 5,
  code: "YVR",
});
assert.deepEqual(read("USD 1k per person").patch, {
  budget: 1000,
  budgetCurrency: "USD",
});
assert.deepEqual(read("No beaches, just hiking").include, ["Nature"]);
assert.deepEqual(read("No beaches, just hiking").exclude, ["Beach"]);
assert.deepEqual(
  read("5 nights from Vancouver in July, hiking, under $1k each").include,
  ["Nature"],
);
assert.equal(read("two adults under CAD 1.5k total").patch.budget, 750);
assert.equal(read("under $1,000 each").patch.budget, 1000);
assert.equal(read("from YYZ to Japan for a week").destination, "Japan");
assert.equal(read("food in Italy").destination, "Italy");
assert.deepEqual(read("in two weeks for five nights").patch, {
  from: "2027-01-06",
  to: "2027-01-11",
  nights: 5,
});
assert.deepEqual(read("March 2 to 9").patch, {
  from: "2027-03-02",
  to: "2027-03-09",
  nights: 7,
});
assert.deepEqual(read("next month").patch, {
  from: "2027-01-01",
  to: "2027-01-31",
  nights: 6,
});
for (const text of [
  "$900 for two",
  "from Atlantis",
  "2027-02-30",
  "2025-01-01",
  "13 adults",
  "40 nights",
  "2027-01-01 to 2027-05-30",
  "$0",
  "book live fares",
  "hello",
])
  assert.ok(interpret(text, today, 6, "CAD").issues.length, text);
const request = (text) =>
  POST(
    new Request("http://localhost/api/interpret", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, today, currency: "USD", nights: 6 }),
    }),
  );
assert.equal((await request("x".repeat(401))).status, 400);
const original = globalThis.fetch;
const key = process.env.GEMINI_API_KEY;
try {
  process.env.GEMINI_API_KEY = "fixture";
  let output = { origin: "YVR", include: ["Food"], people: 2 };
  globalThis.fetch = async () =>
    Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(output) }] } }],
    });
  const ai = await (
    await request(
      "My partner and I want to eat our way around the world starting in Vancouver",
    )
  ).json();
  assert.equal(ai.source, "Gemini");
  assert.equal(ai.patch.code, "YVR");
  assert.deepEqual(ai.include, ["Food"]);
  output = { include: ["Beach", "Nature"] };
  assert.deepEqual(
    (await (await request("no beaches, just hiking")).json()).include,
    ["Nature"],
  );
  output = { people: 99 };
  assert.ok((await (await request("a getaway")).json()).issues.length);
  output = { budget: 1 };
  assert.equal(
    (await (await request("USD 1k each")).json()).patch.budget,
    1000,
  );
  globalThis.fetch = async () => {
    throw Error("offline");
  };
  assert.equal(
    (await (await request("solo from Vancouver")).json()).patch.code,
    "YVR",
  );
} finally {
  globalThis.fetch = original;
  if (key === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = key;
}
console.log("Trip interpretation and mocked Gemini checks passed");
