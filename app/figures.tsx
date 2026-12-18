"use client";
import { useState } from "react";
import katex from "katex";
import Link from "next/link";
import Image from "next/image";
import { F, choose, phi, ratio, zeck } from "./math";
import { Slider } from "./lab";
import { usePlay } from "./sequence";
export function Formula({ tex }: { tex: string }) {
  return (
    <div
      className="formula"
      dangerouslySetInnerHTML={{ __html: katex.renderToString(tex) }}
    />
  );
}
export function Ratio() {
  const { i, set, controls } = usePlay(23, 6),
    [zoom, z] = useState(1),
    [pct, toggle] = useState(false);
  const pts = Array.from({ length: 23 }, (_, j) => [
    28 + j * 25,
    150 - (ratio(j + 1)! - phi) * 200 * zoom,
  ]);
  return (
    <div className="split">
      <div>
        <h2>1.6180339887…</h2>
        <Formula tex={"\\varphi = (1+\\sqrt{5})/2"} />
        <p>
          Each new ratio is one plus the reciprocal of the last. It lands on
          alternating sides of φ.
        </p>
        <Link href="/playground/?mode=generator">
          Try different starting values ↗
        </Link>
      </div>
      <div>
        <svg viewBox="0 0 610 310">
          <path d="M0 150H610" stroke="#ff8c00" strokeDasharray="6 4" />
          <text x="580" y="136">
            φ
          </text>
          <polyline
            points={pts.join(" ")}
            stroke="#003bdc"
            strokeWidth="2"
            fill="none"
          />
          {pts.map(([x, y], j) => (
            <circle
              cx={x}
              cy={y}
              r={i === j + 1 ? 10 : 6}
              fill={i === j + 1 ? "orange" : "#003bdc"}
              key={x}
              onPointerEnter={() => set(j + 1)}
              onClick={() => set(j + 1)}
            />
          ))}
          <text x="28" y="303">
            1
          </text>
          <text x="567" y="303">
            23
          </text>
        </svg>
        {i ? (
          <p>
            {F(i + 1)} / {F(i)} = {ratio(i)!.toPrecision(11)} · Error{" "}
            {(Math.abs(ratio(i)! - phi) * (pct ? 100 / phi : 1)).toPrecision(4)}
            {pct ? "%" : ""}
          </p>
        ) : (
          <p>F₀ = 0. Division by zero is undefined.</p>
        )}
        <Slider name="Index" v={i} max={23} on={set} />
        <Slider name="Zoom" v={zoom} min={1} max={100} on={z} />
        <button onClick={() => toggle(!pct)}>
          {pct ? "Absolute" : "Percentage"} error
        </button>
        {controls}
      </div>
    </div>
  );
}
export function Pascal() {
  const [d, depth] = useState(9),
    [i, set] = useState(5),
    [odd, color] = useState(false);
  return (
    <div className="split">
      <div className="overflow-auto">
        {Array.from({ length: d }, (_, r) => (
          <div className="triangle" key={r}>
            {Array.from({ length: r + 1 }, (_, k) => (
              <button
                key={k}
                disabled={r + k >= d}
                aria-pressed={r + k === i}
                style={{
                  borderBottom:
                    odd && choose(r, k) % 2 ? "4px solid orange" : "",
                }}
                onClick={() => set(r + k)}
              >
                {choose(r, k)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div>
        <small>Shallow diagonal {i + 1}</small>
        <h3 key={i}>
          {Array.from({ length: 1 + Math.floor(i / 2) }, (_, k) => (
            <em style={{ animationDelay: k * 0.18 + "s" }} key={k}>
              {k ? " + " : ""}
              {choose(i - k, k)}
            </em>
          ))}{" "}
          = {F(i + 1)}
        </h3>
        <p>
          Choose a cell to follow its diagonal. Each entry counts ways to
          arrange single and double steps.
        </p>
        <Slider
          name="Depth"
          min={6}
          max={12}
          v={d}
          on={(n) => {
            depth(n);
            set(Math.min(i, n - 1));
          }}
        />
        <button aria-pressed={odd} onClick={() => color(!odd)}>
          Mark odd cells
        </button>{" "}
        <button
          onClick={() => {
            set(5);
            depth(9);
            color(false);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
export function Representation() {
  const [n, set] = useState(100),
    [picked, pick] = useState<number[]>(zeck(100).filter(Boolean)),
    a = zeck(n),
    terms = a.map((_, j) => F(a.length + 1 - j)),
    bad = terms.some(
      (v, j) => picked.includes(v) && picked.includes(terms[j + 1]),
    );
  function update(v: number) {
    set(v);
    pick(zeck(v).filter(Boolean));
  }
  return (
    <>
      <Slider name="Decimal" v={n} min={1} max={9999} on={update} />
      <h3 key={n}>
        {n} ={" "}
        {a.filter(Boolean).map((v, i) => (
          <em key={v} style={{ animationDelay: i * 0.3 + "s" }}>
            {i ? " + " : ""}
            {v}
          </em>
        ))}
      </h3>
      <p>
        Decimal {n} · Binary {n.toString(2)} · Fibonacci{" "}
        {a
          .map(Number)
          .map((v) => +!!v)
          .join("")}
      </p>
      <div className="tools">
        {terms.map((v) => (
          <button
            key={v}
            aria-pressed={picked.includes(v)}
            onClick={() =>
              pick(
                picked.includes(v)
                  ? picked.filter((x) => x !== v)
                  : [...picked, v],
              )
            }
          >
            {v}
          </button>
        ))}
      </div>
      <p>
        Selected sum {picked.reduce((x, y) => x + y, 0)} ·{" "}
        {bad
          ? "Adjacent terms selected. Combine them into their successor."
          : picked.reduce((x, y) => x + y, 0) === n
            ? "Unique nonconsecutive representation."
            : "Keep adjusting to reach the target."}
      </p>
      <button onClick={() => update(Math.floor(Math.random() * 9999) + 1)}>
        Randomize
      </button>{" "}
      <button onClick={() => update(100)}>Reset</button>
    </>
  );
}
export const proofs = [
  "Sum of squares",
  "Cassini’s identity",
  "Divisibility",
  "Consecutive sums",
];
export function Proof({ j }: { j: number }) {
  const [i, set] = useState(5),
    a = F(i - 1),
    b = F(i),
    c = F(i + 1),
    [joined, join] = useState(true);
  let x = 0,
    y = 0;
  return (
    <article>
      <h3>{proofs[j]}</h3>
      <Formula
        tex={
          [
            "\\sum_{k=1}^n F_k^2=F_nF_{n+1}",
            "F_{n-1}F_{n+1}-F_n^2=(-1)^n",
            "F_n\\mid F_{kn}",
            "\\sum_{k=1}^n F_k=F_{n+2}-1",
          ][j]
        }
      />
      {j === 2 ? (
        <div className="tools">
          {Array.from({ length: 18 }, (_, k) => (
            <button
              key={k}
              disabled={k < 1 || k > 8}
              onClick={() => set(k + 1)}
              aria-pressed={F(k + 1) % b === 0}
            >
              {F(k + 1)}
            </button>
          ))}
        </div>
      ) : (
        <svg viewBox="0 0 460 220">
          {j === 1 ? (
            <>
              <rect
                x="20"
                y="10"
                width={(100 * a) / b}
                height={(100 * c) / b}
                fill="#003bdc"
              />
              <rect x="240" y="10" width="100" height="100" fill="#8b49e0" />
            </>
          ) : (
            Array.from({ length: i }, (_, k) => {
              let w = F(i - k),
                X = x,
                Y = y;
              if (k % 2) y += w;
              else x += w;
              const scale = 190 / b;
              return (
                <rect
                  key={k}
                  style={{
                    transition: ".5s",
                    transform:
                      "translate(" +
                      (joined
                        ? (j ? F(i + 2) - F(i - k + 2) : X) *
                          (j ? 420 / F(i + 2) : scale)
                        : k * 46) +
                      "px," +
                      (joined && !j ? Y * scale : 0) +
                      "px)",
                  }}
                  width={joined ? w * (j ? 420 / F(i + 2) : scale) : 40}
                  height={joined ? (j ? 70 : w * scale) : 40}
                  fill={["#003bdc", "#24d3fa", "#8b49e0", "#ff8c00"][k % 4]}
                  stroke="white"
                />
              );
            })
          )}
        </svg>
      )}
      <p>
        {
          [
            "The squares tile " + b + " × " + c + " = " + b * c + " units.",
            a * c +
              " − " +
              b * b +
              " = " +
              (a * c - b * b) +
              ". The sign flips with every step.",
            "Every " +
              i +
              "th term is divisible by " +
              b +
              ". Highlighted values are multiples.",
            F(i + 2) - 1 + " units fill the strip except for one unit.",
          ][j]
        }
      </p>
      <Slider name="Index" min={2} v={i} max={9} on={set} />
      {(j === 0 || j === 3) && (
        <button onClick={() => join(!joined)}>
          {joined ? "Separate" : "Assemble"}
        </button>
      )}{" "}
      <button
        onClick={() => {
          set(5);
          join(true);
        }}
      >
        Reset
      </button>
      <p>
        <Link href="/learn/#foundations">Read proof ↗</Link>
      </p>
    </article>
  );
}
export const photos = [
  "Sunflower",
  "Pinecone",
  "Pineapple",
  "Romanesco broccoli",
  "Spiral aloe",
  "Cosmos petals",
];
export const credits = [
  "Helianthus_whorl.jpg|L. Shyamal|2.5",
  "Pinus_coulteri_MHNT_Cone.jpg|Didier Descouens|4.0",
  "Ananas_01.JPG|Dinkum|",
  "Romanesco_broccoli_texture.jpg|Ivar Leidus|4.0",
  "Aloe_polyphylla_1.jpg|Stan Shebs|3.0",
  "Pink_cosmos_03481.jpg|Ronincmc|4.0",
];
function Photo({ j }: { j: number }) {
  const [on, set] = useState(true),
    [back, b] = useState(false),
    [wide, w] = useState(false);
  return (
    <figure
      className={wide ? "wide" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") w(false);
      }}
    >
      <div className="relative">
        <Image
          width={1200}
          height={900}
          src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/" + j + ".webp"}
          alt={photos[j]}
          unoptimized
        />
        <svg
          className="absolute inset-0 size-full"
          viewBox={"0 0 220 " + [165, 280, 293, 124, 187, 165][j]}
          fill="none"
          strokeWidth="1.8"
        >
          {on && (
            <path
              stroke="#24d3fa"
              d={
                [
                  "M121 75Q128 60 150 59Q163 60 171 68",
                  "M43 134L66 116L92 100L118 89L145 82",
                  "M44 192L70 181L99 166L125 149L145 132",
                  "M63 87a18 18 0 1 0 36 0a18 18 0 1 0 -36 0 M91 55a9 9 0 1 0 18 0a9 9 0 1 0 -18 0",
                  "M98 99Q89 124 133 139Q155 145 182 125",
                  "M103 83L66 60M103 83L116 40M103 83L148 65M103 83L147 110M103 83L99 126M103 83L64 106",
                ][j]
              }
            />
          )}
          {back && (
            <path
              stroke="white"
              d={
                [
                  "M120 76Q137 81 145 98Q149 109 148 120",
                  "M49 164L79 176L107 190L136 207",
                  "M38 167L67 183L98 200L121 216L145 228",
                ][j]
              }
            />
          )}
        </svg>
      </div>
      <h3>{photos[j]}</h3>
      <p>
        {
          [
            "Trace neighbouring florets in opposite directions.",
            "Look along the overlapping scales.",
            "Follow the diagonal rows of eyes.",
            "Small cones repeat the shape of larger ones.",
            "Follow the twist of the leaf rosette.",
            "Ray florets surround a disk of smaller flowers.",
          ][j]
        }
      </p>
      <div className="tools">
        <button aria-pressed={on} onClick={() => set(!on)}>
          {j < 3 ? "Clockwise" : "Guide"}
        </button>
        {j < 3 && (
          <button aria-pressed={back} onClick={() => b(!back)}>
            Anticlockwise
          </button>
        )}
        <button onClick={() => w(!wide)}>{wide ? "Close" : "Expand"}</button>
        <button
          onClick={() => {
            set(false);
            b(false);
          }}
        >
          Original
        </button>
      </div>
    </figure>
  );
}
export function Nature() {
  return (
    <>
      <div className="gallery">
        {photos.map((p, j) => (
          <Photo key={p} j={j} />
        ))}
      </div>
      <details>
        <summary>Fact or myth? Every flower follows Fibonacci.</summary>
        <p>
          Myth. Neighbouring spiral counts often form Fibonacci pairs, but
          growth conditions and species vary. The guides illustrate local
          structure. The seed generator below is an idealized simulation.
        </p>
        <Link href="/learn/#references">Photographs & credits ↗</Link>
      </details>
    </>
  );
}
