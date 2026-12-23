import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [390, 1400]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(10000);
    let count = 0;
    await page.route("**/api/rates", (route) =>
      route.fulfill({
        json: {
          date: "2026-12-23",
          rates: { CAD: 1, USD: 0.75, EUR: 0.6, GBP: 0.5, JPY: 100 },
        },
      }),
    );
    await page.route("**/api/sandbox", (route) => {
      const flight = route.request().postDataJSON().kind === "flight";
      const offers = flight
        ? [
            {
              name: "Air Canada",
              amount: 1234.5,
              currency: "CAD",
              departure: "08:15",
              returning: "17:40",
            },
            { name: "Japan Airlines", currency: "JPY", amount: 20000 },
            { name: "Other airline", currency: "AED", amount: 900 },
          ]
        : [
            {
              name: "Grand Hotel and Residences by the Waterfront",
              amount: 147.6,
              currency: "USD",
            },
            { name: "City Suites", amount: null, currency: null },
          ];
      count++;
      return route.fulfill({
        json:
          count <= 2 || count === 4
            ? { offers }
            : count === 3
              ? { offers: [] }
              : { error: "Please wait a minute before retrying." },
      });
    });
    await page.goto(process.env.URL || "http://localhost:3000");
    await page.locator(".heart").first().click();
    await page.locator(".card").first().click();
    const box = page.locator(".availability");
    await box.getByText("Test data").waitFor();
    assert.equal(count, 0);
    await box.getByRole("button", { name: "Check round-trip flights" }).click();
    await box.getByText(/Out 08:15/).waitFor();
    await box.getByRole("button", { name: "Check hotels" }).click();
    await box.getByText("Price unavailable").waitFor();
    assert.match(await box.innerText(), /CAD\s+1,234.50/);
    assert.match(await box.innerText(), /CAD\s+196.80/);
    assert.match(await box.innerText(), /CAD\s+200.00/);
    assert.match(await box.innerText(), /AED\s+900.00/);
    await box.getByText(/Exchange rate unavailable/).waitFor();
    const selector = page.getByLabel("Currency", { exact: true });
    assert.equal(await selector.locator("option").count(), 4);
    for (const [code, expected] of [
      ["USD", /USD\s+147.60/],
      ["GBP", /GBP\s+98.40/],
      ["EUR", /EUR\s+118.08/],
    ]) {
      await page.keyboard.press("Escape");
      await selector.selectOption(code);
      await page.locator(".card").first().click();
      assert.match(await box.innerText(), expected);
      assert.equal(count, 2);
    }
    assert.match(await box.innerText(), /EUR\s+740.70/);
    assert(
      await page
        .locator("dialog")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    );
    await box.screenshot({ path: "/tmp/availability-" + width + ".png" });
    await box.getByRole("button", { name: "Refresh hotels" }).click();
    await box.getByText(/No hotels found/).waitFor();
    await page.keyboard.press("Escape");
    await page.getByText("Saved Trips", { exact: true }).click();
    await page.waitForURL("**/saved");
    await page.locator(".card").first().click();
    await box.getByRole("button", { name: "Check hotels" }).click();
    await box.getByText(/EUR\s+118.08/).waitFor();
    await box.getByRole("button", { name: "Refresh hotels" }).click();
    await box.getByText(/Please wait a minute/).waitFor();
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
