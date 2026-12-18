import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chromium" });
const p = await browser.newPage();
p.on("pageerror", (e) => console.error(e.message));
for (const r of process.argv.slice(2))
  for (const width of [800, 390, 1440, 360, 768, 1024]) {
    await p.setViewportSize({ width, height: width === 800 ? 600 : 900 });
    await p.goto(
      (process.env.URL || "http://127.0.0.1:3123/") +
        (r === "home" ? "" : r + "/"),
    );
    await p.waitForTimeout(500);
    console.log(
      r,
      width,
      await p.evaluate(() => [
        document.body.scrollWidth,
        document.body.innerText.slice(0, 45),
      ]),
    );
    await p.screenshot({ path: "/tmp/" + r + width + ".png" });
  }
await browser.close();
