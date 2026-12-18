"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Formula, credits, photos, Pascal } from "../figures";
import { Sequence } from "../sequence";
import { Mysteries } from "../story";
const topics = [
  "Fundamentals",
  "Foundations",
  "Geometry",
  "Nature",
  "Number theory",
  "Computer science",
  "References",
];
const texts = [
  [
    "Rhythm before rabbits",
    "In Indian studies of poetic metre, Virahanka and later Hemachandra counted patterns of short and long syllables. A line of length n ends in a short beat or a double beat. Removing it leaves length n−1 or n−2. The two counts add.",
    "Leonardo of Pisa presented a rabbit problem in Liber Abaci (1202). With idealized reproduction and no deaths, the previous population survives and pairs old enough to breed contribute the population from two months earlier.",
  ],
  [
    "Why the ratio appears",
    "Try a solution rⁿ. Substitution gives r² = r + 1. Both roots satisfy the recurrence. Combining their powers to match zero and one gives Binet’s formula. The negative root has magnitude below one, so its contribution fades.",
    "Induction proves a statement for all indices by checking the starting case and showing how one case implies the next. For the square sum start with 1. Add Fₙ₊₁² to FₙFₙ₊₁ and factor to obtain Fₙ₊₁Fₙ₊₂.",
    "For consecutive sums write Fₖ = Fₖ₊₂ − Fₖ₊₁. Interior terms cancel, leaving Fₙ₊₂ − 1.",
    "The matrix Q below advances the pair (Fₙ, Fₙ₋₁). Its nth power has rows (Fₙ₊₁, Fₙ) and (Fₙ, Fₙ₋₁). Taking determinants gives Cassini’s identity because det Q = −1.",
    "Multiplying powers gives Fₘ₊ₙ = FₘFₙ₊₁ + Fₘ₋₁Fₙ. If Fₘ divides Fₙ it divides Fₘ₊ₙ. Start at n = m and repeat to prove divisibility at every multiple.",
  ],
  [
    "Two ways to turn",
    "Attach a square along the longer edge of a Fibonacci rectangle. The new sides are again consecutive terms. Drawing quarter circles gives a smooth join but a sudden change in curvature.",
    "A golden spiral grows continuously by φ per quarter turn. The smaller golden division of a full revolution is 360° / φ². Compare both curves in the spiral experiment.",
  ],
  [
    "Counting what grows",
    "Phyllotaxis describes the placement of plant organs. In the seed model, radius grows with the square root of the seed index, so equal increments sweep equal areas. Near a simple fraction of a turn, seeds line up in spokes.",
    "Real heads can have irregular or non-Fibonacci spiral counts. A photograph alone cannot establish an exact divergence angle.",
  ],
  [
    "Structure in the remainders",
    "Modulo m there are only m² possible pairs. The update (a, b) → (b, a + b) is reversible by subtraction. A pair must repeat, and reversing leads back to the initial pair. The cycle length is the Pisano period.",
    "Zeckendorf’s theorem uses 1, 2, 3, 5, … . Subtract the largest possible term. The remainder is smaller than its predecessor, so consecutive terms never occur. Uniqueness follows because the largest nonadjacent sum below Fₖ is Fₖ − 1, by induction.",
  ],
  [
    "Remembering earlier work",
    "Recursion repeats smaller calls. Memoization stores their results. A table builds them in order, while iteration keeps just the last pair.",
    "Squaring Q consumes one binary digit of the exponent per step. Fast doubling specializes this to a pair a = Fₖ and b = Fₖ₊₁. For a one bit, advance the doubled pair by one.",
  ],
  [
    "Sources and image credits",
    "Follow the primary research and mathematical references below. Photographs were resized and converted to WebP. Guides are separate illustrations.",
  ],
];
const refs = [
  [
    "P. Singh · The so-called Fibonacci numbers in ancient and medieval India",
    "https://doi.org/10.1016/0315-0860(85)90021-7",
  ],
  [
    "MacTutor · Leonardo of Pisa",
    "https://mathshistory.st-andrews.ac.uk/Biographies/Fibonacci/",
  ],
  [
    "MathWorld · Fibonacci number",
    "https://mathworld.wolfram.com/FibonacciNumber.html",
  ],
  [
    "Swinton et al. · Novel Fibonacci and non-Fibonacci structure in the sunflower",
    "https://doi.org/10.1098/rsos.160091",
  ],
  ["OEIS · A000045", "https://oeis.org/A000045"],
  [
    "MathWorld · Zeckendorf representation",
    "https://mathworld.wolfram.com/ZeckendorfRepresentation.html",
  ],
  [
    "Project Nayuki · Fast Fibonacci algorithms",
    "https://www.nayuki.io/page/fast-fibonacci-algorithms",
  ],
];
export default function Learn() {
  const [q, set] = useState(""),
    [last, mark] = useState("");
  useEffect(() => {
    queueMicrotask(() => mark(localStorage.topic || ""));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            localStorage.topic = e.target.id;
            mark(e.target.id);
          }
        }),
      { rootMargin: "0px 0px -65%" },
    );
    document.querySelectorAll("article").forEach((a) => io.observe(a));
    return () => io.disconnect();
  }, []);
  return (
    <section>
      <div className="wrap">
        <small>Learn / Field notes</small>
        <h1>
          Follow the proof<span>.</span>
        </h1>
        <div className="reading">
          <aside>
            <details open>
              <summary>Topics</summary>
              <input
                type="search"
                placeholder="Search topics"
                aria-label="Search topics"
                onChange={(e) => set(e.target.value)}
              />
              {topics.map(
                (t, j) =>
                  (t + texts[j]).toLowerCase().includes(q.toLowerCase()) && (
                    <a key={t} href={"#" + t.toLowerCase().replace(" ", "-")}>
                      {t}
                    </a>
                  ),
              )}
              {last && <small>Reading · {last}</small>}
            </details>
          </aside>
          <div>
            {topics.map((t, j) => (
              <article key={t} id={t.toLowerCase().replace(" ", "-")}>
                <small>
                  0{j + 1} / {t}
                </small>
                <h2>{texts[j][0]}</h2>
                {texts[j].slice(1).map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {j === 0 && <Sequence />}
                {j === 1 && (
                  <>
                    <Formula
                      tex={"F_n=\\frac{\\varphi^n-(1-\\varphi)^n}{\\sqrt5}"}
                    />
                    <Formula
                      tex={"Q=\\begin{pmatrix}1&1\\\\1&0\\end{pmatrix}"}
                    />
                    <Pascal />
                  </>
                )}
                {j === 4 && <Mysteries />}
                {j === 5 && (
                  <Formula tex={"F_{2k}=a(2b-a),\\quad F_{2k+1}=a^2+b^2"} />
                )}
                {j < 6 ? (
                  <Link
                    href={
                      [
                        "/#sequence",
                        "/#proofs",
                        "/#geometry",
                        "/#nature",
                        "/#periods",
                        "/algorithms/",
                      ][j]
                    }
                  >
                    Interactive example ↗
                  </Link>
                ) : (
                  <>
                    {refs.map(([v, u]) => (
                      <p key={v}>
                        <a href={u}>{v} ↗</a>
                      </p>
                    ))}
                    {credits.map((v, k) => {
                      const [file, name, l] = v.split("|");
                      return (
                        <p key={v}>
                          <a
                            href={
                              "https://commons.wikimedia.org/wiki/File:" + file
                            }
                          >
                            {photos[k]} · {name}
                          </a>{" "}
                          /{" "}
                          {l ? (
                            <a
                              href={
                                "https://creativecommons.org/licenses/by-sa/" +
                                l +
                                "/"
                              }
                            >
                              CC BY-SA {l}
                            </a>
                          ) : (
                            "Public domain"
                          )}
                        </p>
                      );
                    })}
                  </>
                )}
              </article>
            ))}
          </div>
          <aside>
            <details open>
              <summary>On this page</summary>
              {texts.map((row, i) => (
                <a
                  key={i}
                  href={"#" + topics[i].toLowerCase().replace(" ", "-")}
                >
                  {row[0]}
                </a>
              ))}
            </details>
            <small>Related</small>
            <Link href="/explore/">Explore patterns</Link>
            <Link href="/playground/">Run experiments</Link>
            <Link href="/algorithms/">Compare methods</Link>
            <a href="#references">Sources</a>
          </aside>
        </div>
      </div>
    </section>
  );
}
