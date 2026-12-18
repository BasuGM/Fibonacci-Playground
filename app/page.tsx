"use client";
import dynamic from "next/dynamic";
const Story = dynamic(() => import("./story"));
import { useState } from "react";
import { Sequence } from "./sequence";
export default function Home() {
  const [active, set] = useState(0),
    [x, start] = useState(0);
  return (
    <>
      <section
        className="hero dark"
        onPointerMove={(e) =>
          e.currentTarget.style.setProperty(
            "--shift",
            (e.clientX / innerWidth - 0.5) * 16 + "px",
          )
        }
      >
        <div className="dots">
          <svg viewBox="-500 -500 1000 1000">
            {Array.from({ length: 567 }, (_, i) => {
              const t = (i * 3) / 110,
                r = 6 * Math.exp(t * 0.306);
              return (
                <circle
                  key={i}
                  cx={+(r * Math.cos(t)).toFixed(3)}
                  cy={+(r * Math.sin(t)).toFixed(3)}
                  r={2}
                  fill="#24d3fa"
                />
              );
            })}
          </svg>
        </div>
        <div className="wrap relative">
          <small>An interactive mathematical journey</small>
          <h1>
            Two numbers. <br />
            Infinite possibilities<span>.</span>
          </h1>
          <p>
            Start with zero and one. Follow a simple rule from a string of
            numbers to the spirals of a sunflower.
          </p>
          <a className="btn" href="#sequence">
            Explore the sequence ↓
          </a>
          <div
            className="deck"
            onTouchStart={(e) => start(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              let dx = e.changedTouches[0].clientX - x;
              if (Math.abs(dx) > 30) set((active + (dx < 0 ? 1 : 2)) % 3);
            }}
          >
            {[
              "The golden ratio",
              "Geometry in motion",
              "Patterns in nature",
            ].map((t, i) => (
              <article
                key={t}
                data-layer={(i - active + 3) % 3}
                onMouseEnter={() => set(i)}
                onClick={() => set(i)}
                onFocus={() => set(i)}
              >
                <small>Discover / 0{i + 1}</small>
                <h3>{t}</h3>
                <a
                  className="btn"
                  href={"#" + ["ratio", "geometry", "nature"][i]}
                >
                  Open chapter ↗
                </a>
              </article>
            ))}
          </div>
          <div className="flex justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                aria-label={"Preview " + (i + 1)}
                aria-pressed={active === i}
                onClick={() => set(i)}
              >
                0{i + 1}
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="band" />
      <section id="sequence" className="clay">
        <div className="wrap">
          <small>01 / The sequence</small>
          <h2>
            Every number has a history<span>.</span>
          </h2>
          <Sequence />
        </div>
      </section>
      <Story />
    </>
  );
}
