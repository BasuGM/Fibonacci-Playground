export const methods = [
  "Naive recursion",
  "Memoization",
  "Dynamic programming",
  "Iteration",
  "Matrix exponentiation",
  "Fast doubling",
];
export function run(m: number, n: number, trace = true) {
  let calls = 0,
    ops = 0,
    depth = 0,
    space = 0;
  const events: { line: number; text: string; d: number }[] = [],
    cache = new Map<number, bigint>();
  function emit(line: number, d: number, ...values: unknown[]) {
    if (trace && events.length < 10000)
      events.push({ line, d, text: values.join(" ") });
  }
  function rec(k: number, d: number): bigint {
    calls++;
    depth = Math.max(depth, d);
    emit(1, d, "F(" + k + ")");
    if (k < 2) return BigInt(k);
    if (m && cache.has(k)) {
      emit(2, d, "cached", k, cache.get(k));
      return cache.get(k)!;
    }
    const v = rec(k - 1, d + 1) + rec(k - 2, d + 1);
    ops++;
    if (m) cache.set(k, v);
    emit(m ? 3 : 2, d, k, "→", v);
    return v;
  }
  let result = 0n;
  if (m < 2) {
    result = rec(n, 1);
    space = depth + cache.size;
  } else {
    calls = depth = 1;
    emit(1, 1, "n =", n);
    if (m === 2) {
      const a = [0n, 1n];
      for (let i = 2; i <= n; i++) {
        a.push(a[i - 1] + a[i - 2]);
        ops++;
        emit(3, 1, "table", ...a);
      }
      result = a[n];
      space = a.length;
    }
    if (m === 3) {
      let a = 0n,
        b = 1n;
      for (let i = 0; i < n; i++) {
        [a, b] = [b, a + b];
        ops++;
        emit(3, 1, "a =", a, "b =", b);
      }
      result = a;
      space = 2;
    }
    if (m === 4) {
      function mul([a, b, c, d]: bigint[], [e, f, g, h]: bigint[]) {
        calls++;
        depth = 2;
        ops += 12;
        return [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h];
      }
      let r = [1n, 0n, 0n, 1n],
        q = [1n, 1n, 1n, 0n];
      while (n) {
        if (n % 2) {
          r = mul(r, q);
          emit(4, 1, "R", ...r);
        }
        q = mul(q, q);
        n = Math.floor(n / 2);
        emit(5, 1, "Q", ...q, "n", n);
      }
      result = r[1];
      space = 12;
    }
    if (m === 5) {
      let a = 0n,
        b = 1n;
      for (const bit of n.toString(2)) {
        const c = a * (2n * b - a),
          d = a * a + b * b;
        ops += 6;
        emit(3, 1, "bit", bit, "c", c, "d", d);
        [a, b] = bit === "1" ? [d, c + d] : [c, d];
        ops += +bit;
        emit(4, 1, "a", a, "b", b);
      }
      result = a;
      space = 4;
    }
  }
  emit(-1, 1, "Result", result);
  return { result, calls, ops, depth, space, events };
}
