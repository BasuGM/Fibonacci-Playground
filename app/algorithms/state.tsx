type Event = { text: string; d: number; line: number };
export function State({
  events,
  k,
  m,
}: {
  events: Event[];
  k: number;
  m: number;
}) {
  const current = events[k],
    words = current.text.split(" ");
  if (m >= 2)
    return (
      <div
        className="registers"
        style={{
          gridTemplateColumns:
            m === 4 ? "repeat(2,1fr)" : "repeat(auto-fit,minmax(72px,1fr))",
        }}
      >
        {words
          .filter((w) => /^\d+$/.test(w))
          .slice(-10)
          .map((w, j) => (
            <div key={j}>
              <small>
                {m === 2
                  ? "i " + (Math.max(0, words.length - 11) + j)
                  : m === 4
                    ? words[0] + Math.floor(j / 2) + (j % 2)
                    : ["a", "b", "d"][j]}
              </small>
              {w}
            </div>
          ))}
      </div>
    );
  const nodes: { x: number; y: number; text: string; p: number }[] = [],
    stack: number[] = [];
  for (let i = 0; i <= k && nodes.length < 63; i++) {
    const { text, d } = events[i];
    if (!text.startsWith("F(")) continue;
    const parent = stack[d - 1] ?? -1;
    const x =
      parent < 0
        ? 300
        : nodes[parent].x +
          ((nodes.some((n) => n.p === parent) ? 1 : -1) * 300) / 2 ** (d - 1);
    stack[d] = nodes.length;
    nodes.push({ x, y: 20 + 42 * (d - 1), text, p: parent });
  }
  return (
    <svg viewBox="0 0 600 242" aria-label="First six levels of calls">
      {nodes
        .filter((n) => n.y < 242)
        .map(({ x, y, text, p }, j) => (
          <g key={j}>
            {p >= 0 && (
              <line
                stroke="#24d3fa"
                x1={nodes[p].x}
                y1={nodes[p].y}
                x2={x}
                y2={y}
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={y > 200 ? 8 : 15}
              fill={j === nodes.length - 1 ? "#ffae34" : "#24d3fa"}
            />
            <text
              fill="#151630"
              fontSize="13"
              x={x}
              y={y + 4}
              textAnchor="middle"
            >
              {text.slice(2, -1)}
            </text>
          </g>
        ))}
    </svg>
  );
}
