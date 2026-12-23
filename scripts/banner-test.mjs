import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [390, 1400]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(process.env.URL || "http://localhost:3000");
    await page.locator("header[data-season]").waitFor();
    const year = new Date().getUTCFullYear() + 1;
    for (const [airport, month, season] of [
      ["YYZ", "03", "spring"],
      ["YYZ", "06", "summer"],
      ["YYZ", "09", "autumn"],
      ["YYZ", "12", "winter"],
      ["SYD", "12", "summer"],
    ]) {
      await page.getByText("Filters", { exact: true }).click();
      await page.locator("dialog select").first().selectOption(airport);
      await page
        .getByLabel("Earliest departure")
        .fill(year + "-" + month + "-01");
      await page.getByLabel("Latest return").fill(year + "-" + month + "-10");
      await page.getByText("Find trips").click();
      const header = page.locator('header[data-season="' + season + '"]');
      await header.waitFor({ timeout: 5000 });
      const background = await header.evaluate(
        (el) => getComputedStyle(el).backgroundImage,
      );
      assert(background.includes("/banners/" + season + ".webp"), background);
      await page.evaluate(async (name) => {
        const img = new Image();
        img.src = "/banners/" + name + ".webp";
        await img.decode();
      }, season);
      await header.screenshot({
        path: "/tmp/banner-" + width + "-" + season + ".jpg",
      });
    }
    console.log(width, "seasonal banners passed");
    await page.close();
  }
} finally {
  await browser.close();
}
