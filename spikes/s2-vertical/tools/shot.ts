// Spike helper: screenshot a local HTML file (or an image wrapped in HTML) with the HyperFrames Chrome.
// usage: bun shot.ts <in.html> <out.png> <w> <h> [--transparent]
import { resolve } from "node:path";
import puppeteer from "../../../../../core/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
import { hyperframesBrowserPath } from "../../../../../core/src/render/hyperframes.ts";

const [inFile, outFile, w, h, flag] = process.argv.slice(2);
if (!inFile || !outFile || !w || !h) throw new Error("usage: bun shot.ts <in.html> <out.png> <w> <h> [--transparent]");
const browser = await puppeteer.launch({ executablePath: await hyperframesBrowserPath(), headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: Number(w), height: Number(h), deviceScaleFactor: 1 });
  await page.goto(`file://${resolve(inFile)}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(outFile) as `${string}.png`, omitBackground: flag === "--transparent" });
} finally {
  await browser.close();
}
