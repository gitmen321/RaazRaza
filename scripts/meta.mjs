import { projects } from "../src/data.ts";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : "";
const html = readFileSync("dist/index.html", "utf8");
const routes = [
  "/",
  "/projects",
  ...projects.map((p) => "/projects/" + p.slug),
];
for (const [i, route] of routes.entries()) {
  const p = projects[i - 2];
  const title = p
    ? p.title + " | Muhammad Raz"
    : i
      ? "All projects | Muhammad Raz"
      : "Muhammad Raz | Backend-Focused Software Engineer";
  const desc = p
    ? p.status + " · " + p.summary
    : "Muhammad Raz builds backend APIs, data integrations, full-stack products and applied AI systems in India.";
  const dir = "dist" + route;
  mkdirSync(dir, { recursive: true });
  const extra =
    '<meta property="og:title" content="' +
    title +
    '"><meta property="og:description" content="' +
    desc +
    '">' +
    (origin
      ? '<link rel="canonical" href="' +
        origin +
        route +
        '"><meta property="og:url" content="' +
        origin +
        route +
        '">'
      : "");
  writeFileSync(
    dir + "/index.html",
    html
      .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
      .replace(
        /name="description" content="[^"]*"/,
        'name="description" content="' + desc + '"',
      )
      .replace("/social-preview.png", origin + "/social-preview.png")
      .replace("</head>", extra + "</head>"),
  );
}
if (origin)
  writeFileSync(
    "dist/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      routes.map((r) => "<url><loc>" + origin + r + "</loc></url>").join("") +
      "</urlset>",
  );
