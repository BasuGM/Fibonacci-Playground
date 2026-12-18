"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { scaleLinear } from "d3-scale";
import { gold, fib, F, period, series } from "./math";
import { usePlay } from "./sequence";
export const modes = [
  "Fibonacci Spiral",
  "Golden Angle",
  "Phyllotaxis",
  "Pisano Patterns",
  "Sequence Generator",
  "Growth Comparison",
];
export const slugs = [
  "spiral",
  "angle",
  "phyllotaxis",
  "pisano",
  "generator",
  "growth",
];
const notes = [
  "Add squares of side Fₙ. Turn a quarter circle in each. Compare this approximation with a logarithmic spiral whose radius multiplies by φ every quarter turn.",
  "Turn by 360° / φ² after each seed. Compare 137° with the exact angle and watch the gaps close.",
  "A simulation with radius = spacing × iᵖ and direction = i × angle. Try p = 0.5 for uniform area per seed.",
  "Connect successive remainders modulo m. The first return to (0, 1) closes a period. Try neighbouring moduli.",
  "Multiply the newest term by the first coefficient, the preceding term by the second and so on. Try negative feedback. Ratios can oscillate or be undefined.",
  "Move across the chart to inspect values. Compare n, n², n³, Fₙ, 2ⁿ and n!. Log scale omits zeros.",
];
const names = [
  "Linear",
  "Quadratic",
  "Cubic",
  "Fibonacci",
  "Exponential",
  "Factorial",
];
const presets = [
  "Fibonacci",
  "Lucas",
  "Tribonacci",
  "Tetranacci",
  "Pell",
  "Custom",
];
const seeds = ["0,1", "2,1", "0,0,1", "0,0,0,1", "0,1", "1,3"],
  coef = ["1,1", "1,1", "1,1,1", "1,1,1,1", "2,1", "1,2"];
