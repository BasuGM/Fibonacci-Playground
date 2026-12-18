import { test, expect } from "vitest";
import { fib, ratio, choose, period, zeck, gold, digits } from "../app/math";
import { run } from "../app/methods";
test("exact values and agreement", () => {
  expect([0, 1, 10, 50].map(fib)).toEqual([0n, 1n, 55n, 12586269025n]);
  for (let m = 0; m < 6; m++)
    for (let i = 0; i <= (m ? 50 : 15); i++)
      expect(run(m, i, false).result).toBe(fib(i));
});
test("chapter examples", () => {
  expect(ratio(0)).toBeNull();
  expect(choose(5, 0) + choose(4, 1) + choose(3, 2)).toBe(8);
  expect(period(10)).toHaveLength(60);
  expect(gold).toBeCloseTo(137.507764, 6);
  expect([100, 10000, 1000000].map(digits)).toEqual([21, 2090, 208988]);
  expect(
    zeck(100)
      .map((v) => +!!v)
      .join(""),
  ).toBe("1000010100");
  for (let i = 1; i < 1000; i++)
    expect(zeck(i).reduce((a, b) => a + b)).toBe(i);
});
