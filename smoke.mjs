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
    const currency = page.getByLabel("Currency");
    const high = cards.first().locator(".photo span");
    const original = await high.innerText();
    const converted = Math.round(parseInt(original, 10) * 1.8 + 32) + "°F avg";
    await currency.selectOption("USD");
    assert.equal(await high.innerText(), converted);
    const count = await cards.count();
    await cards.first().click();
    await page.locator(".weatherMetrics").getByText(/°F/).waitFor();
    await checkGuide(page);
    await page.getByText("Explore other seasons").click();
    assert.equal(await page.locator(".season:visible").count(), 4);
    await page.keyboard.press("Escape");
    await currency.selectOption("CAD");
    assert.equal(await high.innerText(), original);
    await page.getByText("Beach", { exact: true }).click();
    assert((await cards.count()) < count);
    await page.locator(".heart").first().click();
    await page.locator(".heart").nth(1).click();
    const savedLink = page.getByRole("link", {
      name: "Saved Trips",
      exact: true,
    });
    await savedLink.waitFor();
    await page.evaluate(() => {
      const items = JSON.parse(localStorage.trips);
      items[0].history[0].amount += 75;
      items[1].history[0].amount -= 35;
      localStorage.trips = JSON.stringify(items);
    });
    await savedLink.click();
    await page.waitForURL("**/saved");
    await page.locator(".down").waitFor();
    assert.equal(await cards.count(), 2);
    assert.match(await page.locator(".up").innerText(), /Up .35/);
    assert.match(await page.locator(".down").innerText(), /Down .75/);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.getByLabel("Sort saved trips").selectOption("Lowest price");
    const prices = await page.locator(".card b").allInnerTexts();
    assert(+prices[0].replace(/\D/g, "") <= +prices[1].replace(/\D/g, ""));
    await page.getByLabel("Search saved trips").fill("xyz-no-match");
    await page.getByText("Clear filters").click();
    await page.getByLabel("Price change").selectOption("Price drops");
    assert.equal(await cards.count(), 1);
    await currency.selectOption("USD");
    await cards.first().click();
    await page.locator(".weatherMetrics").getByText(/°F/).waitFor();
    await page.getByText("Estimated total").waitFor();
    await checkGuide(page);
    await page.getByText("Explore other seasons").click();
    assert.equal(await page.locator(".season:visible").count(), 4);
    assert.equal(await page.locator(".observations .line").count(), 2);
    await page.keyboard.press("Escape");
    assert.equal(await cards.count(), 1);
    await currency.selectOption("CAD");
    await page.reload();
    await page.locator(".card .down").waitFor();
    assert.deepEqual(
      await page.evaluate(() =>
        JSON.parse(localStorage.trips).map((t) => t.history.length),
      ),
      [2, 2],
    );
    assert.equal(await page.locator(".up").count(), 1);
    await page.getByText("Explore", { exact: true }).click();
    await cards.first().waitFor();
    const sort = page.getByLabel("Sort results");
    await sort.selectOption("Lowest price");
    await page.locator(".outline").click();
    await page.locator(".pin").first().waitFor();
    assert.equal(await sort.count(), 0);
    await page.locator(".outline").click();
    assert.equal(await sort.inputValue(), "Lowest price");
    await page.getByRole("button", { name: "Filters", exact: true }).click();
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

async function checkGuide(page) {
  const dialog = page.locator("dialog[open]");
  const city = (await dialog.locator("h2").innerText()).split(",")[0];
  const link = dialog.getByRole("link", { name: /View destination guide/ });
  const [guide] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  try {
    await guide.waitForURL("**/destinations/*");
    assert.ok((await guide.locator("h1").innerText()).includes(city));
  } finally {
    await guide.close();
  }
  assert.ok(await dialog.isVisible());
}
