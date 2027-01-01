import { test, expect } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../src/data";
test("responsive layouts and reduced motion", async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("canvas").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({
      path: "review/home-" + width + ".jpg",
      quality: 90,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (width === 375 || width === 1440) {
      await page.locator("#projects").scrollIntoViewIfNeeded();
      await page.evaluate(() =>
        document.querySelector("#projects")!.scrollIntoView(),
      );
      await page.screenshot({ path: "review/work-" + width + ".jpg" });
      if (width === 375) await page.getByLabel("Toggle navigation").click();
      await page.getByRole("link", { name: "Experience", exact: true }).click();
      await page.getByRole("tab").first().focus();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("tabpanel")).toContainText(
        "Mobile Application Developer",
      );
      await expect(page.locator(".featured-card")).toHaveCount(4);
      await page.locator(".featured-card").nth(1).getByText("Read case study").click();
      await page.reload();
      await expect(page.locator("h1")).toHaveText("Tailor AI Assistant");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  }
});
test("index, keyboard, direct routes, PDF and accessibility", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("h1").waitFor();
  const pdf = "public/resume/Muhammad_Raz_Master_Resume.pdf";
  if (existsSync(pdf))
    expect(await (await page.request.get(pdf.slice(6))).body()).toEqual(
      readFileSync(pdf),
    );
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  console.log(
    results.violations.map((v) => [
      v.id,
      v.nodes[0].target,
      v.nodes[0].failureSummary,
    ]),
  );
  await page.getByText("View all projects →").click();
  await expect(page.locator("article")).toHaveCount(12);
  await page.getByRole("button", { name: "Mobile" }).click();
  await expect(page.locator("article")).toHaveCount(2);
  for (const category of ["Client Work", "Full-Stack", "Backend", "AI", "In Progress"]) {
    await page.getByRole("button", { name: category, exact: true }).click();
    expect(await page.locator("article").count()).toBeGreaterThan(0);
  }
  for (const slug of [
    "station-command",
    "merrycircle",
    "procurement-intelligence",
    "request-a-quote",
  ]) {
    await page.goto("/projects/" + slug);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("h2")).toHaveCount(7);
  }
  for (const project of projects) {
    await page.goto("/projects/" + project.slug);
    await expect(page.locator("h1")).toHaveText(project.title);
  }
  await page.goto("/missing");
  await expect(page.locator("h1")).toContainText("404");
  expect(results.violations).toHaveLength(0);
});

test("portrait motion, offscreen pause and social card", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto("/");
  const canvas = page.locator("canvas");
  await canvas.waitFor();
  const sample = () =>
    canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const before = await sample();
  await page.waitForTimeout(1600);
  expect(await sample()).not.toBe(before);
  await page.evaluate(() =>
    document.getElementById("about")!.scrollIntoView({ behavior: "instant" }),
  );
  await page.waitForTimeout(250);
  const paused = await sample();
  await page.waitForTimeout(200);
  expect((await sample()) === paused).toBeTruthy();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.querySelector("h1")!.textContent = "Muhammad Raz";
    document.querySelector(".role")!.textContent = "Backend & Full-Stack Software Engineer";
  });
  await page.addStyleTag({
    content:
      "header,.arcade,.actions,.minor,#home p{display:none}main{padding:0}#home{height:630px;padding:0}h1{color:#64ffda;font-size:72px}.role{font-size:31px}",
  });
  await page.waitForTimeout(200);
  await page.evaluate(() => window.scrollTo({top: 0, behavior: "instant"}));
  await page.screenshot({ path: "review/social-preview.png" });
});
