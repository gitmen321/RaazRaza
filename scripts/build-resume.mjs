import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Muhammad Raz - Resume</title>
<style>
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { font: 9.4pt/1.31 Arial, Helvetica, sans-serif; color: #17243b; margin: 0; }
h1 { font-size: 20pt; line-height: 1.1; margin: 0 0 2mm; }
h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: .055em; border-bottom: 1px solid #91b6b5; padding-bottom: 1mm; margin: 4mm 0 2mm; color: #0d5c60; }
h3 { font-size: 9.7pt; margin: 0; }
p { margin: 0 0 1.6mm; }
ul { margin: 1mm 0 0; padding-left: 4.5mm; }
li { margin: 0 0 1.25mm; }
a { color: #075c68; text-decoration: none; }
.top { display: flex; justify-content: space-between; align-items: baseline; }
.role { font-weight: bold; font-size: 10.5pt; }
.meta { display: flex; gap: 4mm; flex-wrap: wrap; font-size: 8.7pt; margin: 1.5mm 0 3mm; }
.entry { margin-bottom: 2.2mm; }
.entry-head { display: flex; justify-content: space-between; gap: 5mm; }
.entry-head span { white-space: nowrap; font-size: 8.5pt; }
.project { margin-bottom: 2.5mm; }
.project .label { font-size: 8.5pt; color: #40546b; }
.skill { margin-bottom: 1.3mm; }
</style>
<body>
<h1>Muhammad Raz</h1>
<div class="role">Backend &amp; Full-Stack Software Engineer</div>
<div class="meta"><span>India</span><a href="mailto:raazraz621@gmail.com">raazraz621@gmail.com</a><a href="https://raaz-raza.vercel.app/">Portfolio</a><a href="https://github.com/gitmen321">GitHub</a><a href="https://www.linkedin.com/in/muhammad-raz-ch-a77535277/">LinkedIn</a></div>
<p>2+ years of hands-on software engineering including freelance client projects; 21 months in formal roles. Build reliable APIs, data integrations and full-stack products with Python, FastAPI, TypeScript, Node.js and PostgreSQL. Open to suitable India and UAE roles; UAE employment visa sponsorship required.</p>

<h2>Professional Experience</h2>
<div class="entry"><div class="entry-head"><h3>Forward Deployed Engineer | Emilda &amp; Co</h3><span>Aug 2025 - Aug 2026</span></div><ul>
<li>Translated stakeholder needs into client-facing fuel-station, procurement and CRM software; designed APIs, PostgreSQL schemas, permissions and deployed workflows.</li>
<li>Built Python POS/BOS ingestion through SQLite, Supabase Edge Functions and PostgreSQL for two vendor environments; one station handled 1,700+ daily transactions. Backfilled six years with bounded batches, timestamp checkpoints and idempotent writes.</li>
<li>Delivered role-based operations for roughly 15 staff and RLS across 30+ tables; integrated AWS Rekognition Face Liveness and face-recognition attendance.</li>
<li>Built 15+ FastAPI endpoints and a seven-node LangGraph procurement workflow; deterministic purchase calculations evaluated on 893,437 historical sales rows and 2,350 replayed purchases, with manager review.</li>
</ul></div>
<div class="entry"><div class="entry-head"><h3>Mobile Application Developer | White Matrix Software Solutions</h3><span>Sep 2024 - Jun 2025</span></div><ul>
<li>Progressed from internship to full-time after two months. Contributed Flutter Android/iOS features for fleet-management and e-commerce apps, integrated REST APIs and diagnosed integration issues. Used AWS S3 and EC2 at company level.</li>
</ul></div>

<h2>Selected Projects</h2>
<div class="project"><h3>MerryCircle <span class="label">| Live product, active development</span></h3><p>FastAPI, async SQLAlchemy, PostgreSQL, React/TypeScript. Built race-safe booking holds with row locks, scoped idempotent requests with replay/conflict handling, keyset discovery and durable notification jobs. Redis cache/rate-limit design tested; payments and refunds simulated. <a href="https://merrycircle-frontend.vercel.app/">Live</a> · <a href="https://github.com/gitmen321/merrycircle-server">Backend GitHub</a> · <a href="https://github.com/gitmen321/merrycircle-frontend">Frontend GitHub</a></p></div>
<div class="project"><h3>Tailor AI Assistant <span class="label">| Public project</span></h3><p>Built a Malayalam sewing-machine guidance PWA inspired by helping my mother. React, Supabase Edge Functions, PostgreSQL/pgvector and Gemini; exact brand/model filtering precedes similarity search, with uncertainty flags. Independent guide, not an official manual. <a href="https://tailoraichatbot.vercel.app/">Live (sign-in)</a> · <a href="https://github.com/gitmen321/tailor_ai_chatbot">GitHub</a></p></div>
<div class="project"><h3>Procurement Intelligence Engine <span class="label">| Evaluated client prototype, private source</span></h3><p>Separated deterministic buy/no-buy, quantity and price calculations from LLM explanation in a FastAPI/LangGraph workflow. Evaluated 893,437 historical sales rows and 2,350 purchase replays; no verified live savings or production decision automation.</p></div>
<div class="project"><h3>Station Command <span class="label">| Deployed client work, private source</span></h3><p>Built resilient fuel-station ingestion and React operations dashboards. One station processed 1,700+ daily transactions; six-year backfill used checkpoints and idempotent upserts. Role-based workflows, PostgreSQL RLS and manual fallback supported daily operations.</p></div>

<h2>Technical Skills</h2>
<p class="skill"><b>Languages / frontend:</b> Python, TypeScript, JavaScript, Dart; React, Next.js, Flutter, Tailwind.</p>
<p class="skill"><b>Backend / data:</b> FastAPI, Node.js, Express, NestJS, REST, SQLAlchemy, Prisma; PostgreSQL, MongoDB, Redis, SQLite, Supabase, pgvector.</p>
<p class="skill"><b>Engineering / AI:</b> AWS S3, EC2, Rekognition; Docker, GitHub Actions, Alembic, testing, OpenAPI, Git; LLM APIs, RAG, LangGraph, LangSmith, MCP.</p>
<h2>Education</h2><p>Bachelor of Computer Applications (BCA), Jamia Hamdard University | Jun 2019 - Jun 2022</p>
</body></html>`, { waitUntil: 'load' });
await page.pdf({ path: resolve(root, 'public/resume/Muhammad_Raz_Master_Resume.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
