import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [1400, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 940 } });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/api/{weather,rates,sandbox}*", (route) =>
      route.abort(),
    );
    await page.goto(process.env.URL || "http://localhost:3081");
    const input = page.getByLabel("Describe your trip");
    const bar = page.locator(".bar");
    const apply = page.getByRole("button", { name: "Apply filters" });
    const submit = async (text) => {
      await input.fill(text);
      await input.press("Enter");
    };
    await page.locator(".card").first().waitFor();
    await submit("$900 for two");
    await page.getByText(/Is that budget per person/).waitFor();
    assert.equal(await apply.count(), 0);
    await submit(
      "solo for five nights leaving Vancouver, no beaches, just hiking under USD 1k per person",
    );
    await apply.waitFor();
    assert.match(await page.locator(".promptReview").innerText(), /USD 1,000/);
    assert.match(await bar.innerText(), /Toronto/);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await apply.click();
    assert.match(await bar.innerText(), /Vancouver/);
    assert.match(await bar.innerText(), /1 adult · 5 nights/);
    assert.equal(
      await page
        .getByRole("button", { name: "Nature", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page.getByText("Exclude Beach ×").click();
    await page.getByRole("button", { name: "All trips", exact: true }).click();
    await submit("under CAD 5 per person");
    await apply.click();
    await page.getByText("No trips fit this budget.").waitFor();
    assert.deepEqual(errors, []);
    console.log("Trip UI passed", width);
    await page.close();
  }
} finally {
  await browser.close();
}
