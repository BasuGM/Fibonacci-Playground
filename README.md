# Fibonacci Playground

[**Open the live site ↗**](https://basugm.github.io/Fibonacci-Playground/) · [Explore](https://basugm.github.io/Fibonacci-Playground/explore/) · [Playground](https://basugm.github.io/Fibonacci-Playground/playground/) · [Algorithms](https://basugm.github.io/Fibonacci-Playground/algorithms/) · [Learn](https://basugm.github.io/Fibonacci-Playground/learn/)

[![Fibonacci homepage with a dotted spiral and the headline Two numbers. Infinite possibilities.](docs/images/hero.png)](https://basugm.github.io/Fibonacci-Playground/)

[![Next.js CI](https://github.com/BasuGM/Fibonacci-Playground/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/Fibonacci-Playground/actions/workflows/nextjs.yml)
[![Pages](https://github.com/BasuGM/Fibonacci-Playground/actions/workflows/pages.yml/badge.svg)](https://github.com/BasuGM/Fibonacci-Playground/actions/workflows/pages.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-151630?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-151630?logo=react)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-151630?logo=typescript)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-151630?logo=tailwindcss)

**What changes when you turn each seed by half a degree more?** Start with [137°](https://basugm.github.io/Fibonacci-Playground/playground/?mode=angle&angle=137), then select **Exact**. Watch the spokes break up as the angle approaches 137.507764°.

The [13 illustrated chapters](https://basugm.github.io/Fibonacci-Playground/#sequence) begin with 21 + 34 = 55. Follow successive ratios into geometry, compare mathematical models with real plants, and see why different algorithms take very different paths to the same number.

## Run locally

Use Node.js 22 and npm.

```sh
git clone https://github.com/BasuGM/Fibonacci-Playground.git
cd Fibonacci-Playground
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The application runs in the browser without a backend or API keys.

## Four ways to explore

### [Explore](https://basugm.github.io/Fibonacci-Playground/explore/) · 15 visualizations

![Explore gallery with number strips, a ratio chart and a Fibonacci spiral](docs/images/explore.png)

Filter by topic, open an illustration and change its inputs. Try the two spirals side by side to see where the quarter-circle construction departs from the logarithmic curve.

### [Playground](https://basugm.github.io/Fibonacci-Playground/playground/) · Six experiments

![Golden-angle seed distribution with divergence and seed controls](docs/images/playground.png)

Adjust a spiral, seed distribution, phyllotaxis model, Pisano pattern, recurrence or growth chart. Share the settings as a URL or download the artwork as a PNG.

### [Algorithms](https://basugm.github.io/Fibonacci-Playground/algorithms/) · Six methods

![Recursive calls for Fibonacci of six alongside highlighted JavaScript](docs/images/algorithms.png)

Compare recursion, memoization, dynamic programming, iteration, matrix exponentiation and fast doubling. Step through Python or JavaScript examples. Timings measure JavaScript in a worker, excluding playback delays.

### [Learn](https://basugm.github.io/Fibonacci-Playground/learn/) · Seven topic groups

![Learn page with a searchable topic list and a worked example of counting rhythms](docs/images/learn.png)

Start with poetic metre, follow the proofs and revisit an interactive example. The [reference section](https://basugm.github.io/Fibonacci-Playground/learn/#references) lists research, source photographs, authors and licences. The photographs were resized and converted to WebP. Guides are separate overlays.

## Architecture

```mermaid
flowchart TD
  N[Next.js static export] --> H[Home]
  N --> E[Explore]
  N --> P[Playground]
  N --> A[Algorithms]
  N --> L[Learn]
  H & E & P --> Lab[Shared experiment controls]
  H & E & L --> Fig[Interactive illustrations]
  Lab & Fig --> M[Shared math functions]
  M --> R[Canvas, SVG and HTML]
  H & A --> T[Execution events]
  T --> V[Visual steps and code highlights]
  T -. same algorithms without recording events .-> W[Web Worker benchmarks]
```

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Application | Next.js 16, React 19, TypeScript | Five statically exported routes |
| Presentation | Tailwind CSS 4, IBM Plex, KaTeX | Responsive layouts, numeric readouts and equations |
| Mathematics | BigInt, D3 scales | [Exact integer calculations](app/math.ts) and plot coordinates |
| Graphics | Canvas 2D, SVG, GSAP, Motion | [Dense plots](app/lab.tsx), [visual proofs](app/figures.tsx) and transitions |
| Algorithms | Web Workers, JavaScript | [Execution traces](app/methods.ts) and [timing](app/bench.worker.ts) |
| Verification | Vitest, Playwright, ESLint | Numerical checks, interaction tests and viewport checks |

### From a shared link to an image

```mermaid
flowchart LR
  URL[Experiment URL] --> Check{Valid parameter?}
  Check -->|Yes| State[Experiment settings]
  Check -->|No| Default[Use default]
  Default --> State
  Input[Controls and presets] --> State
  State --> Draw[Draw the plot]
  State --> Share[Copy link]
  Draw --> Export[Render a high-resolution PNG]
```

## Verification and deployment

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
VIEWPORT=1 npm run test:e2e
```

The browser tests serve the static export on loopback. Run `npm run screens` after building to refresh the five images in `docs/images/`.

[Next.js CI](.github/workflows/nextjs.yml) checks pushes and pull requests to `main` at both the domain root and the repository path. [Pages](.github/workflows/pages.yml) builds with the configured base path and deploys `out/` through the GitHub Pages environment on pushes to `main` or manual dispatch.

To reproduce the project-path build and check direct links, assets and workers locally, run these commands from the repository root.

```sh
NEXT_PUBLIC_BASE_PATH=/Fibonacci-Playground npm run build
PREFIX=/Fibonacci-Playground/ npm run test:e2e
```