const colors = [
  "#24d3fa",
  "#ff9d29",
  "#bd97ff",
  "#4cde99",
  "#fb7185",
  "#ffffff",
];
const defaults = {
  angle: gold,
  count: 1200,
  size: 4,
  power: 0.5,
  spacing: 1,
  rotation: 0,
  compare: 0,
  second: 137,
  mod: 10,
  view: 0,
  palette: 0,
  labels: 1,
  bounds: 1,
  range: 20,
  log: 1,
  zoom: 1,
  preset: 0,
  seed: "0,1",
  coeff: "1,1",
  mask: 63,
  step: 8,
  other: 9,
};
const limits: Record<string, number[]> = {
  angle: [0, 360],
  second: [0, 360],
  count: [10, 20000],
  size: [1, 15],
  power: [0.2, 1],
  spacing: [0.3, 2],
  rotation: [0, 360],
  mod: [2, 100],
  other: [2, 100],
  view: [0, 2],
  palette: [0, 2],
  range: [5, 100],
  zoom: [0.5, 5],
  preset: [0, 5],
  mask: [0, 63],
  step: [0, 13],
};
type Settings = typeof defaults;
function parse(s: string) {
  return /^-?\d{1,3}(,-?\d{1,3}){0,5}$/.test(s) ? s.split(",").map(Number) : [];
}
function urlSettings() {
  const p = new URLSearchParams(location.search),
    s = { ...defaults };
  for (const k of Object.keys(s) as (keyof Settings)[]) {
    const v = p.get(k);
    if (!v) continue;
    if (k === "seed" || k === "coeff") {
      if (parse(v).length) s[k] = v;
      continue;
    }
    const [min, max] = limits[k] || [0, 1];
    if (+v >= min && +v <= max)
      s[k] = ["angle", "second", "power", "spacing", "zoom"].includes(k)
        ? +v
        : Math.round(+v);
  }
  if (parse(s.seed).length !== parse(s.coeff).length) {
    s.seed = defaults.seed;
    s.coeff = defaults.coeff;
    s.preset = 0;
  }
  return s;
}
export function Slider({
  name,
  v,
  min = 0,
  max,
  step = 1,
  on,
}: {
  name: string;
  v: number;
  min?: number;
  max: number;
  step?: number;
  on: (v: number) => void;
}) {
  return (
    <label>
      {name}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={+v.toFixed(6)}
        onChange={(e) =>
          on(
            Math.max(
              min,
              Math.min(
                max,
                step === 1 ? Math.round(+e.target.value) : +e.target.value,
              ),
            ),
          )
        }
      />
      <input
        type="range"
        value={v}
        min={min}
        max={max}
        step={step}
        onChange={(e) => on(+e.target.value)}
      />
    </label>
  );
}
function data(s: Settings, m: number) {
  const a = parse(s.seed),
    b = parse(s.coeff),
    values = a.length && a.length === b.length ? series(a, b, s.range + 1) : [];
  let fact = 1;
  const rows = Array.from({ length: s.range + 1 }, (_, i) =>
    m === 4
      ? [Number(values[i] ?? 0), F(i)]
      : [i, i * i, i ** 3, F(i), 2 ** i, (fact *= i || 1)],
  );
  return { rows, values };
}
function draw(
  c: CanvasRenderingContext2D,
  m: number,
  s: Settings,
  t: number,
  pan: number[],
  inspect: number,
) {
  const {
    angle,
    count,
    size,
    power,
    spacing,
    rotation,
    mod,
    view,
    palette,
    labels,
    bounds,
    range,
    log,
    zoom,
    mask,
  } = s;
  const color = (j: number) => colors[(j + palette * 2) % 6],
    tau = Math.PI * 2;
  c.save();
  c.translate(400, 400);
  c.fillStyle = "#151630";
  c.fillRect(-400, -400, 800, 800);
  c.translate(...(pan as [number, number]));
  c.scale(zoom, zoom);
  c.lineWidth = 2;
  c.textAlign = "center";
  c.font = "20px monospace";
  if (m === 1 || m === 2) {
    const theta = (angle * tau) / 360;
    for (let i = 0; i < count * t; i++) {
      const r = 355 * spacing * (i / count) ** power,
        h = i * theta + (rotation * tau) / 360;
      c.fillStyle =
        palette === 0
          ? "hsl(" +
            (182 + (48 * i) / count) +
            " 90% " +
            (70 - (25 * i) / count) +
            "%)"
          : palette === 1
            ? "hsl(" + (26 + (35 * i) / count) + " 98% 60%)"
            : color(i);
      c.beginPath();
      c.arc(
        r * Math.cos(h),
        r * Math.sin(h),
        size * Math.sqrt(3000 / count),
        0,
        tau,
      );
      c.fill();
    }
  }
  if (m === 3) {
    const a = period(mod),
      n = Math.ceil(Math.sqrt(mod));
    function pos(v: number, i: number) {
      return view === 0
        ? [335 * Math.sin((tau * v) / mod), -335 * Math.cos((tau * v) / mod)]
        : view === 1
          ? [
              (((v % n) - (n - 1) / 2) * 660) / n,
              ((Math.floor(v / n) - (n - 1) / 2) * 660) / n,
            ]
          : [-350 + (700 * i) / a.length, 330 - (660 * v) / mod];
    }
    for (let i = 0; i <= Math.floor(a.length * t); i++) {
      const v = a[i % a.length],
        [x, y] = pos(v, i);
      c.strokeStyle = color(i % 3);
      c.fillStyle = "white";
      if (i) {
        c.beginPath();
        c.moveTo(...(pos(a[i - 1], i - 1) as [number, number]));
        c.lineTo(x, y);
        c.stroke();
      }
      c.beginPath();
      c.arc(x, y, 4, 0, tau);
      c.fill();
      if (mod <= 24 && !view) c.fillText(String(v), x * 1.1, y * 1.1);
    }
  }
  if (m === 0) {
    const squares: number[][] = [];
    let l = 0,
      r = 1,
      u = 0,
      d = 1;
    for (let i = 0; i <= s.step; i++) {
      const w = F(i + 1),
        j = i % 4;
      let x = l,
        y = u;
      if (i) {
        if (j === 1) {
          x = r;
          r += w;
        }
        if (j === 2) {
          y = d;
          d += w;
        }
        if (j === 3) {
          l -= w;
          x = l;
        }
        if (!j) {
          u -= w;
          y = u;
        }
      }
      squares.push([x, y, w, j]);
    }
    const k = 700 / Math.max(r - l, d - u);
    c.translate((-(r + l) * k) / 2, (-(d + u) * k) / 2);
    let ex = 0,
      ey = 0;
    for (const [x, y, w, j] of squares) {
      const h = w * k,
        X = x * k,
        Y = y * k;
      c.fillStyle = color(j) + "18";
      c.fillRect(X, Y, h, h);
      c.strokeStyle = "#ffffff60";
      if (bounds) c.strokeRect(X, Y, h, h);
      if (labels && h > 36) {
        c.fillStyle = "white";
        c.fillText(String(w), X + h / 2, Y + h / 2 + 6);
      }
      const cx = X + [1, 0, 0, 1][j] * h,
        cy = Y + [1, 1, 0, 0][j] * h,
        alpha = Math.PI + (j * tau) / 4;
      c.beginPath();
      c.strokeStyle = color(0);
      c.lineWidth = 3;
      c.arc(cx, cy, h, alpha, alpha + tau / 4);
      c.stroke();
      ex = cx + h * Math.cos(alpha + tau / 4);
      ey = cy + h * Math.sin(alpha + tau / 4);
    }
    if (s.compare) {
      const a = squares.at(-1)!,
        v = ((a[3] + 3) * tau) / 4,
        R = a[2] * k,
        phi = (1 + Math.sqrt(5)) / 2;
      const dx = R * (Math.cos(v) - Math.sin(v)),
        dy = R * (Math.sin(v) + Math.cos(v)),
        A = (dx + dy / phi) / (1 + 1 / phi ** 2),
        B = (dy - dx / phi) / (1 + 1 / phi ** 2);
      c.beginPath();
      for (let i = 0; i < 1200; i++) {
        const q = -i / 50,
          f = phi ** ((q * 4) / tau);
        c.lineTo(
          ex - A + f * (A * Math.cos(q) - B * Math.sin(q)),
          ey - B + f * (B * Math.cos(q) + A * Math.sin(q)),
        );
      }
      c.strokeStyle = "#ff9d29";
      c.stroke();
    }
  }
  if (m >= 4) {
    const { rows } = data(s, m),
      val = (v: number) => (log && m === 5 ? (v > 0 ? Math.log10(v) : NaN) : v);
    const all = rows
      .flatMap((row) =>
        row.map((v, j) => (m === 4 || (mask >> j) & 1 ? val(v) : NaN)),
      )
      .filter(Number.isFinite);
    const x = scaleLinear([0, range], [-302, 348]),
      y = scaleLinear([Math.min(0, ...all), Math.max(1, ...all)], [310, -320]);
    c.fillStyle = "white";
    c.font = "16px monospace";
    for (const v of y.ticks(5)) {
      c.fillText(log && m === 5 ? "10^" + v : v.toPrecision(2), -353, y(v));
      c.fillRect(-302, y(v), 650, 0.6);
    }
    for (const v of x.ticks(6)) c.fillText(String(v), x(v), 345);
    rows[0].forEach((_, j) => {
      if (m === 5 && !((mask >> j) & 1)) return;
      c.beginPath();
      c.lineWidth = 4;
      c.strokeStyle = color(j);
      rows.forEach((row, i) => {
        const v = val(row[j]);
        if (Number.isFinite(v) && i <= range * t) c.lineTo(x(i), y(v));
      });
      c.stroke();
    });
    c.fillRect(x(inspect), -320, 1, 630);
  }
  c.restore();
}
function Art({
  m,
  s,
  t = 1,
  pan = [0, 0],
  inspect = 0,
}: {
  m: number;
  s: Settings;
  t?: number;
  pan?: number[];
  inspect?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let id = 0;
    const paint = () => {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => {
        const w = Math.min(
          1500,
          Math.max(320, Math.round(el.clientWidth * devicePixelRatio)),
        );
        if (el.width !== w) el.width = el.height = w;
        const c = el.getContext("2d")!;
        c.setTransform(w / 800, 0, 0, w / 800, 0, 0);
        draw(c, m, s, t, pan, inspect);
      });
    };
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    paint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(id);
    };
  }, [m, s, t, pan, inspect]);
  return (
    <canvas
      ref={ref}
      width="800"
      height="800"
      aria-label={modes[m] + " mathematical plot"}
    />
  );
}
export function Lab({
  m,
  full = false,
  comparison = false,
}: {
  m: number;
  full?: boolean;
  comparison?: boolean;
}) {
  const [s, update] = useState({ ...defaults, compare: +comparison }),
    [pan, move] = useState([0, 0]),
    [index, point] = useState(4),
    root = useRef<HTMLDivElement>(null);
  const seed = m === 1 || m === 2,
    pis = m === 3,
    gen = m === 4,
    growth = m === 5,
    a = period(s.mod),
    max = !m ? 13 : pis ? a.length : m >= 4 ? s.range : 100;
  const { i, set, controls, play } = usePlay(max, m ? max : 8, m ? 70 : 750);
  useEffect(() => {
    if (full)
      queueMicrotask(() => {
        const v = urlSettings();
        update(v);
        const q = new URLSearchParams(location.search);
        const take = (key: string, d: number, min: number, max: number) => {
          const r = q.get(key);
          return r && +r >= min && +r <= max ? +r : d;
        };
        move([take("dx", 0, -2000, 2000), take("dy", 0, -2000, 2000)]);
        point(Math.round(take("inspect", 4, 0, v.range)));
        const last = !m
          ? 13
          : m === 3
            ? period(v.mod).length
            : m >= 4
              ? v.range
              : 100;
        set(
          Math.round(
            take(
              "frame",
              !m
                ? v.step
                : 3 === m
                  ? period(v.mod).length
                  : m >= 4
                    ? v.range
                    : 100,
              0,
              last,
            ),
          ),
        );
      });
  }, [full, m, set]);
  useEffect(() => {
    const node = root.current;
    if (
      m !== 0 ||
      !node?.closest("#geometry") ||
      !matchMedia(
        "(min-width: 961px) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    let stopped = false,
      dispose = () => {};
    function stop() {
      stopped = true;
      dispose();
    }
    node.addEventListener("pointerdown", stop);
    node.addEventListener("keydown", stop);
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (stopped) return;
        gsap.registerPlugin(ScrollTrigger);
        const trigger = ScrollTrigger.create({
          trigger: node,
          start: "top 80%",
          end: "top 12%",
          onUpdate: (v) => set(Math.round(1 + v.progress * 9)),
        });
        dispose = () => trigger.kill();
      },
    );
    return () => {
      stop();
      node.removeEventListener("pointerdown", stop);
      node.removeEventListener("keydown", stop);
    };
  }, [m, set]);
  const change = (patch: Partial<Settings>) =>
    update((v) => ({ ...v, ...patch }));
  const settings = { ...s, step: i },
    second = { ...settings, mod: s.other, angle: s.second },
    t = i / max,
    ix = Math.min(index, s.range);
  const url =
    "/playground/?" +
    new URLSearchParams(
      Object.entries({
        mode: slugs[m],
        ...settings,
        frame: i,
        inspect: ix,
        dx: pan[0],
        dy: pan[1],
      }).map(([k, v]) => [k, String(v)]),
    );
  function slider(k: keyof Settings, title: string, step = 1) {
    const [min, max] = limits[k];
    return (
      <Slider
        name={title}
        min={min}
        max={max}
        step={step}
        v={Number(s[k])}
        on={(v) => {
          change({ [k]: v });
          if (k === "mod") set(period(v).length);
          if (k === "range") set(v);
        }}
      />
    );
  }
  function toggle(k: keyof Settings, title: string) {
    return (
      <button aria-pressed={!!s[k]} onClick={() => change({ [k]: +!s[k] })}>
        {title}
      </button>
    );
  }
  function save() {
    const el = document.createElement("canvas"),
      two = !!s.compare && (seed || pis),
      w = two ? 1200 : 2400;
    el.width = 2400;
    el.height = w;
    const c = el.getContext("2d")!;
    c.scale(w / 800, w / 800);
    draw(c, m, settings, t, pan, ix);
    if (two) {
      c.translate(800, 0);
      draw(c, m, second, t, pan, ix);
    }
    el.toBlob((b) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(b!);
      link.download = slugs[m] + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    });
  }
  const { rows, values } = m >= 4 ? data(s, m) : { rows: [], values: [] },
    value = values[ix];
  return (
    <div ref={root} className="lab">
      <div className="tools">
        {full && (
          <select
            aria-label="Presets"
            value=""
            onChange={(e) => {
              const n = +e.target.value;
              const depth = [5, 8, 12][n],
                count = [300, 1200, 8000][n],
                mod = [5, 10, 24][n],
                range = [10, 20, 60][n];
              change({
                count,
                mod,
                range,
                power: [0.4, 0.5, 0.65][n],
                zoom: 1,
                palette: n,
                angle: [135, gold, 144][n],
                seed: seeds[n],
                coeff: coef[n],
                preset: n,
              });
              move([0, 0]);
              set(!m ? depth : pis ? period(mod).length : m >= 4 ? range : 100);
            }}
          >
            <option value="" disabled>
              Presets
            </option>
            {[
              ["Five", "Eight", "Twelve"],
              ["135°", "Golden", "144°"],
              ["Dense edge", "Uniform", "Dense core"],
              ["Mod 5", "Mod 10", "Mod 24"],
              presets.slice(0, 3),
              ["10 terms", "20 terms", "60 terms"],
            ][m].map((p, j) => (
              <option key={p} value={j}>
                {p}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            const n = Math.floor(Math.random() * 10) + 3;
            change({
              angle: Math.random() * 360,
              mod: n,
              palette: n % 3,
              range: n * 2,
              preset: n % 5,
              seed: seeds[n % 5],
              coeff: coef[n % 5],
            });
            set(!m ? n : pis ? period(n).length : m >= 4 ? n * 2 : 100);
          }}
        >
          Randomize
        </button>
        <button
          onClick={() => {
            play(false);
            update({ ...defaults, compare: +comparison });
            set(!m ? 8 : pis ? 60 : m >= 4 ? 20 : 100);
            move([0, 0]);
            point(4);
          }}
        >
          Reset all
        </button>
        <button
          onClick={() =>
            navigator.clipboard
              .writeText(
                location.origin +
                  (process.env.NEXT_PUBLIC_BASE_PATH || "") +
                  url,
              )
              .then(() => alert("Experiment link copied"))
          }
        >
          Share
        </button>
        <button onClick={save}>PNG ↓</button>
        <button
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : root.current?.requestFullscreen()
          }
        >
          Fullscreen
        </button>
      </div>
      <div className={"workspace " + (full ? "full" : "")}>
        <div>
          <div
            className="stage"
            tabIndex={0}
            aria-label="Plot. Use arrow keys to pan or inspect."
            onKeyDown={(e) => {
              if (!e.key.startsWith("Arrow")) return;
              e.preventDefault();
              const dx = +(e.key === "ArrowRight") - +(e.key === "ArrowLeft"),
                dy = +(e.key === "ArrowDown") - +(e.key === "ArrowUp");
              if (m >= 4) point(Math.max(0, Math.min(s.range, ix + dx)));
              else move(([x, y]) => [x + dx * 15, y + dy * 15]);
            }}
            onPointerMove={(e) => {
              const rect = e.currentTarget
                .querySelector("canvas")!
                .getBoundingClientRect();
              if (m >= 4)
                point(
                  Math.max(
                    0,
                    Math.min(
                      s.range,
                      Math.round(
                        ((((e.clientX - rect.left) / rect.width) * 800 - 98) *
                          s.range) /
                          650,
                      ),
                    ),
                  ),
                );
              else if (e.buttons)
                move(([x, y]) => [
                  x + (800 * e.movementX) / rect.width,
                  y + (800 * e.movementY) / rect.width,
                ]);
            }}
          >
            <Art m={m} s={settings} t={t} pan={pan} inspect={ix} />
            {!!s.compare && (seed || pis) && (
              <Art m={m} s={second} t={t} pan={pan} />
            )}
          </div>
          {controls}
          {m === 1 && (
            <div className="previews grid grid-cols-4 gap-2">
              {[135, 137, gold, 144].map((angle) => (
                <button
                  className="mini"
                  key={angle}
                  onClick={() => change({ angle })}
                >
                  <Art m={1} s={{ ...s, angle }} t={t} />
                  {angle === gold ? "360° / φ²" : angle + "°"}
                </button>
              ))}
            </div>
          )}
        </div>
        <details open>
          <summary>Controls & measurements</summary>
          {!m && (
            <>
              <h3>Side {F(i + 1)}</h3>
              <div className="tools">
                {toggle("labels", "Labels")}
                {toggle("bounds", "Boundaries")}
                {toggle("compare", "Golden spiral")}
              </div>
              <Slider name="Square index" v={i} max={13} on={set} />
            </>
          )}
          {seed && (
            <>
              <h3>{s.angle.toFixed(6)}°</h3>
              {slider("angle", "Divergence", 0.000001)}
              <div className="tools">
                {[90, 120, 135, 137, 137.5, gold, 138, 144, 180].map((n) => (
                  <button
                    key={n}
                    aria-pressed={s.angle === n}
                    onClick={() => change({ angle: n })}
                  >
                    {n === gold ? "Exact" : n + "°"}
                  </button>
                ))}
              </div>
              {slider("count", "Seeds")}
              {slider("size", "Seed size")}
              {slider("rotation", "Rotation")}
              {m === 2 && (
                <>
                  {slider("spacing", "Spacing", 0.01)}
                  {slider("power", "Radial power", 0.01)}
                </>
              )}
              {toggle("compare", "Compare angles")}
              {!!s.compare && slider("second", "Second angle", 0.000001)}
            </>
          )}
          {pis && (
            <>
              <h3>
                Period {a.length} · r = {a[i % a.length]}
              </h3>
              {slider("mod", "Modulus")}
              <div className="tools">
                {["Circle", "Grid", "Scatter"].map((v, j) => (
                  <button
                    key={v}
                    aria-pressed={s.view === j}
                    onClick={() => change({ view: j })}
                  >
                    {v}
                  </button>
                ))}
                {toggle("compare", "Compare")}
              </div>
              {!!s.compare && (
                <>
                  {slider("other", "Other modulus")}Period{" "}
                  {period(s.other).length}
                </>
              )}
            </>
          )}
          {gen && (
            <>
              <select
                aria-label="Sequence"
                value={s.preset}
                onChange={(e) => {
                  const j = +e.target.value;
                  change({ preset: j, seed: seeds[j], coeff: coef[j] });
                }}
              >
                {presets.map((p, j) => (
                  <option key={p} value={j}>
                    {p}
                  </option>
                ))}
              </select>
              {(["seed", "coeff"] as const).map((k) => (
                <label key={k}>
                  {k === "seed"
                    ? "Starting terms"
                    : "Coefficients, newest first"}
                  <input
                    value={s[k]}
                    maxLength={30}
                    onChange={(e) => change({ [k]: e.target.value, preset: 5 })}
                  />
                </label>
              ))}
              {values.length ? (
                <>
                  <p>
                    Selected vs Fibonacci at {ix}
                    <br />
                    {String(value)} vs {String(fib(ix))}
                    <br />
                    Ratio{" "}
                    {values[ix - 1]
                      ? Number(value) / Number(values[ix - 1])
                      : "undefined"}
                  </p>
                  <details>
                    <summary>All terms</summary>
                    {values.map(String).join(", ")}
                  </details>
                </>
              ) : (
                <p>Use equal lists of 1–6 integers from −999 to 999.</p>
              )}
            </>
          )}
          {growth && (
            <>
              <div className="tools">{toggle("log", "Log scale")}</div>
              {names.map((n, j) => (
                <button
                  key={n}
                  className="legend"
                  style={{
                    borderLeft: "8px solid " + colors[(j + s.palette * 2) % 6],
                  }}
                  aria-pressed={!!((s.mask >> j) & 1)}
                  onClick={() => change({ mask: s.mask ^ (1 << j) })}
                >
                  {n} ≈ {rows[ix][j].toPrecision(4)}
                </button>
              ))}
            </>
          )}
          {m >= 4 ? (
            <>
              {slider("range", "Range")}
              <Slider name="Inspect n" v={ix} max={s.range} on={point} />
            </>
          ) : (
            slider("zoom", "Zoom", 0.1)
          )}
          <select
            aria-label="Palette"
            value={s.palette}
            onChange={(e) => change({ palette: +e.target.value })}
          >
            <option value={0}>Ocean</option>
            <option value={1}>Solar</option>
            <option value={2}>Spectrum</option>
          </select>
          {growth && (
            <details>
              <summary>Crossovers in this range</summary>
              {names.map((name, j) => {
                if (j === 3 || !((s.mask >> j) & 1)) return null;
                const changes = rows.flatMap((r, k) =>
                  k > 0 && r[3] > r[j] !== rows[k - 1][3] > rows[k - 1][j]
                    ? [k]
                    : [],
                );
                return (
                  <p key={name}>
                    Fibonacci vs {name} ·{" "}
                    {changes.length
                      ? changes.map((k) => (
                          <button key={k} onClick={() => point(k)}>
                            n = {k}
                          </button>
                        ))
                      : "No lead change"}
                  </p>
                );
              })}
            </details>
          )}
          <p>{notes[m]}</p>
          {!full && (
            <Link className="btn" href={url}>
              Open Playground ↗
            </Link>
          )}
        </details>
      </div>
    </div>
  );
}
