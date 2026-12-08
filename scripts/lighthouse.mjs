// Runs Lighthouse (performance only) with the lighthouse_settings block from
// "Web Platform Slow 4G Mobile Check Profile.yaml", unchanged.
// Usage: node scripts/lighthouse.mjs [label] [url]
import fs from "node:fs";
import path from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const label = process.argv[2] ?? "run";
const url = process.argv[3] ?? "http://localhost:3000/";
const outDir = path.resolve("traces");
fs.mkdirSync(outDir, { recursive: true });

const settings = {
  formFactor: "mobile",
  throttlingMethod: "simulate",
  throttling: {
    rttMs: 150,
    throughputKbps: 1638.4,
    requestLatencyMs: 562.5,
    downloadThroughputKbps: 1474.56,
    uploadThroughputKbps: 675,
    cpuSlowdownMultiplier: 4,
  },
  screenEmulation: { width: 375, height: 812, deviceScaleFactor: 3, mobile: true, disabled: false },
  onlyCategories: ["performance"],
};

const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  chromeFlags: ["--headless=new", "--no-first-run"],
});
try {
  const runnerResult = await lighthouse(url, { port: chrome.port, output: ["json", "html"], logLevel: "error" }, { extends: "lighthouse:default", settings });
  const lhr = runnerResult.lhr;
  const [json, html] = runnerResult.report;
  fs.writeFileSync(path.join(outDir, `${label}-lighthouse.json`), json);
  fs.writeFileSync(path.join(outDir, `${label}-lighthouse.html`), html);
  const a = lhr.audits;
  const lcpEl = a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node;
  const summary = {
    label,
    performanceScore: Math.round(lhr.categories.performance.score * 100),
    fcp: a["first-contentful-paint"].displayValue,
    lcp: a["largest-contentful-paint"].displayValue,
    tbt: a["total-blocking-time"].displayValue,
    cls: a["cumulative-layout-shift"].displayValue,
    speedIndex: a["speed-index"].displayValue,
    lcpElement: lcpEl ? { selector: lcpEl.selector, snippet: lcpEl.snippet } : null,
    runWarnings: lhr.runWarnings,
  };
  fs.writeFileSync(path.join(outDir, `${label}-lighthouse-summary.json`), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
} finally {
  await chrome.kill();
}
