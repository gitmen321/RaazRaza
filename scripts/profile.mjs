import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const root = resolve("dist");
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = resolve(
    root,
    "." + (pathname === "/" ? "/index.html" : pathname),
  );
  if (!file.startsWith(root + sep)) return res.writeHead(404).end();
  try {
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".html": "text/html",
        ".css": "text/css",
        ".webp": "image/webp",
      }[extname(file)] || "application/octet-stream",
    );
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 1366]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: width === 390,
    });
    const c = await p.context().newCDPSession(p);
    await c.send("Emulation.setCPUThrottlingRate", {
      rate: width === 390 ? 4 : 1,
    });
    await p.goto("http://127.0.0.1:" + server.address().port);
    await p.waitForTimeout(900);
    await p.locator("#about").scrollIntoViewIfNeeded();
    await p.waitForTimeout(300);
    const metrics = await p.evaluate(() => ({
      paint: performance.getEntriesByName("first-contentful-paint")[0]
        ?.startTime,
      portraitBytes: performance
        .getEntriesByType("resource")
        .filter((r) => r.name.includes("/portrait-"))
        .reduce((s, r) => s + r.encodedBodySize, 0),
    }));
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await p.getByRole("button", { name: "Game mode" }).click();
    const robot = p.locator(".world > g").last();
    const pos = () => robot.evaluate((g) => g.transform.baseVal[0].matrix.e);
    const x = await pos();
    if (width === 390) {
      const b = await p.getByLabel("Move right").boundingBox();
      await c.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: b.x + 20, y: b.y + 20 }],
      });
    } else await p.keyboard.down("ArrowRight");
    await p.waitForTimeout(250);
    if (width === 390)
      await c.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    else await p.keyboard.up("ArrowRight");
    console.log(
      width,
      metrics,
      "right displacement",
      Math.round((await pos()) - x),
    );
    await p.close();
  }
} finally {
  await browser.close();
  server.close();
}
