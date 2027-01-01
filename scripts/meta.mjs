import { projects } from "../src/data.ts";
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const origin = new URL(process.env.SITE_URL || "https://raaz-raza.vercel.app/").origin;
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
      : "Muhammad Raz | Backend & Full-Stack Software Engineer";
  const desc = p
    ? p.status + " · " + p.summary
    : i ? "Explore Muhammad Raz's backend, full-stack, mobile and applied AI engineering projects." : "Muhammad Raz builds reliable APIs, data-intensive systems and full-stack products in India.";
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
          ? '<div id="root"><header><div class="bar"><a class="name" href="/">Muhammad Raz</a></div></header><main><section id="home"><div><h1>hey, i\'m <em>raz.</em></h1><div class="role">Muhammad Raz · Backend &amp; Full-Stack Software Engineer</div><p>I build reliable APIs, data-intensive systems and full-stack products using Python, FastAPI, Node.js, TypeScript and PostgreSQL.</p><div class="actions"><a class="cta" href="/#projects">View projects</a><a href="/resume/Muhammad_Raz_Master_Resume.pdf">Resume</a></div></div></section></main></div>'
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
