"use client";
import { useEffect, useState, useMemo } from "react";
import { State } from "./state";
import { methods, run } from "../methods";
import { Slider } from "../lab";
import { usePlay } from "../sequence";
const python = [
  `def fib(n):
    if n < 2: return n
    return fib(n-1) + fib(n-2)`,
  `def fib(n, cache=None):
    if n < 2: return n
    if cache is not None and n in cache: return cache[n]
    cache = {} if cache is None else cache; cache[n] = fib(n-1, cache) + fib(n-2, cache)
    return cache[n]`,
  `def fib(n):
    a = [0, 1]
    for i in range(2, n+1):
        a.append(a[-1]+a[-2])
    return a[n]`,
  `def fib(n):
    a,b = 0,1
    for _ in range(n):
        a,b = b,a+b
    return a`,
  `def fib(n):
    r = (1,0,0,1)
    q = (1,1,1,0)
    while n:
        if n%2: r = mul(r,q)
        q = mul(q,q); n //= 2
    return r[1]

def mul(x,y):
    a,b,c,d=x
    e,f,g,h=y
    return a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h`,
  `def fib(n):
    a,b = 0,1
    for bit in bin(n)[2:]:
        c,d = a*(2*b-a),a*a+b*b
        a,b = (d,c+d) if bit=='1' else (c,d)
    return a`,
];
const js = [
  `function fib(n) {
 if(n<2) return BigInt(n)
 return fib(n-1)+fib(n-2)
}`,
  `function fib(n,cache={}) {
 if(n<2) return BigInt(n)
 if(n in cache) return cache[n]
 return cache[n]=fib(n-1,cache)+fib(n-2,cache)
}`,
  `function fib(n) {
 const a=[0n,1n]
 for(let i=2;i<=n;i++)
  a.push(a[i-1]+a[i-2])
 return a[n]
}`,
  `function fib(n) {
 let a=0n,b=1n
 for(let i=0;i<n;i++)
  [a,b]=[b,a+b]
 return a
}`,
  `function fib(n) {
 let r=[1n,0n,0n,1n]
 let q=[1n,1n,1n,0n]
 while(n){
  if(n%2) r=mul(r,q)
  q=mul(q,q); n>>=1
 }
 return r[1]
}
function mul([a,b,c,d],[e,f,g,h]){
 return [a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h]
}`,
  `function fib(n) {
 let a=0n,b=1n
 for(const bit of n.toString(2)){
  const c=a*(2n*b-a),d=a*a+b*b
  ;[a,b]=bit==='1'?[d,c+d]:[c,d]
 }
 return a
}`,
];
function Method({
  m,
  n,
  i,
  py,
}: {
  m: number;
  n: number;
  i: number;
  py: boolean;
}) {
  const { result, events, calls, depth, space, ops } = useMemo(
      () => run(m, n),
      [m, n],
    ),
    [time, set] = useState("…");
  useEffect(() => {
    const w = new Worker(new URL("../bench.worker.ts", import.meta.url));
    w.onmessage = (e) => {
      set(e.data);
      w.terminate();
    };
    w.postMessage([m, n]);
    return () => w.terminate();
  }, [m, n]);
  const k = Math.min(i, events.length - 1),
    e = events[k];
  return (
    <article>
      <h3>{methods[m]}</h3>
      <div className="algo">
        <div className="trace">
          <small>
            Step {k + 1} / {events.length}
          </small>
          <p>
            {m < 2
              ? events.slice(0, k + 1).filter((v) => v.text.startsWith("F("))
                  .length + " calls shown"
              : k + " updates shown"}
          </p>
          <State m={m} k={k} events={events} />
          {events.slice(Math.max(0, k - 2), k + 1).map((v, j) => (
            <div key={j} style={{ marginLeft: v.d * 7 }}>
              {m < 2 ? "↳ " : ""}
              {v.text}
            </div>
          ))}
        </div>
        <pre>
          {(py ? python : js)[m].split("\n").map((line, j) => (
            <div key={j} className={e.line === j ? "lit" : ""}>
              {line}
            </div>
          ))}
        </pre>
      </div>
      <p>
        F({n}) = {String(result)} · {calls} calls · {ops} operations · depth{" "}
        {depth} · {space} slots · {time} μs
      </p>
      {events.length === 10000 && (
        <p>Trace capped at 10,000 events. Totals cover the entire run.</p>
      )}
    </article>
  );
}
export function Challenge({ home = false }: { home?: boolean }) {
  const [a, A] = useState(0),
    [b, B] = useState(3),
    [n, N] = useState(6),
    [py, P] = useState(false),
    [active, go] = useState(true);
  const max = useMemo(
      () => Math.max(...[a, b].map((m) => run(m, n).events.length)) - 1,
      [a, b, n],
    ),
    { i, controls, set } = usePlay(max, 0, 350);
  return (
    <>
      <div className="tools">
        {!home &&
          [a, b].map((v, j) => (
            <select
              aria-label={"Method " + (j + 1)}
              value={v}
              key={j}
              onChange={(e) => {
                (j ? B : A)(+e.target.value);
                set(0);
                N(Math.min(n, 25));
              }}
            >
              {methods.map((s, k) => (
                <option key={s} value={k}>
                  {s}
                </option>
              ))}
            </select>
          ))}
        <button onClick={() => P(!py)}>
          {py ? "Switch to JavaScript" : "Switch to Python"}
        </button>
        <button onClick={() => go(!active)}>{active ? "Cancel" : "Run"}</button>
      </div>
      <Slider
        name="Input n"
        max={!a || !b ? 25 : 100}
        v={n}
        on={(v) => {
          N(Math.floor(v));
          set(0);
        }}
      />
      {active && (
        <>
          {controls}
          <Slider name="Step" v={i} max={max} on={set} />
          {[a, b].map((m, j) => (
            <Method key={j + "-" + m + "-" + n} m={m} n={n} i={i} py={py} />
          ))}
        </>
      )}
      <p>
        Naive recursion stops at 25 to bound exponential work. Playback shares a
        step counter. Shorter runs hold their final state.
      </p>
    </>
  );
}
export default function Algorithms() {
  return (
    <>
      <section className="dark">
        <div className="wrap">
          <small>Algorithms</small>
          <h1>
            The cost of finding a number<span>.</span>
          </h1>
          <Challenge />
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>Where the time goes.</h2>
          <p>
            Calls include the initial function and matrix helpers. Operations
            count term arithmetic, excluding loop bookkeeping. Depth includes
            the first frame. Space estimates peak working slots, including cache
            and stack. Browser timings average instrumented JavaScript runs in a
            worker without animation delays.
          </p>
          {methods.map((v, i) => (
            <div className="row" key={v}>
              {v} ·{" "}
              {["O(φⁿ)", "O(n)", "O(n)", "O(n)", "O(log n)", "O(log n)"][i]}
              <div
                style={{
                  height: 8,
                  background: "#003bdc",
                  width: [100, 38, 38, 38, 12, 12][i] + "%",
                }}
              />
            </div>
          ))}
          <p>
            Bars group arithmetic growth rates qualitatively. Use iteration for
            a running sequence and doubling for a distant term. Large integers
            grow with n, so multiplication itself becomes more expensive.
          </p>
        </div>
      </section>
    </>
  );
}
