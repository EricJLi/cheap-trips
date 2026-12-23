import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { chromium } from "playwright-core";
import catalog from "../app/catalog.json" with { type: "json" };
import credits from "../app/photos/credits.json" with { type: "json" };

const originals = new Set();
const hashes = new Set();
for (const code of Object.keys(catalog)) {
  const [source, author, license, url] = credits[code];
  assert(source && author && license, code);
  if (license.startsWith("CC BY"))
    assert(url.startsWith("https://creativecommons.org/"), code);
  assert(!originals.has(source), code);
  originals.add(source);
  const file = await readFile(
    new URL("../public/places/" + code + ".webp", import.meta.url),
  );
  assert.equal(file.toString("ascii", 8, 12), "WEBP", code);
  const hash = createHash("sha256").update(file).digest("hex");
  assert(!hashes.has(hash), code);
  hashes.add(hash);
}
console.log(hashes.size, "unique credited photos");
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [390, 1400]) {
    const page = await browser.newPage({ viewport: { width, height: 920 } });
    page.setDefaultTimeout(15000);
    const origin = process.env.URL || "http://localhost:3000";
    await page.goto(origin);
    const photo = page.locator(".card .photo img");
    await photo.first().waitFor();
    assert(
      await photo.evaluateAll((images) =>
        images.some((image) => image.loading === "lazy"),
      ),
    );
    await page.getByLabel("Search destinations").fill("Lisbon");
    const lisbon = page.locator('.card img[src="/places/LIS.webp"]');
    await lisbon.evaluate((image) => image.decode());
    await page.locator(".heart").first().click();
    await lisbon.click();
    await page
      .locator('dialog img[src="/places/LIS.webp"]')
      .evaluate((image) => image.decode());
    await page.keyboard.press("Escape");
    await page.getByText("Saved Trips", { exact: true }).click();
    await page.waitForURL("**/saved");
    await lisbon.evaluate((image) => image.decode());
    await page.goto(new URL("/photos", origin).href);
    await page.getByLabel("Search photo credits").fill("Lisbon");
    await page.getByText("Lisbon (LIS)", { exact: true }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.close();
    console.log(width, "Explore, details, saved and credits passed");
  }
} finally {
  await browser.close();
}
