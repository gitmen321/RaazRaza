import { projects } from "../src/data.ts";
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : "";
const font = readdirSync("dist/assets").find((name) => name.endsWith(".woff2"));
const html = readFileSync("dist/index.html", "utf8").replace(
  "</head>",
  font
    ? '<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/' +
        font +
        '"></head>'
    : "</head>",
);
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
      .replace(
        '<div id="root"></div>',
        route === "/"
          ? '<div id="root"><header><div class="bar"><a class="name" href="/">Muhammad Raz</a></div></header><main><section id="home"><canvas width="720" height="760" aria-hidden="true"></canvas><div><h1>hey, i\'m <em>raz.</em></h1><div class="role">Backend-focused software engineer</div><p>I build reliable APIs, data integrations and full-stack products. My work spans deployed fuel-station software, transactional booking systems, and practical AI tools using Python, Node.js and PostgreSQL.</p><div class="actions"><a class="cta" href="mailto:raazraz621@gmail.com">Say hello</a></div></div></section></main></div>'
          : '<div id="root"></div>',
      )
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
