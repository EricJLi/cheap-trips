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
    assert.equal(await page.getByText("Worldwide", { exact: true }).count(), 0);
    const back = page.getByRole("button", { name: "Back to top" });
    assert.equal(await back.count(), 0);
    const rows = page.locator(".card");
    await rows.first().waitFor();
    assert.equal(await rows.count(), 24);
    await page.locator(".nextTrips").scrollIntoViewIfNeeded();
    await rows.nth(47).waitFor();
    assert.equal(await rows.count(), 48);
    await back.waitFor();
    const box = await back.boundingBox();
    assert(box && box.x > width - 100 && box.y > 800);
    if (width === 390) await page.emulateMedia({ reducedMotion: "reduce" });
    await back.click();
    await page.waitForFunction(() => window.scrollY === 0);
    await back.waitFor({ state: "hidden" });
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
    await rows.filter({ hasText: "Lisbon" }).first().click();
    await page.locator(".weatherMetrics").waitFor();
    assert.equal(await page.locator(".weatherPanel p").count(), 0);
    await page.getByText("Explore other seasons").click();
    assert.equal(await page.locator(".season:visible").count(), 4);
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
    await page.locator(".weatherMetrics").waitFor();
    assert.equal(await page.locator(".weatherPanel p").count(), 0);
    await page.locator(".season").first().waitFor();
    console.log(width, "worldwide passed");
  }
} finally {
  await browser.close();
}
