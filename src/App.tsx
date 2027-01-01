import {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useParams,
} from "react-router-dom";
import {
  Mail,
  Menu,
  X,
  Folder,
  ExternalLink,
  MapPin,
  Database,
  Server,
  Monitor,
  Waypoints,
  Workflow,
} from "lucide-react";
import { siGithub, siLinkedin } from "simple-icons";
import "@fontsource/ntr/latin-400.css";
import { projects, featured, jobs, type Project } from "./data";
import Portrait from "./Portrait";
import { useSyncExternalStore } from "react";
const desktopPhoto = matchMedia("(min-width: 901px)");
function observeDesktop(callback: () => void) {
  desktopPhoto.addEventListener("change", callback);
  return () => desktopPhoto.removeEventListener("change", callback);
}
function AboutPortrait() {
  const desktop = useSyncExternalStore(
    observeDesktop,
    () => desktopPhoto.matches,
  );
  return desktop ? (
    <img
      className="profile"
      src={portrait}
      loading="lazy"
      decoding="async"
      width="300"
      height="300"
      alt="Muhammad Raz outdoors under a blue sky"
    />
  ) : null;
}
import portrait from "./portrait.webp";
import Game from "./Game";
import "./style.css";
const mail = "mailto:raazraz621@gmail.com",
  git = "https://github.com/gitmen321",
  linkedin = "https://www.linkedin.com/in/muhammad-raz-ch-a77535277/";
