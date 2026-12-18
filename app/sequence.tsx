"use client";
import { useState, useEffect, useRef } from "react";
export function usePlay(max: number, initial = 0, delay = 750) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, set] = useState(initial),
    [playing, play] = useState(false),
    [speed, rate] = useState(1);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const rect = ref.current?.getBoundingClientRect();
      if (rect && rect.bottom > 0 && rect.top < innerHeight && !document.hidden)
        set((v) => (v + 1) % (max + 1));
    }, delay / speed);
    return () => clearInterval(id);
  }, [playing, max, speed, delay]);
  return {
    i: Math.min(i, max),
    play,
    set,
    controls: (
      <div ref={ref} className="tools">
        <button disabled={!i} onClick={() => set(i - 1)}>
          Previous
        </button>
        <button onClick={() => play(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
        <button onClick={() => set((i + 1) % (max + 1))}>Next</button>
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => rate(+e.target.value)}
        >
          {[0.5, 1, 2, 4].map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            set(initial);
            play(false);
            rate(1);
          }}
        >
          Reset
        </button>
      </div>
    ),
  };
}
export function Sequence() {
  const a = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89],
    { i, set, controls } = usePlay(11, 10);
  return (
    <>
      <p>
        F₀ = 0 and F₁ = 1 are our starting values. Add the previous two terms to
        get the next. Select a number to trace its parents.
      </p>
      <div className="strip">
        {a.map((v, j) => (
          <button
            key={j}
            aria-pressed={j === i}
            className={j < i && j >= i - 2 ? "parent" : ""}
            onClick={() => set(j)}
          >
            <small>F{j}</small>
            {v}
          </button>
        ))}
      </div>
      <h2>
        {i < 2
          ? "Starting value " + a[i]
          : a[i - 2] + " + " + a[i - 1] + " = " + a[i]}
      </h2>
      <small>
        Index {i} · {a[i] % 2 ? "odd" : "even"} · {String(a[i]).length} digit(s)
      </small>
      {controls}
    </>
  );
}
