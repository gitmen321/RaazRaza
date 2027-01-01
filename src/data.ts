export type Project = {
  slug: string;
  title: string;
  shortTitle?: string;
  subtitle?: string;
  summary: string;
  category: string[];
  status: string;
  confidentiality?: string;
  featuredRank?: number;
  role?: string;
  tech: string[];
  problem: string;
  implementation: string;
  engineeringDecisions: string[];
  evidence: string[];
  limitations: string[];
  image?: string;
  imageAlt?: string;
  diagram?: string[];
  links: Record<string, string>;
  caseStudy?: string;
  cardProblem?: string;
  cardDecision?: string;
  cardEvidence?: string;
};
export const projects: Project[] = [
  {
    slug: "station-command",
    title: "Station Command",
    featuredRank: 4,
    status: "Deployed client work · Private source",
    category: ["Client Work", "Backend", "Full-Stack"],
    tech: [
      "Python",
      "Linux",
      "SQLite",
      "Supabase Edge Functions",
      "PostgreSQL",
      "React",
      "TypeScript",
      "RLS/RBAC",
      "AWS Rekognition",
    ],
    summary:
      "Sales and inventory sync for two fuel stations running different back-office systems.",
    caseStudy: "Recovering a stalled import without duplicating sales",
    cardProblem: "Two vendor systems left staff repeating fuel-station work.",
    cardDecision: "SQLite buffering, checkpoints and idempotent upserts make stalled imports recoverable.",
    cardEvidence: "1,700+ daily transactions at one station; six years of history backfilled.",
    problem:
      "Staff were entering sales and inventory twice. Two stations used different vendor systems, and a stalled import left the operations dashboard behind the till.",
    implementation:
      "I built Python agents on the vendor machines, the ingestion and database flows, React dashboards and role-based access for managers and owners. I kept manual entry available during sync outages.",
    diagram: [
      "Vendor POS",
      "Python + SQLite",
      "Edge ingestion",
      "PostgreSQL",
      "React dashboard",
    ],
    engineeringDecisions: [
      "After an import stalled, I replaced the old cursor with timestamp checkpoints. Bounded batches keep each restart manageable, even with years of history waiting.",
      "A restart can repeat the last batch. Idempotent upserts let the agent replay those records without adding a second sale.",
      "A local SQLite buffer separates collection from delivery. If automated sync is unavailable, staff can keep working through manual entry.",
      "I enforced permissions in PostgreSQL as well as the dashboard, so a different client cannot bypass role restrictions.",
    ],
    evidence: [
      "One station processed 1,700+ daily transactions; I backfilled six years of history.",
      "Role-based workflows served roughly 15 staff, with RLS across 30+ tables. Attendance used AWS Rekognition Face Liveness and face recognition; daily reports used WhatsApp.",
    ],
    limitations: [
      "The volume describes one station. Client records and source remain private.",
    ],
    links: {},
  },
  {
    slug: "merrycircle",
    title: "MerryCircle",
    featuredRank: 1,
    status: "Live · In development · Public code",
    category: ["Backend", "Full-Stack", "In Progress"],
    summary:
      "Discover small gatherings, reserve a seat and join an optional private gift exchange.",
    image: "/landing.jpg",
    imageAlt: "MerryCircle public landing page with a Find a gathering action",
    caseStudy: "What happens when two people book the last seat?",
    cardProblem: "Concurrent guests can race for the last seat or retry a booking.",
    cardDecision: "Row locks protect capacity; scoped idempotency replays the same request safely.",
    cardEvidence: "Public backend code and a live guest app; dated test results in the case study.",
    tech: [
      "Python 3.12",
      "FastAPI",
      "PostgreSQL / Supabase",
      "React 19",
      "TypeScript",
      "Pydantic",
      "async SQLAlchemy 2",
      "Psycopg 3",
      "Alembic",
      "Redis (tested offline)",
      "TanStack Query",
      "Vite",
      "Tailwind",
      "OpenAPI",
    ],
    problem:
      "Two guests can see the same last seat. A slow connection can also make one guest submit twice. The booking result has to stay consistent across both situations.",
    implementation:
      "I built a mobile-first booking product with discovery, invitations, check-ins and organizer tools. A separate review interface supports moderation and audits. The FastAPI modular monolith separates routes, business rules, authorization and storage. A worker processes durable jobs.",
    diagram: ["Guest / organizer / admin React", "FastAPI", "PostgreSQL", "Optional Redis", "Media / worker"],
    engineeringDecisions: [
      "I lock the event row in a consistent order for holds, checkout and cancellations. Competing changes wait for the transaction, then use the updated capacity.",
      "I scope idempotency keys to actor and operation, with a canonical request fingerprint. An identical retry replays the result. A changed payload conflicts. The mutation and job commit together.",
      "Discovery uses keyset pagination, ordered indexes and batched projections. In the tested Redis design, only first-page IDs and metadata are cached. PostgreSQL rechecks eligibility and seat counts. TTL and LRU bound storage. Commit-aware invalidation and epochs reject stale fills.",
      "Redis Lua token buckets smooth bursts in tests. PostgreSQL keeps authoritative fixed-window counters so a Redis outage cannot reset a budget. PostgreSQL jobs use deduplication, leases and retry backoff to recover after worker interruptions.",
      "I verify Google ID tokens with a one-use nonce and explicit account linking. Hashed opaque sessions, separate admin MFA, origin and CSRF checks, and scoped access protect account actions.",
    ],
    evidence: [
      "The public backend implements row-locked booking holds and scoped idempotent request replay.",
      "25 December 2026 — 92 unit/static and 46 cloud integration tests passed. One optional live Cloudinary test was skipped. Redis checks covered expiry, eviction, simultaneous token use and stale fills.",
      "A discovery smoke run returned zero errors across 12 requests at concurrency 3. This does not establish capacity.",
    ],
    limitations: [
      "Redis was implemented and tested but remained undeployed on 25 December. A 50-active-user exercise is pending.",
      "Payments, refunds and organizer review are simulated. No payment collection, KYC or automated email/SMS.",
      "Public source currently documents Cloudinary. The proposed S3 migration and deployment state need confirmation before being described as live.",
      "The latest public server CI run on 31 December 2026 failed; a prior same-day run passed. The dated test counts do not describe the latest revision.",
    ],
    links: {
      Live: "https://merrycircle-frontend.vercel.app/",
      "Backend GitHub": "https://github.com/gitmen321/merrycircle-server",
      "Frontend GitHub": "https://github.com/gitmen321/merrycircle-frontend",
    },
  },
  {
    slug: "tailor-assistant",
    title: "Tailor AI Assistant",
    featuredRank: 2,
    status: "Personal project · Public demo & code",
    category: ["AI", "Full-Stack"],
    summary:
      "Machine-specific tailoring guidance in Malayalam, inspired by helping my mother.",
    image: "/tailor.jpg",
    imageAlt: "Tailor Assistant public sign-in page for machine-specific chat",
    caseStudy: "Keeping sewing advice specific to one machine",
    cardProblem: "Generic sewing advice can point to the wrong machine control.",
    cardDecision: "Exact brand/model filtering comes before vector retrieval, with uncertainty flags.",
    cardEvidence: "Public code and a sign-in protected live PWA.",
    tech: [
      "React PWA",
      "Supabase Edge Functions (Deno)",
      "PostgreSQL",
      "pgvector",
      "Gemini",
      "RAG",
    ],
    problem:
      "My mother wanted sewing-machine guidance in Malayalam. Instructions for a similar machine could point her to the wrong control.",
    implementation:
      "I built the React PWA, Malayalam voice workflow and Deno Edge API. The assistant keeps the selected machine in context when answering follow-up questions.",
    diagram: ["React PWA", "Edge API", "pgvector", "Gemini", "User"],
    engineeringDecisions: [
      "I filter on exact brand and model before similarity search. This reduces the pool of answers, but excludes instructions for a different machine.",
      "I send retrieved excerpts to Gemini and flag uncertainty when the compiled guide does not support an answer. That makes gaps visible to the user.",
      "I kept the legacy WhatsApp integration and its accounts separate. The PWA calls Edge Functions directly and does not assume shared chat history.",
    ],
    evidence: [
      "The public repository documents retrieval and voice input. The demo opens to sign-in.",
    ],
    limitations: [
      "The guide is compiled independently. Mocked tests do not measure retrieval accuracy.",
    ],
    links: {
      "Live · sign-in required": "https://tailoraichatbot.vercel.app/",
      GitHub: "https://github.com/gitmen321/tailor_ai_chatbot",
    },
  },
  {
    slug: "procurement-intelligence",
    title: "Procurement Intelligence Engine",
    featuredRank: 3,
    status: "Evaluated client prototype · Private source",
    category: ["Client Work", "AI", "Backend"],
    summary:
      "Purchasing recommendations based on historical sales, with a manager making the final call.",
    caseStudy: "Separating purchase calculations from AI explanations",
    cardProblem: "Managers need purchasing calculations they can inspect before acting.",
    cardDecision: "Python determines quantities and price thresholds; the LLM explains them.",
    cardEvidence: "893,437 historical sales rows evaluated; 2,350 purchases replayed.",
    tech: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "LangGraph",
      "LangSmith",
      "Claude Haiku",
    ],
    problem:
      "A Saudi business needed to review whether to buy stock, how much to order and at what price. Managers needed to understand the arithmetic behind each recommendation.",
    implementation:
      "I built 15+ FastAPI endpoints and a seven-node LangGraph workflow. I used historical purchases to evaluate the rules.",
    diagram: [
      "Sales history",
      "Python rules",
      "AI explanation",
      "Manager review",
    ],
    engineeringDecisions: [
      "Python computes the buy decision, quantity and price tradeoffs. Claude Haiku explains the result, so variations in phrasing cannot change the numbers.",
      "I traced pipeline steps in LangSmith. A manager can review the reasoning and retain the final purchasing decision.",
      "I batched writes and bounded concurrency to reduce pressure on PostgreSQL during historical replay. Smaller batches trade throughput for more predictable database work.",
    ],
    evidence: [
      "I evaluated the logic with 893,437 historical sales records and replayed 2,350 purchases.",
    ],
    limitations: [
      "ERP unit conversion and API integration need verification before production. Historical evaluation does not establish realized savings.",
    ],
    links: {},
  },
  {
    slug: "rzv-backend",
    title: "RZV Backend",
    status: "Personal project · Public code",
    category: ["Backend", "Full-Stack"],
    tech: [
      "Node.js",
      "Express.js",
      "MongoDB",
      "Redis",
      "Docker",
      "Jest",
      "Supertest",
      "GitHub Actions",
      "OpenAPI",
    ],
    summary:
      "Wallet, referral and reward APIs that keep related balances consistent.",
    problem: "A partial referral write can leave two balances out of sync.",
    implementation:
      "I built Express rewards, wallet and referral endpoints with an auditable transactional ledger, rotating JWT refresh tokens, role checks, Redis caching and rate limits.",
    engineeringDecisions: [
      "MongoDB transactions roll back related balance and referral changes together.",
    ],
    evidence: [
      "Jest and Supertest checks, GitHub Actions and OpenAPI documentation.",
    ],
    limitations: ["Personal project with no real-money operations."],
    links: {
      GitHub: "https://github.com/gitmen321/rzv_backend",
      "API docs": "https://rzv-backend.onrender.com/api-docs",
    },
  },
  {
    slug: "tally-mcp",
    title: "Tally MCP Migration & AI Assistant",
    status: "Client integration · Private source",
    category: ["Client Work", "Backend", "AI"],
    tech: ["Node.js", "MCP", "TallyPrime", "HTTP/XML", "Cloudflare Tunnel"],
    summary: "Scoped tools for an AI assistant to query local accounting data.",
    problem: "Accounting data lived in a local TallyPrime installation.",
    implementation:
      "I built the migration integration and Node.js MCP server. Hermes hosts the MCP client.",
    diagram: ["Hermes", "Node.js MCP", "HTTP/XML", "TallyPrime"],
    engineeringDecisions: [
      "The server exposes scoped tools that translate requests into HTTP/XML over Cloudflare Tunnel.",
    ],
    evidence: ["Client integration work at Emilda & Co."],
    limitations: ["Configuration and accounting records are confidential."],
    links: {},
  },
  {
    slug: "safe-campaign-dialler",
    title: "Safe Campaign Dialler",
    status: "Interview work sample · Simulation · Public code",
    category: ["Backend"],
    tech: [
      "FastAPI",
      "Python",
      "PostgreSQL",
      "SQLAlchemy",
      "Alembic",
      "pytest",
      "GitHub Actions",
    ],
    summary:
      "Simulated outbound campaigns with atomic credit and dialler slot reservations.",
    problem:
      "Concurrent starts can claim the same lead or spend the same credit twice.",
    implementation:
      "I normalized and deduplicated CSV leads, scoped access by workspace and built a separate worker with retries and reconciliation.",
    engineeringDecisions: [
      "Starts are idempotent. Atomic reservations and settlement replay checks keep each simulated charge to one settlement.",
    ],
    evidence: [
      "Integration tests cover credit, slot and lead contention plus start and settlement replay.",
    ],
    limitations: ["Fake dialler. Zero real calls."],
    links: { GitHub: "https://github.com/gitmen321/Rana_AI_task/tree/main/safe-campaign-dialler" },
  },
  {
    slug: "taskflow",
    title: "TaskFlow Backend",
    status: "In progress / prototype · Public code",
    category: ["Backend", "In Progress"],
    tech: ["NestJS", "Prisma", "PostgreSQL", "BullMQ / Redis"],
    summary: "A backend foundation for team accounts and task dependencies.",
    problem:
      "Team workflows need identity and a way to represent prerequisite tasks.",
    implementation:
      "I started with registration, Google OAuth and JWT sessions.",
    engineeringDecisions: [
      "The Prisma schema models dependencies in PostgreSQL.",
    ],
    evidence: ["Public development repository."],
    limitations: ["Task workflow endpoints remain unfinished."],
    links: { GitHub: "https://github.com/gitmen321/taskflow-backend" },
  },
  {
    slug: "speech-to-text",
    title: "Speech to Text",
    status: "Personal utility · Public code",
    category: ["Backend"],
    tech: ["Python", "FastAPI", "Soniox"],
    summary:
      "Transcribe recordings in the spoken language from a browser or terminal.",
    problem: "I wanted transcripts in the language of the recording.",
    implementation:
      "I connected a FastAPI upload page and CLI to asynchronous Soniox transcription.",
    engineeringDecisions: [
      "Language hints and optional speaker diarization let me adapt the output to a recording.",
    ],
    evidence: ["Public CLI and web utility with file output."],
    limitations: ["English translation is unimplemented."],
    links: { GitHub: "https://github.com/gitmen321/speechtotext" },
  },
  {
    slug: "request-a-quote",
    title: "Request a Quote",
    status: "Engineering work sample · Public code",
    category: ["Backend", "Full-Stack"],
    tech: ["Next.js", "TypeScript", "Express", "Prisma", "PostgreSQL", "Vitest", "Docker"],
    summary: "Service requests and quotes with authenticated browsing, category filters and cursor pages.",
    problem: "A service marketplace needs requests and quotes that stay attributable and easy to browse as the list grows.",
    implementation: "I built a Next.js interface and an Express API organized into controllers, services and repositories. PostgreSQL stores users, requests and quotes through Prisma.",
    diagram: ["Next.js", "Express API", "Prisma", "PostgreSQL"],
    engineeringDecisions: [
      "JWT authentication protects request and quote actions. Zod validates payloads, and a unique request/provider constraint prevents duplicate quotes.",
      "The listing uses a created-at and ID cursor with category indexes and quote counts. The current rate limiter is process-local, which would need a shared store for multiple API instances.",
    ],
    evidence: ["The public repository includes Docker backend packaging, Vitest/Supertest integration tests and CI. This is a completed work sample, not a production deployment."],
    limitations: ["No public live deployment is documented. The frontend holds its JWT in tab session storage without refresh."],
    links: { GitHub: "https://github.com/gitmen321/request-a-quote", "Architecture walkthrough": "https://www.loom.com/share/9946c264e3434871aa56540eca994af8" },
  },
  ...["FleetManager Driver", "E-commerce application"].map((title, i) => ({
    title,
    slug: i ? "e-commerce" : "fleetmanager-driver",
    status: "White Matrix · Team contribution",
    category: ["Mobile", "Client Work"],
    tech: ["Flutter", "REST APIs", "Git", "CI/CD"],
    summary: i
      ? "Flutter storefront features and REST API integration."
      : "Flutter driver app features and integration troubleshooting.",
    problem: i ? "A storefront app needed a usable mobile shopping flow backed by service data." : "Drivers needed a mobile interface that could exchange fleet data with backend services.",
    implementation: i
      ? "As part of the White Matrix team, I contributed Flutter storefront UI work and REST API integration. Individual feature ownership and release outcomes are not documented publicly."
      : "As part of the White Matrix team, I contributed Flutter driver app features, integrated REST APIs and helped diagnose mobile-to-service issues.",
    engineeringDecisions: [],
    evidence: [
      "Mobile Application Developer at White Matrix Software Solutions, September 2024 – June 2025.",
    ],
    limitations: [
      "My work covered part of the application and release process.",
    ],
    links: {},
  })),
];
export const featured = projects.filter((p) => p.featuredRank).sort((a, b) => a.featuredRank! - b.featuredRank!);
export const jobs = [
  {
    company: "Emilda & Co",
    role: "Forward Deployed Engineer (FDE)",
    dates: "Aug 2025 – Aug 2026",
    points: [
      "Worked directly with stakeholders on fuel-station operations, procurement and college CRM workflows.",
      "Designed PostgreSQL schemas, REST APIs and scoped access controls. Traced production issues and turned feedback into fixes.",
      "Built Python and Linux migration tools with checkpoints, bounded batches and idempotent writes.",
      "Connected local accounting data through Node.js MCP tools and built a procurement workflow with deterministic calculations, traceable explanations and human review.",
    ],
    work: [0, 3, 5],
  },
  {
    company: "White Matrix Software Solutions",
    role: "Mobile Application Developer",
    dates: "Sep 2024 – Jun 2025",
    points: [
      "Developed Flutter features for FleetManager Driver and an e-commerce app, integrated REST APIs and diagnosed client issues.",
      "Worked with the team on releases using Git, Agile practices and CI/CD.",
    ],
    work: [10, 11],
  },
];
