"use client";
import { useEffect, useState } from "react";
import { Lab, modes, slugs } from "../lab";
export default function Page() {
  const [m, set] = useState(1);
  useEffect(() => {
    const j = slugs.indexOf(
      new URLSearchParams(location.search).get("mode") || "",
    );
    if (j >= 0) queueMicrotask(() => set(j));
  }, []);
  return (
    <section className="dark playground">
      <div className="wrap">
        <small>Playground / 0{m + 1}</small>
        <h1>
          {modes[m]}
          <span>.</span>
        </h1>
        <select
          aria-label="Mode"
          value={m}
          onChange={(e) => {
            history.replaceState(null, "", "?mode=" + slugs[+e.target.value]);
            set(+e.target.value);
          }}
        >
          {modes.map((v, j) => (
            <option key={v} value={j}>
              {v}
            </option>
          ))}
        </select>
        <Lab key={m} m={m} full />
      </div>
    </section>
  );
}
