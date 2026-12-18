"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { chapters } from "./shell";
import { Lab } from "./lab";
import {
  Proof,
  proofs,
  Representation,
  Ratio,
  Pascal,
  Nature,
} from "./figures";
import { Challenge } from "./algorithms/view";
import { digits } from "./math";
const titles = [
  "",
  "The golden ratio",
  "Geometry in motion",
  "Written in nature",
  "The golden angle",
  "Hidden connections",
  "Mathematical magic",
  "Infinity that repeats",
  "Another way to count",
  "The scale of growth",
  "Beyond Fibonacci",
  "The algorithm challenge",
  "Unsolved mysteries",
];
export function Mysteries() {
  return (
    <>
      {[
        "Are there infinitely many Fibonacci primes?",
        "Does a Wall–Sun–Sun prime exist?",
        "Are there infinitely many Lucas primes?",
      ].map((v, j) => (
        <details className="row" key={v}>
          <summary>
            0{j + 1}　{v}
          </summary>
          <p>
            {
              [
                "2, 3, 5, 13 and 89 are prime Fibonacci numbers. A prime index alone cannot guarantee primality. F₁₉ = 4181 = 37 × 113. Infinitude remains open.",
                "For a prime p above 5, ask whether p² divides F at index p minus the Legendre symbol (5/p). For p = 7 the index is 8. Seven divides 21 but 49 does not. No example is known.",
                "The Lucas sequence starts with 2 and 1. It includes primes 3, 7, 11 and 29. Whether the list continues forever remains open.",
              ][j]
            }
          </p>
          <a
            href={
              "https://mathworld.wolfram.com/" +
              ["FibonacciPrime", "Wall-Sun-SunPrime", "LucasPrime"][j] +
              ".html"
            }
          >
            Further reading ↗
          </a>
        </details>
      ))}
    </>
  );
}
function Chapter({ j }: { j: number }) {
  const ref = useRef<HTMLElement>(null),
    [ready, set] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([v]) => {
        if (v.isIntersecting) {
          set(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const m = [-1, -1, 0, -1, 1, -1, -1, 3, -1, 5, 4][j];
  return (
    <section
      ref={ref}
      id={chapters[j]}
      className={
        [
          "",
          "",
          "dark",
          "clay",
          "dark",
          "",
          "clay",
          "dark",
          "",
          "clay",
          "",
          "dark",
          "clay",
        ][j]
      }
    >
      <div className="wrap">
        <small>{String(j + 1).padStart(2, "0")} / Fibonacci.</small>
        <h2>
          {titles[j]}
          <span>.</span>
        </h2>
        {j === 4 && <p>What difference can a fraction of a degree make?</p>}
        {j === 9 && (
          <div className="grid sm:grid-cols-3 gap-6">
            {[100, 10000, 1000000].map((n) => (
              <div key={n}>
                <small>F({n.toLocaleString("en-US")})</small>
                <h2>{digits(n).toLocaleString("en-US")}</h2>digits
              </div>
            ))}
          </div>
        )}
        {ready ? (
          m >= 0 ? (
            <Lab m={m} />
          ) : j === 1 ? (
            <Ratio />
          ) : j === 3 ? (
            <Nature />
          ) : j === 5 ? (
            <Pascal />
          ) : j === 6 ? (
            <div className="grid md:grid-cols-2 gap-16">
              {proofs.map((v, i) => (
                <Proof key={v} j={i} />
              ))}
            </div>
          ) : j === 8 ? (
            <Representation />
          ) : j === 11 ? (
            <>
              <Challenge home />
              <Link className="btn" href="/algorithms/">
                Compare methods ↗
              </Link>
            </>
          ) : (
            <Mysteries />
          )
        ) : (
          <div style={{ height: 580 }} />
        )}
      </div>
    </section>
  );
}
export default function Story() {
  return (
    <>
      {chapters.slice(1).map((v, i) => (
        <Chapter key={v} j={i + 1} />
      ))}
      <section className="dark hero">
        <div className="dots" />
        <div className="wrap relative">
          <h2>
            An infinite sequence.
            <br />
            An unfinished story<span>.</span>
          </h2>
          <div className="tools">
            <Link className="btn" href="/explore/">
              Explore ↗
            </Link>
            <Link className="btn" href="/playground/">
              Playground ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
