import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import climate from "../app/climate.json" with { type: "json" };
import { places } from "../app/data.ts";
import { localGuides, localMonth } from "../app/local-seasons.ts";
for (const place of places.filter((p) => !p.guided)) {
  const guides = localGuides(place.code);
  const parts = guides.map((entry) => entry.split("\n"));
  assert(
    parts.every(([title, body]) => title && body),
    place.code,
  );
  assert.equal(
    new Set(parts.map(([title]) => title.toLowerCase())).size,
    4,
    place.code,
  );
  assert.equal(
    new Set(parts.map(([, body]) => body.split(". ")[0])).size,
    4,
    place.code,
  );
  for (let m = 0; m < 12; m++) {
    const { high, low, rain, light } = localMonth(place.code, m);
    assert(high >= low && rain >= 0 && light >= 0 && light <= 24, place.code);
  }
}
const url = process.env.URL || "http://localhost:3000";
const day = 86400000;
const iso = (n) => new Date(Date.now() + n * day).toISOString().slice(0, 10);
assert.equal(new Set(places.map((p) => p.code)).size, places.length);
assert.equal(new Set(places.map((p) => p.id)).size, places.length);
const all = places.filter((p) => p.guided).map((p) => p.code);
assert.equal(Object.keys(climate.cities).length, all.length);
for (const code of all) {
  const entries = climate.cities[code];
  assert.equal(entries.length, 12);
  for (const m of entries) {
    assert(
      m.low <= m.high &&
        m.sun >= 0 &&
        m.sun <= 24 &&
        m.wet >= 0 &&
        m.wet <= 100,
    );
  }
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const mode of ["full", "partial", "offline"]) {
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 },
    });
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => {
      throw e;
    });
    const offline = mode === "offline";
    const mock = (json) => (route) =>
      route.fulfill({
        status: offline ? 503 : 200,
        json: offline ? { error: "offline" } : json,
      });
    await page.route(
      "**/api/rates",
      mock({ date: iso(0), rates: { CAD: 1, USD: 0.8, EUR: 0.62, GBP: 0.56 } }),
    );
    const days = Object.fromEntries(
      Array.from({ length: mode === "full" ? 7 : 6 }, (_, i) => [
        iso(i + 2),
        {
          high: 25,
          low: 15,
          wet: i < 2 ? 100 : 0,
          precipitation: i < 2 ? 2 : 0,
          sun: 6.5,
        },
      ]),
    );
    await page.route(
      "**/api/weather",
      mock(Object.fromEntries(all.map((code) => [code, days]))),
    );
    await page.goto(url);
    const card = page.locator(".card").first();
    await card.waitFor();
    const currency = page.getByLabel("Currency");
    await currency.selectOption("USD");
    await page
      .locator(".fxNote")
      .filter({ hasText: offline ? /Approximate conversion/ : /Frankfurter/ })
      .waitFor();
    if (!offline) assert.match(await page.locator(".bar").innerText(), /1,200/);
    await page.getByText("Filters").click();
    await page.getByLabel("Earliest departure").fill(iso(2));
    await page.getByLabel("Latest return").fill(iso(8));
    await page.getByLabel("Budget per person (USD)").fill("3000");
    await page.getByText("Find trips").click();
    if (mode === "full") await card.getByText("77°F forecast").waitFor();
    await card.click();
    const panel = page.locator(".weatherPanel");
    if (mode === "full") {
      await panel.getByText("Trip forecast").waitFor();
      const summary = await panel.innerText();
      assert.match(summary, /77°F \/ 59°F/);
      assert.match(summary, /2 of 7/);
      assert.match(summary, /6.5 h/);
      await page.getByText("Daily forecast").click();
      assert.equal(await page.locator(".dailyForecast tbody tr").count(), 7);
      assert.match(
        await page.locator(".dailyForecast tbody").innerText(),
        /0.08 in/,
      );
    } else {
      await panel.getByText(/Full forecast unavailable/).waitFor();
      assert.match(await panel.innerText(), /Typical weather/);
    }
    assert(
      await page
        .locator("dialog")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    );
    await page.keyboard.press("Escape");
    await page.locator(".heart").first().click();
    await page.getByText("Saved Trips", { exact: true }).click();
    await page.waitForURL("**/saved");
    await card.click();
    await panel
      .getByText(
        mode === "full" ? "Trip forecast" : /Full forecast unavailable/,
      )
      .waitFor();
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.trips)[0].history.length,
      ),
      1,
    );
    console.log(mode, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
