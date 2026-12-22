import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [1400, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 940 } });
    page.setDefaultTimeout(5000);
    page.on("pageerror", (error) => {
      throw error;
    });
    await page.goto(process.env.URL || "http://localhost:3000");
    const cards = page.locator(".card");
    await cards.first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "/tmp/trips" + width + ".jpg" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const count = await cards.count();
    await page.getByText("Beach", { exact: true }).click();
    assert((await cards.count()) < count);
    await page.locator(".heart").first().click();
    await page.getByText(/Saved 1/).click();
    assert.equal(await cards.count(), 1);
    await cards.first().click();
    await page.getByText("Estimated total").waitFor();
    await page.keyboard.press("Escape");
    await page.getByText(/Explore/).click();
    await page.locator(".outline").click();
    await page.locator(".pin").first().waitFor();
    await page.locator(".outline").click();
    await page.getByText("Filters").click();
    assert.equal(await page.getByText("Whole group").count(), 0);
    assert.match(await cards.first().innerText(), /per person/);
    assert.equal(await page.locator("input[type=range]").count(), 0);
    assert.equal(await page.getByText("Best weather").count(), 0);
    assert.match(await cards.first().innerText(), /°C/);
    await page.getByLabel("Budget per person (CAD)").fill("5");
    await page.getByText("Find trips").click();
    await page.getByText("No trips fit this budget.").waitFor();
    console.log(width, count, "passed");
  }
} finally {
  await browser.close();
}
