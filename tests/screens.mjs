import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chromium" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  for (const [name, height] of Object.entries({
    hero: 1030,
    explore: 970,
    playground: 1070,
    algorithms: 1250,
    learn: 1040,
  })) {
    await page.setViewportSize({ width: 1440, height });
    await page.goto(process.env.URL + (name === "hero" ? "" : name + "/"), {
      waitUntil: "networkidle",
    });
    await page.evaluate(() => document.fonts.ready);
    if (name === "algorithms")
      await page.locator("input[type=range]").nth(1).press("End");
    await page.evaluate(() => document.activeElement?.blur());
    await page.waitForTimeout(350);
    await page.screenshot({ path: "docs/images/" + name + ".png" });
  }
} finally {
  await browser.close();
}
