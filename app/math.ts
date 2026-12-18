export const phi = (1 + Math.sqrt(5)) / 2,
  gold = 360 / phi ** 2;
export function fib(n: number): bigint {
  let a = 0n,
    b = 1n;
  for (const bit of n.toString(2)) {
    let c = a * (2n * b - a),
      d = a * a + b * b;
    [a, b] = bit === "1" ? [d, c + d] : [c, d];
  }
  return a;
}
export const F = (n: number) => Number(fib(n));
export function ratio(n: number) {
  return n < 1 ? null : F(n + 1) / F(n);
}
export function period(m: number) {
  let a = 0,
    b = 1;
  const out = [];
  do {
    out.push(a);
    [a, b] = [b, (a + b) % m];
  } while (a || b !== 1);
  return out;
}
export function zeck(n: number) {
  const out: number[] = [];
  for (let i = 2; F(i) <= n; i++) out.unshift(F(i));
  return out.map((v) => {
    if (v > n) return 0;
    n -= v;
    return v;
  });
}
export function choose(n: number, k: number) {
  let a = 1;
  for (let i = 1; i <= k; i++) a = (a * (n + 1 - i)) / i;
  return Math.round(a);
}
export function series(seed: number[], c: number[], n: number) {
  const a = seed.map(BigInt);
  while (a.length < n)
    a.push(c.reduce((s, v, j) => s + BigInt(v) * a[a.length - j - 1], 0n));
  return a;
}
export function digits(n: number) {
  return n < 3 ? 1 : Math.floor(n * Math.log10(phi) - Math.log10(5) / 2) + 1;
}
