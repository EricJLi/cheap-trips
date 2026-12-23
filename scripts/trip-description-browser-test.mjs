import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [1400, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 940 } });
    await page.addInitScript(() =>
      Object.defineProperty(globalThis, "LanguageModel", {
        value: undefined,
        configurable: true,
      }),
    );
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let sandboxCalls = 0;
    await page.route("**/api/sandbox**", (route) => {
      sandboxCalls++;
      return route.abort();
    });
    await page.route("**/api/rates", (route) => route.abort());
    await page.route("**/api/weather", (route) => route.abort());
    await page.goto(process.env.URL || "http://127.0.0.1:3000");
    const input = page.getByRole("textbox", { name: "Describe your trip" });
    const review = page.getByRole("button", { name: "Review filters" });
    await input.fill("$900 for two");
    await review.click();
    await page.getByText("Clarify your trip").waitFor();
    assert.equal(
      await page.getByRole("button", { name: "Apply filters" }).count(),
      0,
    );
    await input.fill(
      "7 days from Toronto under $900 CAD per person for two adults",
    );
    await review.click();
    await page.getByText("Review your filters").waitFor();
    assert.match(await page.locator(".trip-proposal").innerText(), /CAD 900/);
    assert.match(
      await page.locator(".trip-proposal").innerText(),
      /6 nights · 2 adult/,
    );
    assert.match(await page.locator(".bar").innerText(), /1,500/);
    await page.getByRole("button", { name: "Apply filters" }).click();
    assert.match(await page.locator(".bar").innerText(), /900/);
    await input.fill("show me live fares");
    await review.click();
    await page.getByText(/Live fares and booking are not enabled/).waitFor();
    assert.equal(sandboxCalls, 0);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    await page.close();
    console.log("Trip description browser flow passed at width", width);
  }
} finally {
  await browser.close();
}