const external = { target: "_blank", rel: "noopener noreferrer" };
const path = (p: Project) => "/projects/" + p.slug;
const sections = [
  "Home",
  "About",
  "Experience",
  "Projects",
  "Case Studies",
  "Contact",
];
const id = (s: string) => s.toLowerCase().replace(" ", "-");
function Resume({ short = false }) {
  return (
    <a href="/resume/Muhammad_Raz_Master_Resume.pdf" download>
      {short ? "Resume" : "Download résumé"} ↓
    </a>
  );
}
function Brand({ linked = false }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d={(linked ? siLinkedin : siGithub).path} />
    </svg>
  );
}
function Social() {
  return (
    <div className="social">
      <a href={mail} aria-label="Email Muhammad Raz">
        <Mail size={20} />
      </a>
      <a href={git} {...external} aria-label="GitHub">
        <Brand />
      </a>
      <a href={linkedin} {...external} aria-label="LinkedIn">
        <Brand linked />
      </a>
    </div>
  );
}
function Header() {
  const [open, toggle] = useState(false),
    [active, set] = useState("Home"),
    loc = useLocation(),
    button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function track() {
      set(
        loc.pathname !== "/"
          ? "Projects"
          : window.scrollY + innerHeight >= document.body.offsetHeight - 3
            ? "Contact"
            : sections
                .filter(
                  (s) =>
                    (document.getElementById(id(s))?.getBoundingClientRect()
                      .top ?? Infinity) <
                    innerHeight * 0.33,
                )
                .pop() || "Home",
      );
    }
    track();
    window.addEventListener("scroll", track);
    return () => window.removeEventListener("scroll", track);
  }, [loc]);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          toggle(false);
          button.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <div className="bar">
        <Link className="name" to="/#home" onClick={() => toggle(false)}>
          Muhammad Raz
        </Link>
        <button
          className="menu"
          ref={button}
          aria-controls="nav"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="nav"
          className={open ? "open" : ""}
          onClick={() => toggle(false)}
        >
          {sections.map((s) => (
            <Link
              key={s}
              to={"/#" + id(s)}
              aria-current={active === s ? "location" : undefined}
            >
              {s}
            </Link>
          ))}
          <Resume short />
        </nav>
        <Social />
      </div>
    </header>
  );
}
function Heading({ children }: { children: ReactNode }) {
  return <h2>/ {children}</h2>;
}
function Experience() {
  const [index, set] = useState(0);
  return (
    <section id="experience">
      <Heading>experience</Heading>
      <div className="tabs">
        <div
          role="tablist"
          aria-label="Employers"
          aria-orientation={
            matchMedia("(max-width:700px)").matches ? "horizontal" : "vertical"
          }
        >
          {jobs.map((j, i) => (
            <button
              role="tab"
              id={"tab" + i}
              aria-selected={index === i}
              aria-controls={"job" + i}
              tabIndex={index === i ? 0 : -1}
              key={j.company}
              onClick={() => set(i)}
              onKeyDown={(e) => {
                if (
                  [
                    "ArrowRight",
                    "ArrowDown",
                    "ArrowLeft",
                    "ArrowUp",
                    "Home",
                    "End",
                  ].includes(e.key)
                ) {
                  e.preventDefault();
                  const n = e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - i;
                  set(n);
                  document.getElementById("tab" + n)?.focus();
                }
              }}
            >
              {j.company}
            </button>
          ))}
        </div>
        {jobs.map((j, i) => (
          <div
            role="tabpanel"
            tabIndex={0}
            id={"job" + i}
            aria-labelledby={"tab" + i}
            hidden={i !== index}
            key={i}
          >
            <h3>
              {j.role} <em>@ {j.company}</em>
            </h3>
            <small>{j.dates}</small>
            <ul>
              {j.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="links">
              {j.work.map((k) => (
                <Link key={k} to={path(projects[k])}>
                  {projects[k].title}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="education">
        Bachelor of Computer Applications (BCA) · Jamia Hamdard University
      </p>
    </section>
  );
}
function Diagram({ p }: { p: Project }) {
  return (
    <figure className={"diagram tone" + p.featuredRank}>
      <small>System overview</small>
      <div className="flow">
        {p.diagram?.map((label, i) => {
          const Icon = [Monitor, Server, Database, Workflow, Waypoints][i];
          return (
            <div key={label}>
              <Icon size={32} strokeWidth={1.4} />
              {label}
            </div>
          );
        })}
      </div>
    </figure>
  );
}
function Visual({ p }: { p: Project }) {
  return p.image ? (
    <img
      src={p.image}
      alt={p.imageAlt}
      width="1366"
      height="900"
      loading="lazy"
    />
  ) : (
    <Diagram p={p} />
  );
}
function Links({ p }: { p: Project }) {
  return (
    <div className="links">
      {Object.entries(p.links).map(([label, url]) => (
        <a
          key={label}
          aria-label={p.title + " " + label}
          title={label}
          href={url}
          {...external}
        >
          {label.includes("GitHub") ? <Brand /> : <ExternalLink size={18} />}
          {label}
        </a>
      ))}
      {p.confidentiality}
    </div>
  );
}
function FeaturedProjects() {
  return <div className="featured-grid">
    {featured.map((p) => <article className="featured-card" key={p.slug}>
      <Visual p={p} />
      <div className="featured-copy">
        <small>{p.status}</small>
        <h3><Link to={path(p)}>{p.title}</Link></h3>
        <p><strong>Problem:</strong> {p.cardProblem ?? p.problem}</p>
        <p><strong>Engineering:</strong> {p.cardDecision ?? p.engineeringDecisions[0]}</p>
        <p><strong>Evidence:</strong> {p.cardEvidence ?? p.evidence[0]}</p>
        <small>{p.tech.slice(0, 5).join(" · ")}</small>
        <div className="links"><Link to={path(p)}>Read case study →</Link><Links p={p} /></div>
      </div>
    </article>)}
  </div>;
}
function Grid({ items }: { items: Project[] }) {
  return (
    <div className="grid">
      {items.map((p) => (
        <article key={p.slug}>
          <div className="row">
            <Folder size={32} />
            <Link to={path(p)} aria-label={"Read " + p.title + " case study"}><ExternalLink size={18} /></Link>
          </div>
          <h3>
            <Link to={path(p)}>{p.title}</Link>
          </h3>
          <p>{p.summary}</p>
          <span>{p.status}</span>
          <small>{p.tech.slice(0, 4).join(" · ")}</small>
          <Links p={p} />
        </article>
      ))}
    </div>
  );
}
function Home() {
  return (
    <>
      <section id="home">
        <Game />
        <Portrait />
        <div>
          <h1>
            hey, i'm <em>raz.</em>
            <i />
          </h1>
          <div className="role">Muhammad Raz · Backend &amp; Full-Stack Software Engineer</div>
          <p>
            I build reliable APIs, data-intensive systems and full-stack products using Python, FastAPI, Node.js, TypeScript and PostgreSQL. My work spans client-facing engineering, transactional systems and applied AI.
          </p>
          <p className="experience-line">2+ years of hands-on engineering, including freelance client projects · 21 months in formal roles</p>
          <ul className="hero-evidence"><li><strong>1,700+</strong> daily fuel transactions at one station</li><li><strong>893,437</strong> historical sales rows in a procurement evaluation</li><li>Race-safe booking and idempotent requests in MerryCircle</li></ul>
          <div className="actions">
            <Link className="cta" to="/#projects">View projects →</Link>
            <Resume short />
            <a href={git} {...external}>GitHub</a>
            <a href={mail}>Contact</a>
          </div>
          <div className="minor">
            <MapPin size={15} /> India · Open to India and UAE roles with visa sponsorship <a href={linkedin} {...external}>LinkedIn</a>
          </div>
        </div>
      </section>
      <section id="about">
        <Heading>about me</Heading>
        <div className="about">
          <div>
            <p>
              I turn messy business workflows into dependable software. At <em>Emilda &amp; Co</em>, I worked with stakeholders from requirements through deployment, building data integrations, APIs and tools that teams use in daily operations. My freelance work adds hands-on product experience outside formal roles.
            </p>
            <div className="skill-groups">{[
              ["Languages", "Python, TypeScript, JavaScript, Dart"],
              ["Backend", "FastAPI, Node.js, Express, NestJS, REST APIs, SQLAlchemy, Prisma"],
              ["Data", "PostgreSQL, MongoDB, Redis, SQLite, Supabase, pgvector"],
              ["Frontend / mobile", "React, Next.js, Flutter, Tailwind"],
              ["Cloud / engineering", "AWS S3, EC2, Rekognition, Docker, GitHub Actions, Alembic, testing, OpenAPI, Git"],
              ["Applied AI", "LLM APIs, RAG, LangGraph, LangSmith, MCP"],
            ].map(([label, value]) => <p key={label}><strong>{label}:</strong> {value}</p>)}</div>
          </div>
          <AboutPortrait />
        </div>
      </section>
      <Experience />
      <section id="projects">
        <div className="row">
          <Heading>projects</Heading>
          <Link to="/projects">View all projects →</Link>
        </div>
        <FeaturedProjects />
        <h3 className="more-projects-heading">More engineering work</h3>
        <Grid items={projects.filter((p) => !p.featuredRank && p.slug !== "taskflow").slice(0, 4)} />
      </section>
      <section id="case-studies">
        <Heading>case studies</Heading>
        <div className="studies">
          {featured.map((p) => (
            <Link className="study" key={p.slug} to={path(p)}>
              <Visual p={p} />
              <div>
                <small>{p.status}</small>
                <h3>{p.title}</h3>
                <p>{p.caseStudy} →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section id="contact">
        <Heading>contact</Heading>
        <h3>Let’s build something useful.</h3>
        <p>
          I’m based in India and open to backend, full-stack, SWE/SDE, FDE and applied AI roles in India or the UAE. UAE roles require employment visa sponsorship.
        </p>
        <div className="links">
          <a href={mail}>raazraz621@gmail.com</a>
          <a href={linkedin} {...external}>
            LinkedIn
          </a>
          <a href={git} {...external}>
            GitHub
          </a>
          <Resume />
        </div>
      </section>
    </>
  );
}
function Index() {
  const [filter, set] = useState("All"),
    items = projects.filter(
      (p) => filter === "All" || p.category.includes(filter),
    ).sort((a, b) => (a.slug === "taskflow" ? 100 : a.featuredRank ?? 20) - (b.slug === "taskflow" ? 100 : b.featuredRank ?? 20));
  return (
    <section>
      <Link to="/#projects">← Back home</Link>
      <h1>/ all projects</h1>
      <div className="filters">
        {[
          "All",
          "Client Work",
          "Full-Stack",
          "Backend",
          "AI",
          "Mobile",
          "In Progress",
        ].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
            {f}
          </button>
        ))}
      </div>
      <p role="status">
        {items.length ? items.length + " projects" : "No matching projects"}
      </p>
      <Grid items={items} />
    </section>
  );
}
function Missing() {
  return (
    <section>
      <h1>404 / page not found</h1>
      <Link to="/">Back home</Link>
    </section>
  );
}
function Detail() {
  const { slug } = useParams(),
    p = projects.find((q) => q.slug === slug);
  if (!p) return <Missing />;
  const i = projects.indexOf(p),
    next = projects[(i + 1) % projects.length],
    prev = projects[(i + projects.length - 1) % projects.length];
  return (
    <section className="detail">
      <Link to="/projects">← All projects</Link>
      <h1>{p.title}</h1>
      <small>{p.status}</small>
      <p>{p.summary}</p>
      <Links p={p} />
      {p.diagram && <Visual p={p} />}
      <Heading>the problem</Heading>
      <p>{p.problem}</p>
      <Heading>what I built</Heading>
      <p>{p.implementation}</p>
      {p.diagram && (
        <>
          <Heading>architecture</Heading>
          {p.image && <Diagram p={p} />}
          <p>{p.diagram.join(" → ")}</p>
        </>
      )}
      {!!p.engineeringDecisions.length && (
        <>
          <Heading>engineering decisions</Heading>
          <ul>
            {p.engineeringDecisions.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}
      <Heading>testing &amp; evidence</Heading>
      {p.evidence.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <Heading>status &amp; tradeoffs</Heading>
      {p.limitations.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <Heading>stack</Heading>
      <p>{p.tech.join(" · ")}</p>
      {p.slug === "merrycircle" && (
        <img
          loading="lazy"
          src="/events.jpg"
          width="1366"
          height="900"
          alt="Public MerryCircle discovery filters and event listings"
        />
      )}
      <a href={mail}>Contact me for a technical walkthrough</a>
      <div className="row">
        <Link to={path(prev)}>← {prev.title}</Link>
        <Link to={path(next)}>Next · {next.title} →</Link>
      </div>
    </section>
  );
}
function App() {
  const loc = useLocation();
  const initialized = useRef(false);
  useLayoutEffect(() => {
    const target =
      document.getElementById(loc.hash.slice(1)) ||
      document.getElementById("main")!;
    target.tabIndex = -1;
    if (initialized.current || loc.hash) target.focus({ preventScroll: true });
    initialized.current = true;
    if (loc.hash) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
    const obs = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("enter");
          obs.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll("h2,article,.study")
      .forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [loc]);
  const pathname = loc.pathname.replace(/\/$/, "") || "/";
  const p = projects.find((p) => path(p) === pathname);
  const title =
    loc.pathname === "/"
      ? "Muhammad Raz | Backend & Full-Stack Software Engineer"
      : (p?.title ??
          (pathname === "/projects" ? "All projects" : "Page not found")) +
        " | Muhammad Raz";
  const description = p
    ? p.status + " · " + p.summary
    : pathname === "/projects" ? "Explore Muhammad Raz's backend, full-stack, mobile and applied AI engineering projects." : "Muhammad Raz builds reliable APIs, data-intensive systems and full-stack products in India.";
  useLayoutEffect(() => {
    document.title = title;
    for (const [key, value] of Object.entries({
      "og:title": title,
      "og:description": description,
      description,
    })) {
      document
        .querySelector('[property="' + key + '"],[name="' + key + '"]')
        ?.setAttribute("content", value);
    }
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) {
      canonical.href = new URL(loc.pathname, canonical.href).href;
      document
        .querySelector('[property="og:url"]')
        ?.setAttribute("content", canonical.href);
    }
  }, [title, description, loc.pathname]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Index />} />
          <Route path="/projects/:slug" element={<Detail />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <footer>
        Built by Muhammad Raz{" "}
        <a href="https://raazportfolio.vercel.app/" {...external}>
          Previous portfolio ↗
        </a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
