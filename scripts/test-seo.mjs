import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const host = process.env.URL || "http://localhost:3000";
const canonical = process.env.SITE_URL || "https://cheap-trips.vercel.app";
const read = async (path) => {
  const response = await fetch(host + path);
  assert.equal(response.status, 200, path);
  return response.text();
};
assert.ok((await read("/robots.txt")).includes(canonical + "/sitemap.xml"));
const urls = Array.from(
  (await read("/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g),
  (m) => m[1],
);
assert.equal(new Set(urls).size, urls.length);
assert.ok(urls.length > 1000);
const directory = await read("/destinations");
for (const url of urls) {
  assert.ok(url.startsWith(canonical + "/"));
  const path = new URL(url).pathname;
  if (path !== "/" && path !== "/destinations") {
    assert.match(path, /^\/destinations\/[a-z0-9-]+$/);
    assert.ok(directory.includes('href="' + path + '"'), path);
  }
}
assert.equal(
  (await fetch(host + "/destinations/missing-place-zz")).status,
  404,
);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const path of [
    "/",
    "/destinations",
    "/destinations/cancun",
    "/destinations/lisbon",
    "/destinations/london",
    "/destinations/portland-maine",
  ]) {
    await page.goto(host + path);
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      canonical + path,
    );
    assert.ok(
      await page.locator("meta[name=description]").getAttribute("content"),
    );
    assert.ok(
      (
        await page.locator('meta[property="og:image"]').getAttribute("content")
      ).startsWith(canonical + "/"),
    );
    if (path.startsWith("/destinations/")) {
      assert.equal(await page.locator("tbody tr").count(), 12);
      assert.equal(
        JSON.parse(
          await page
            .locator('script[type="application/ld+json"]')
            .textContent(),
        )["@graph"][0]["@type"],
        "TouristDestination",
      );
      assert.doesNotMatch(
        await page.locator("main").innerText(),
        /NaN|undefined/,
      );
    }
    for (const width of [390, 919, 1400]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width,
      );
      if (path === "/destinations/cancun" && width === 390)
        await page.screenshot({ path: "/tmp/seo-guide.png" });
    }
  }
  console.log(urls.length, "unique URLs and server-rendered guides passed");
} finally {
  await browser.close();
}
