"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Lab } from "../lab";
import { Sequence } from "../sequence";
import { Proof, Ratio, Pascal, Representation } from "../figures";
import { Preview } from "./preview";
import { F } from "../math";
const titles = [
  "Sequence Explorer",
  "Golden Ratio",
  "Fibonacci Spiral",
  "Golden Spiral Comparison",
  "Sunflower Simulator",
  "Phyllotaxis",
  "Pascal’s Triangle",
  "Pisano Periods",
  "Zeckendorf Representation",
  "Sum of Squares",
  "Cassini’s Identity",
  "Divisibility Explorer",
  "Growth Comparison",
  "Fibonacci Primes",
  "Custom Sequences",
];
const filters = [
    "All",
    "Numbers",
    "Geometry",
    "Nature",
    "Patterns",
    "Mathematical proofs",
  ],
  cats = [1, 1, 2, 2, 3, 3, 4, 4, 1, 5, 5, 5, 1, 1, 1],
  slugs = titles.map((t) =>
    t.toLowerCase().replaceAll(" ", "-").replace("’", ""),
  );
function Experience({ i }: { i: number }) {
  const [n, set] = useState(11),
    v = F(n);
  let d = 2;
  while (d * d <= v && v % d) d++;
  return i === 0 ? (
    <Sequence />
  ) : i === 1 ? (
    <Ratio />
  ) : i === 6 ? (
    <Pascal />
  ) : i === 8 ? (
    <Representation />
  ) : i >= 9 && i <= 11 ? (
    <Proof j={i - 9} />
  ) : i === 13 ? (
    <>
      <input
        type="range"
        aria-label="Prime index"
        min="2"
        max="40"
        value={n}
        onChange={(e) => set(+e.target.value)}
      />
      <h2>
        F({n}) = {v}
      </h2>
      <p>
        {v === 1
          ? "One is neither prime nor composite."
          : d * d > v
            ? "Prime. No factor up to its square root."
            : "Composite. " + d + " × " + v / d}
      </p>
      <button onClick={() => set(11)}>Reset</button>
    </>
  ) : (
    <Lab
      m={
        (
          { 2: 0, 3: 0, 4: 1, 5: 2, 7: 3, 12: 5, 14: 4 } as Record<
            number,
            number
          >
        )[i]
      }
      comparison={i === 3}
    />
  );
}
export default function Explore() {
  const [f, filter] = useState(0),
    [i, set] = useState(-1);
  useEffect(() => {
    function read() {
      const p = new URLSearchParams(location.search);
      filter(Math.max(0, filters.indexOf(p.get("filter") || "")));
      set(slugs.indexOf(p.get("visual") || ""));
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function open(j: number, k = f) {
    history.pushState(
      null,
      "",
      "?filter=" + filters[k] + (j < 0 ? "" : "&visual=" + slugs[j]),
    );
    filter(k);
    set(j);
    if (j >= 0) {
      sessionStorage.setItem("gallery", String(scrollY));
      scrollTo(0, 0);
    } else
      requestAnimationFrame(() => scrollTo(0, +sessionStorage.gallery || 0));
  }
  return (
    <section className="clay">
      <div className="wrap">
        <small>Explore / 15 experiences</small>
        <h1>
          {i < 0 ? "Explore the patterns" : titles[i]}
          <span>.</span>
        </h1>
        {i < 0 ? (
          <>
            <div className="tools">
              {filters.map((t, j) => (
                <button
                  aria-pressed={f === j}
                  key={t}
                  onClick={() => {
                    sessionStorage.setItem("gallery", "0");
                    open(-1, j);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {titles.map((t, j) =>
                !f || cats[j] === f ? (
                  <button className="tile" key={t} onClick={() => open(j)}>
                    <Preview j={j} />
                    <small>{filters[cats[j]]}</small>
                    <h3>{t} ↗</h3>
                  </button>
                ) : null,
              )}
            </div>
          </>
        ) : (
          <>
            <button onClick={() => open(-1)}>← Gallery</button>
            <Experience i={i} />
            <Link href="/learn/">Learn more ↗</Link>
          </>
        )}
      </div>
    </section>
  );
}
