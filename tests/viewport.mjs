import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chromium" });
try {
  const page = await b.newPage({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [1280, 720],
    [1440, 800],
    [1024, 650],
    [768, 1024],
    [390, 750],
    [360, 640],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of [
      "playground/",
      "",
      "learn/",
      "algorithms/",
      "explore/",
    ]) {
      await page.goto(process.env.URL + route);
      await page.waitForTimeout(200);
      if (!route) {
        for (const id of [
          "geometry",
          "angle",
          "growth",
          "proofs",
          "pascal",
          "nature",
          "sequences",
        ]) {
          await page.locator("#" + id).scrollIntoViewIfNeeded();
          await page.waitForTimeout(90);
        }
      }
      const metrics = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        ...Array.from(
          document.querySelectorAll(".workspace > div:first-child"),
          (e) => Math.round(e.getBoundingClientRect().height),
        ),
      ]);
      console.log(width, route, metrics);
      if (width === 1280 && route === "playground/")
        await page.screenshot({ path: "/tmp/fit.png" });
      assert.equal(metrics[0], width);
      if (width > 960 || width <= 420)
        assert(metrics.slice(1).every((h) => h <= height - 92));
    }
  }
} finally {
  await b.close();
}
