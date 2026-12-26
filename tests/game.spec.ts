import { test, expect } from "@playwright/test";
test("collect all four chips, replay and exit", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Game mode" }).click();
  await expect(page.locator(".level")).toBeFocused();
  await page.screenshot({ path: "review/play.jpg", quality: 90 });
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 500)),
  );
  const robot = page.locator(".world > g").last();
  const position = () =>
    robot.evaluate((g) => (g as SVGGElement).transform.baseVal[0].matrix.e);
  const start = await position();
  await expect(page.locator(".profile")).toHaveCount(1);
  const collisions = await page.evaluate(() => {
    const blocks = Array.from(
      document.querySelectorAll("main section > :not(.arcade)"),
    ).map((el) => el.getBoundingClientRect());
    return Array.from(document.querySelectorAll(".world > g")).filter((el) => {
      const r = el.getBoundingClientRect();
      return blocks.some(
        (b) =>
          b.left < r.right &&
          b.right > r.left &&
          b.top < r.bottom &&
          b.bottom > r.top,
      );
    }).length;
  });
  expect(collisions).toBe(0);
  await page.keyboard.down("ArrowDown");
  await page.clock.runFor(550);
  await page.keyboard.up("ArrowDown");
  expect(
    await robot.evaluate((g) => g.getBoundingClientRect().bottom),
  ).toBeGreaterThan(395);
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("ArrowDown");
    await page.clock.runFor(570);
  }
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(45);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.clock.runFor(100);
  await page.evaluate(() => window.dispatchEvent(new Event("scrollend")));
  const targets = await page.locator(".chip").evaluateAll((chips) =>
    chips.map((c) => {
      const b = c.getBoundingClientRect();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 + 19 + scrollY };
    }),
  );
  expect(targets).toHaveLength(4);
  expect(targets[3].y).toBeGreaterThan(3000);
  expect(targets[0].x - start).toBeGreaterThan(950);
  for (const [i, target] of targets.entries()) {
    await page.evaluate(
      (y) => window.scrollTo({ top: y - 290, behavior: "instant" }),
      target.y,
    );
    await page.clock.runFor(120);
    await page.evaluate(() => window.dispatchEvent(new Event("scrollend")));
    if (i === 0)
      await page.screenshot({ path: "review/about-game.jpg", quality: 90 });
    if (i === 2)
      await page.screenshot({ path: "review/play-projects.jpg", quality: 90 });
    const ledges=await page.locator(".world > g:not(:last-child)").evaluateAll((nodes,y)=>nodes.map(node=>(node as SVGGElement).transform.baseVal[0].matrix).filter(m=>Math.abs(m.f-y)<1).map(m=>m.e),target.y);
    const from=await position();
    const dir=Math.sign(target.x-from);
    const stops=ledges.filter(x=>(x-from)*dir>10&&(target.x-x)*dir>=-1).sort((a,b)=>(a-b)*dir);
    for(const stop of stops){
      const distance=stop-await position();
      const key=distance>0?"ArrowRight":"ArrowLeft";
      await page.keyboard.down(key);
      await page.keyboard.press("Space");
      await page.clock.runFor(Math.round(Math.abs(distance)/375*1000));
      await page.keyboard.up(key);
      await page.clock.runFor(1150);
    }
    await expect(page.getByRole("status")).toContainText(i + 1 + " / 4");
  }
  await expect(page.getByRole("status")).toContainText("4 / 4");
  await page.clock.resume();
  await page.getByText("Play again").click();
  await expect(page.getByRole("status")).toContainText("0 / 4");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Game mode" })).toBeFocused();
});
test("mobile controls and exit", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 360, height: 740 },
  });
  await page.goto("http://127.0.0.1:4173/");
  await page.getByText("Game mode").tap();
  const initial = await page.locator(".world > g").last().boundingBox();
  await page.getByRole("button", { name: "Jump" }).tap();
  await page.waitForTimeout(240);
  await page.screenshot({ path: "review/play-mobile.jpg" });
  expect(
    (await page.locator(".world > g").last().boundingBox())!.y,
  ).toBeLessThan(initial!.y - 45);
  const driver = await page.context().newCDPSession(page);
  const button = await page
    .getByRole("button", { name: "Move right" })
    .boundingBox();
  const touch = { x: button!.x + 18, y: button!.y + 18 };
  const readX = () =>
    page
      .locator(".world > g")
      .last()
      .evaluate((g) => (g as SVGGElement).transform.baseVal[0].matrix.e);
  const from = await readX();
  await driver.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [touch],
  });
  await expect.poll(readX).toBeGreaterThan(from + 55);
  await driver.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForTimeout(50);
  const released = await readX();
  await page.waitForTimeout(120);
  expect(await readX()).toBe(released);
  await page.getByLabel("Toggle navigation").tap();
  await page.getByRole("link", { name: "Experience", exact: true }).tap();
  await page.getByRole("button", { name: "Resume game" }).tap();
  await expect(page.locator(".level")).toBeFocused();
  await page.getByText("Exit game").tap();
  await expect(page.locator(".level")).toHaveCount(0);
  await page.close();
});
test("portrait loads and platforms stay clear of content across breakpoints", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByText("Game mode").click();
  for (const width of [1440, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator("#about").evaluate((s) => s.scrollIntoView());
    if (width > 900)
      await page
        .locator(".profile")
        .evaluate((img: HTMLImageElement) => img.decode());
    else await expect(page.locator(".profile")).toHaveCount(0);
    await expect(page.locator(".world")).toHaveAttribute(
      "width",
      String(width),
    );
    const blocked = await page.evaluate(() => {
      const content = Array.from(
        document.querySelectorAll("main section > :not(.arcade)"),
      ).map((el) => el.getBoundingClientRect());
      return Array.from(document.querySelectorAll(".world > g")).filter((g) => {
        const box = g.getBoundingClientRect();
        return content.some(
          (c) =>
            box.left < c.right &&
            box.right > c.left &&
            box.top < c.bottom &&
            box.bottom > c.top,
        );
      }).length;
    });
    expect(blocked, "overlaps at " + width).toBe(0);
    if (width === 390)
      await page.screenshot({ path: "review/about-mobile.jpg", quality: 90 });
  }
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.getByText("Exit game").click();
  await page.locator("#about").evaluate((s) => s.scrollIntoView());
  await page.screenshot({ path: "review/about.jpg", quality: 92 });
});
test("robot falls when both feet clear a section platform", async ({page})=>{
  await page.clock.install();
  await page.setViewportSize({width:1366,height:900});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByText("Game mode").click();
  await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+500)));
  const chip=page.locator(".chip").first();
  const row=await chip.evaluate(el=>(el.parentNode as SVGGElement).transform.baseVal[0].matrix.f);
  await page.evaluate(y=>window.scrollTo({top:y-290,behavior:"instant"}),row);
  await page.clock.runFor(100);
  await page.evaluate(()=>window.dispatchEvent(new Event("scrollend")));
  const feet=()=>page.locator(".world > g").last().evaluate(el=>(el as SVGGElement).transform.baseVal[0].matrix.f);
  expect(await feet()).toBe(row);
  await page.keyboard.down("ArrowRight");
  await page.clock.runFor(160);
  await page.keyboard.up("ArrowRight");
  await page.clock.runFor(180);
  expect(await feet()).toBeGreaterThan(row+20);
});
