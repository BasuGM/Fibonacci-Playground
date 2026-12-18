import { F, choose, gold, period, ratio } from "../math";
export function Preview({ j }: { j: number }) {
  const ink = ["#24d3fa", "#ffa933", "#b998ff"][j % 3],
    arr = (n: number) => Array.from({ length: n }, (_, k) => k);
  const nums =
    j === 13
      ? [2, 3, 5, 13, 89, 233]
      : j === 8
        ? [89, 8, 3]
        : arr(8).map((k) => F(k + 1));
  function pt(t: number, r: number) {
    return [
      +(160 + r * Math.cos(t)).toFixed(3),
      +(92 + r * Math.sin(t)).toFixed(3),
    ];
  }
  return (
    <svg viewBox="0 0 320 185" aria-hidden>
      <g fill={ink}>
        {[0, 8, 11, 13].includes(j) ? (
          nums.map((n, i) => (
            <g
              key={n + "-" + i}
              transform={
                "translate(" +
                (160 + (i - (nums.length - 1) / 2) * 34) +
                ",110)"
              }
            >
              <rect
                y={-12 - Math.sqrt(n) * 5}
                width="25"
                x="-13"
                height={12 + Math.sqrt(n) * 5}
                fill={j === 11 && n % 3 === 0 ? "white" : ink}
              />
              <text fontSize={13} textAnchor="middle" y="24">
                {n}
              </text>
            </g>
          ))
        ) : j === 1 || j === 12 || j === 14 ? (
          <>
            {arr(j === 1 ? 1 : 3).map((l) => (
              <polyline
                key={l}
                fill="none"
                stroke={[ink, "white", "#24d3fa"][l]}
                strokeWidth="2"
                points={arr(14)
                  .map((k) => [
                    30 + 20 * k,
                    j === 1
                      ? 92 - (ratio(k + 1)! - 1.618) * 100
                      : 153 - 120 * (k / 13) ** [1, 2, 6][l],
                  ])
                  .join(" ")}
              />
            ))}
            <path stroke="white" strokeDasharray="3 6" d="M20 92H300" />
          </>
        ) : j === 2 || j === 3 || j === 9 ? (
          <>
            {[
              [55, 27, 130],
              [185, 27, 80],
              [215, 107, 50],
              [185, 127, 30],
              [185, 107, 20],
              [205, 107, 10],
              [205, 117, 10],
            ].map(([x, y, w]) => (
              <rect
                key={`${x},${y}`}
                x={x}
                y={y}
                width={w}
                height={w}
                stroke={ink}
                fill={j === 9 ? ink + "55" : "none"}
              />
            ))}
            {j !== 9 && (
              <path
                stroke="white"
                strokeWidth="2"
                fill="none"
                d="M55 157 A130 130 0 0 1 185 27 A80 80 0 0 1 265 107 A50 50 0 0 1 215 157 A30 30 0 0 1 185 127 A20 20 0 0 1 205 107 A10 10 0 0 1 215 117 A10 10 0 0 1 205 127"
              />
            )}
            {j === 3 && (
              <polyline
                points={arr(170)
                  .map((k) => pt(k / 14, 2 * Math.exp(k / 45)))
                  .join(" ")}
                stroke={ink}
                fill="none"
              />
            )}
          </>
        ) : j === 6 ? (
          arr(6).map((r) =>
            arr(r + 1).map((k) => (
              <text
                key={k}
                textAnchor="middle"
                fontSize="15"
                x={160 + (k - r / 2) * 31}
                y={31 + r * 26}
              >
                {choose(r, k)}
              </text>
            )),
          )
        ) : j === 7 ? (
          <polyline
            points={period(10)
              .map((n) => pt((n * Math.PI) / 5, 78))
              .join(" ")}
            stroke={ink}
            fill="none"
          />
        ) : j === 10 ? (
          <>
            <rect x={51} y={39} width={104} height={104} />
            <rect
              x={169}
              y={52}
              width={130}
              height={65}
              fill="none"
              stroke={ink}
            />
          </>
        ) : (
          arr(320).map((k) => {
            const [x, y] = pt(
              ((j === 4 ? gold : 137) * k * Math.PI) / 180,
              4.5 * Math.sqrt(k),
            );
            return <circle key={k} cx={x} cy={y} r={2 + k / 300} />;
          })
        )}
      </g>
    </svg>
  );
}
