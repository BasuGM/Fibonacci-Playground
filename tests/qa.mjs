import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chromium" });
try {
  const p = await b.newPage({
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  p.setDefaultTimeout(30000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const base = process.env.URL || "http://127.0.0.1:3124/";
  async function visit(path) {
    await p.goto(base + path);
    await p.waitForTimeout(450);
  }
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await visit("");
  await click("Menu");
  await p.keyboard.press("Escape");
  await p.locator('a[href="#sequence"]').first().click();
  await p.locator(".strip button").nth(8).click();
  assert.match(await p.locator("#sequence").innerText(), /8 \+ 13/);
  await click("Reset");
  for (const id of [
    "ratio",
    "geometry",
    "nature",
    "angle",
    "pascal",
    "proofs",
    "periods",
    "representation",
    "growth",
    "sequences",
    "algorithms",
    "mysteries",
  ]) {
    await p.locator("#" + id).scrollIntoViewIfNeeded();
    await p.waitForTimeout(200);
    if (process.env.CAPTURE)
      await p.locator("#" + id).screenshot({ path: "/tmp/ch-" + id + ".png" });
    assert.ok(
      await p.locator("#" + id + " button,#" + id + " summary").count(),
      id,
    );
  }
  await visit("playground/?mode=angle&angle=137");
  await click("Compare angles");
  await click("Share");
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.match(link, /compare=1/);
  await p.goto(link);
  await p.waitForTimeout(500);
  assert.equal(await p.locator(".stage canvas").count(), 2);
  const file = p.waitForEvent("download");
  await click("PNG ↓");
  assert.match((await file).suggestedFilename(), /png$/);
  for (let i = 0; i < 6; i++) {
    await p.locator("select[aria-label=Mode]").selectOption(String(i));
    await p.waitForTimeout(100);
    await click("Reset all");
  }
  await visit("explore/");
  await click("Numbers");
  await p.locator(".tile").first().click();
  await click("← Gallery");
  await visit("algorithms/");
  await click("Switch to Python");
  await click("Next");
  await p.waitForTimeout(800);
  assert.ok(!(await p.locator(".algo+p").first().innerText()).includes("…"));
  await visit("learn/");
  await p.locator("input[type=search]").fill("geometry");
  assert.deepEqual(errors, []);
  console.log("Passed", base);
} finally {
  await b.close();
}
