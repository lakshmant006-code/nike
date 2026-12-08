# Pegasus 43 phone page: Slow 4G trace report

Date: 8 Dec 2026. Build: Next.js 15.5.29 production build (`npm run build`, then `npm start`), http://localhost:3000/.

## Settings (from "Web Platform Slow 4G Mobile Check Profile.yaml")

| Setting | Value |
|---|---|
| Screen | 375 x 812 CSS px, device scale factor 3, mobile on, touch on |
| Network | Slow 4G: 562.5 ms request latency, 1,474.56 Kbps down, 675 Kbps up |
| CPU | 4x slowdown |
| Cache | Off, cleared before each load (cold load) |
| Lighthouse | The profile's `lighthouse_settings` block, unchanged (simulated throttling: 150 ms RTT, 1,638.4 Kbps, 4x CPU) |

The trace was recorded over the Chrome DevTools Protocol with `scripts/trace.mjs` (Chrome's own tracing, plus a layout-shift observer and a per-frame check of the grid's top edge). Lighthouse ran with `scripts/lighthouse.mjs`. Both can be run again with `npm run trace` and `npm run lighthouse` while `npm start` is running.

## Budget results (`speed-budget.json`)

| Budget key | Limit | Measured | Result |
|---|---|---|---|
| `performance_score_min` | 90 | **99** | Pass |
| `size_grid_shift_px_max` | 0 | **0 px** in all 3 runs | Pass |
| `size_button_min_px` | 44 | **56 px** (shorter side of the smallest of 26 buttons) | Pass |

Other numbers: layout shift score 0, Chrome trace LayoutShift events 0, first contentful paint 1.2 s, largest contentful paint 2.1 s (Lighthouse) and 1.6-1.75 s (trace runs), total blocking time 70 ms, speed index 1.2 s.

## What moved the size grid

The grid's top edge was at **614 px** from the first frame it appeared in until the end of the load, in all three runs.

| Element above the grid | Moved the grid | Why it can't move it |
|---|---|---|
| Main photo (`main-photo`) | 0 px | Fills a box fixed at 390 px tall (281 px under 700 px tall) with `next/image` `fill` and `priority` |
| Web font (Inter, stand-in for the brand font) | 0 px | Loaded through `next/font` with a size-matched fallback and `display: optional`; every line height is fixed in px |
| Price (`price`) | 0 px | Rendered on the server, so $140 is in the first HTML; its line is fixed at 24 px |
| Name, colour and launch-date lines | 0 px | Rendered on the server inside a block fixed at 112 px; each line is one line only (`nowrap`) |
| Top bar | 0 px | Fixed at 48 px plus the safe area |
| Banners | 0 px | None on the page |
| "Select size" heading row | 0 px | Fixed at 48 px |

The largest element on the first screen was the main photo (`img[data-testid=main-photo]`), as the check expects.

## Before and after fixes

No fixes were needed: the first trace of the Next.js build already passed all three budget values, because the build followed the plan's fixed heights from the start. Before and after are therefore the same run.

| | Before fixes | After fixes |
|---|---|---|
| Performance score | 99 | No fixes needed |
| Grid shift | 0 px | No fixes needed |
| Smallest size button | 56 px | No fixes needed |

The one change made after the trace was outside the Next.js app: the five `data-testid`s were added to the static `pegasus-43-phone-page.html` too (22 `size-button`, 4 `size-button-sold-out`, 1 each of `size-grid`, `main-photo` and `price`).

## Test IDs in the first HTML

`size-grid` 1, `size-button` 22, `size-button-sold-out` 4, `main-photo` 1, `price` 1. The 4 sold-out buttons are M 3.5, 10, 15.5 and 16; they stay in the grid and stay tappable (`aria-disabled`, not `disabled`).

## What this doesn't cover

- The main photo is still the SVG drawing. A real product photo is heavier; its space is already held, so it can't move the grid, but it may raise the largest-paint time. Trace again when it's added.
- Inter stands in for the brand font. Swap in the real font through `next/font` and trace again.
- Price and stock come from `data/stock.json` at build time. A live price or stock feed has not been tested.
- These are lab runs on this computer, not on a real phone.

## Files

- `traces/slow4g-run1-trace.json.gz`: Chrome trace of run 1; open it in Chrome DevTools, Performance panel, "Load profile".
- `traces/slow4g-run1-result.json`, `slow4g-run2-result.json`, `slow4g-run3-result.json`: per-run results.
- `traces/slow4g-run1-lighthouse.html` and `.json`: the Lighthouse report.
