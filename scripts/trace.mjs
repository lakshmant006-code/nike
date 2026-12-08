// Records a Slow 4G phone trace of the page and reports what moves the size grid.
// Settings come from "Web Platform Slow 4G Mobile Check Profile.yaml":
//   375 x 812 CSS px, device scale factor 3, mobile on,
//   Slow 4G for a real (DevTools) throttled browser: 562.5 ms request latency,
//   1474.56 Kbps down, 675 Kbps up, and a 4x CPU slowdown. Cold load (cache off).
// Usage: node scripts/trace.mjs [label] [url]
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const label = process.argv[2] ?? "run";
const url = process.argv[3] ?? "http://localhost:3000/";
const chromePath = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const outDir = path.resolve("traces");
fs.mkdirSync(outDir, { recursive: true });

const kbpsToBytes = (kbps) => (kbps * 1024) / 8;

const browser = await puppeteer.launch({ executablePath: chromePath, headless: true, args: ["--no-first-run"] });
const page = await browser.newPage();
const cdp = await page.createCDPSession();

await page.emulate({
  viewport: { width: 375, height: 812, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  userAgent:
    "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
});
await cdp.send("Network.enable");
await cdp.send("Network.clearBrowserCache");
await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
await page.emulateNetworkConditions({
  download: kbpsToBytes(1474.56),
  upload: kbpsToBytes(675),
  latency: 562.5,
});
await page.emulateCPUThrottling(4);

// Watch the page from the very first frame: every layout shift, the grid's top edge on
// every frame, and the largest-content element.
await page.evaluateOnNewDocument(() => {
  const w = window;
  w.__shifts = [];
  w.__gridTops = [];
  w.__lcp = null;
  const describe = (n) => {
    if (!n || n.nodeType !== 1) return n ? n.nodeName : null;
    const t = n.closest && n.closest("[data-testid]");
    const id = n.getAttribute && n.getAttribute("data-testid");
    return [n.nodeName.toLowerCase(), n.className && typeof n.className === "string" ? "." + n.className.split(" ").join(".") : "", id ? `[data-testid=${id}]` : "", !id && t ? ` in [data-testid=${t.getAttribute("data-testid")}]` : ""].join("");
  };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      w.__shifts.push({
        value: e.value,
        time: Math.round(e.startTime),
        hadRecentInput: e.hadRecentInput,
        sources: (e.sources || []).map((s) => ({ node: describe(s.node), from: s.previousRect && Math.round(s.previousRect.top), to: s.currentRect && Math.round(s.currentRect.top) })),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    const e = list.getEntries().at(-1);
    if (e) w.__lcp = { time: Math.round(e.startTime), size: e.size, element: describe(e.element) };
  }).observe({ type: "largest-contentful-paint", buffered: true });
  const tick = () => {
    const g = document.querySelector('[data-testid="size-grid"]');
    if (g) {
      const top = Math.round((g.getBoundingClientRect().top + window.scrollY) * 100) / 100;
      const last = w.__gridTops.at(-1);
      if (!last || last.top !== top) w.__gridTops.push({ time: Math.round(performance.now()), top });
    }
    if (performance.now() < 30000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

const traceFile = path.join(outDir, `${label}-trace.json`);
await page.tracing.start({ path: traceFile, screenshots: true });
const t0 = Date.now();
await page.goto(url, { waitUntil: "load", timeout: 120000 });
const loadMs = Date.now() - t0;
await new Promise((r) => setTimeout(r, 4000)); // let late fonts, images and scripts settle
await page.tracing.stop();

const result = await page.evaluate(() => {
  const w = window;
  const rect = (el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 }; };
  const buttons = [...document.querySelectorAll('[data-testid="size-button"], [data-testid="size-button-sold-out"]')].map(rect);
  const ids = ["size-grid", "size-button", "size-button-sold-out", "main-photo", "price"];
  return {
    testids: Object.fromEntries(ids.map((id) => [id, document.querySelectorAll(`[data-testid="${id}"]`).length])),
    gridTops: w.__gridTops,
    shifts: w.__shifts,
    cls: w.__shifts.filter((s) => !s.hadRecentInput).reduce((a, s) => a + s.value, 0),
    lcp: w.__lcp,
    buttonMinPx: Math.min(...buttons.map((b) => Math.min(b.w, b.h))),
    buttonCount: buttons.length,
    fonts: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family),
  };
});

// Cross-check with the trace file itself: LayoutShift events recorded by Chrome.
const trace = JSON.parse(fs.readFileSync(traceFile, "utf8"));
const traceShifts = (trace.traceEvents || trace).filter((e) => e.name === "LayoutShift").length;

const tops = result.gridTops.map((g) => g.top);
const report = {
  label,
  url,
  settings: { viewport: "375x812", deviceScaleFactor: 3, mobile: true, network: "Slow 4G (562.5 ms, 1474.56 Kbps down, 675 Kbps up)", cpuSlowdown: 4, cache: "off" },
  loadMs,
  gridTopFirstPaint: tops[0],
  gridTopLoaded: tops.at(-1),
  gridShiftPx: tops.length ? Math.round((Math.max(...tops) - Math.min(...tops)) * 100) / 100 : null,
  traceLayoutShiftEvents: traceShifts,
  ...result,
  traceFile: path.relative(process.cwd(), traceFile),
};
fs.writeFileSync(path.join(outDir, `${label}-result.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
