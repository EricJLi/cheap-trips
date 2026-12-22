import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [390, 1400]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(7000);
    page.on("pageerror", (e) => {
      throw e;
    });
    await page.goto(process.env.URL || "http://localhost:3000");
    await page.locator(".card").first().waitFor();
    await page.getByText("Worldwide", { exact: true }).click();
    const rows = page.locator(".routeRow");
    await rows.first().waitFor();
    assert.equal(await rows.count(), 24);
    await page.locator(".more").click();
    assert.equal(await rows.count(), 48);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator(".outline").click();
    await page.locator(".pin").filter({ hasText: "trips" }).first().click();
    await page.locator(".airportList button").first().waitFor();
    await page.locator(".outline").click();
    await page.getByLabel("Search destinations").fill("Lisbon");
    await rows.filter({ hasText: "LIS" }).first().click();
    await page
      .locator("dialog")
      .getByText(/Weather and seasonal guides/)
      .waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".heart").first().click();
    await page.getByText("Saved Trips", { exact: true }).click();
    await page.locator(".card").filter({ hasText: "Lisbon" }).click();
    await page
      .locator("dialog h2")
      .getByText("Lisbon")
      .or(page.locator("dialog h2").filter({ hasText: "Lisbon" }))
      .first()
      .waitFor();
    console.log(width, "worldwide passed");
  }
} finally {
  await browser.close();
}
