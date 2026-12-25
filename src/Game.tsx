import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
} from "lucide-react";
import { featured } from "./data";
import "./game.css";

type Ledge = { x: number; y: number; chip?: number; bridge?: boolean };
function layout() {
  const main = document.querySelector("main")!;
  const width = document.documentElement.clientWidth;
  const gutter = main.getBoundingClientRect().left;
  const edge = Math.round(Math.min(85, gutter / 2));
  const scale = Math.min(1, (gutter - 4) / 30);
  const half = Math.min(36, edge - 3);
  const ledges: Ledge[] = [];
  const targets: Ledge[] = [];
  const bridges: number[] = [];
  const sectionTop = (id: string) =>
    Math.round(
      document.getElementById(id)!.getBoundingClientRect().top + scrollY,
    );
  // Cross the reading column only inside the shared padding of adjacent sections.
  for (const [index, id] of [
    "about",
    "experience",
    "projects",
    "case-studies",
    "contact",
  ].entries()) {
    const y = sectionTop(id) + 14;
    bridges.push(y);
    const count = Math.max(3, Math.ceil((width - 2 * edge) / 132));
    for (let n = 0; n <= count; n++) {
      const p: Ledge = {
        x: Math.round(edge + (n * (width - 2 * edge)) / count),
        y,
        bridge: true,
      };
      if (index < 4 && n === (index % 2 ? 1 : count - 1)) {
        p.chip = index;
        targets.push(p);
      }
      ledges.push(p);
    }
  }
  const bottom = Math.round(
    document.querySelector("footer")!.getBoundingClientRect().bottom +
      scrollY -
      100,
  );
  let previous = 205;
  for (const stop of [...bridges, bottom]) {
    const steps = Math.max(1, Math.ceil((stop - previous) / 137));
    for (let i = 0; i < steps; i++) {
      if (!i && previous !== 205) continue;
      const y = Math.round(previous + ((stop - previous) * i) / steps);
      const offset = Math.min(18, edge - half - 2) * (i % 2 ? 1 : -1);
      for (const x of [edge + offset, width - edge - offset])
        ledges.push({ x, y });
    }
    previous = stop;
  }
  return {
    width,
    height: bottom + 50,
    ledges,
    targets,
    edge,
    scale,
    half,
    bridges,
  };
}
const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"];
export default function Game() {
  const [active, setActive] = useState(false),
    [round, restart] = useState(0);
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setActive(false);
    toggle.current?.focus({ preventScroll: true });
  }
  return (
    <div
      className={"arcade" + (active ? " playing" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button
        className="switch"
        ref={toggle}
        aria-pressed={active}
        onClick={() => (active ? close() : setActive(true))}
      >
        <Gamepad2 size={17} />
        {active ? "Exit game" : "Game mode"}
      </button>
      {active && <Level key={round} replay={() => restart(round + 1)} />}
    </div>
  );
}

function Level({ replay }: { replay: () => void }) {
  const board = useRef<HTMLDivElement>(null),
    bot = useRef<SVGGElement>(null);
  const held = useRef(new Set<string>()),
    jump = useRef(false);
  const [found, update] = useState<number[]>([]);
  const [paused, pause] = useState(false);
  function press(code: string) {
    held.current.add(code);
    if (code === "ArrowDown") drop.current = true;
    if (code === "Space" || code === "ArrowUp") jump.current = true;
  }
  const [world, setWorld] = useState(layout);
  const taken = useRef(new Set<number>());
  const drop = useRef(false);
  useEffect(() => {
    const resize = new ResizeObserver(() => setWorld(layout()));
    resize.observe(document.querySelector("main")!);
    resize.observe(document.body);
    return () => resize.disconnect();
  }, []);
  useEffect(() => {
    const el = board.current!,
      sprite = bot.current!,
      pressed = held.current;
    const { width, ledges, targets, edge, scale, bridges } = world;
    let hop = 0;
    let x = 64,
      y = 190,
      dy = 0,
      standing = true,
      last = 0,
      frame = 0,
      dir = 1;
    const draw = () =>
      sprite.setAttribute(
        "transform",
        `translate(${x} ${y - hop}) scale(${dir * scale} ${scale})`,
      );
    function landNearby() {
      const goal = scrollY + Math.min(innerHeight * 0.46, 290);
      const distance = (p: Ledge) =>
        Math.abs(p.y - goal) + Math.abs(x - p.x) * 0.25;
      const near = ledges.reduce((a, b) => (distance(a) < distance(b) ? a : b));
      x = near.bridge ? (x < width / 2 ? edge : width - edge) : near.x;
      hop = 0;
      y = near.y;
      dy = 0;
      standing = true;
      draw();
    }
    landNearby();
    // A manual scroll can skip several screens. Bring the robot to the new
    // stretch of platforms without scrolling the reader back to its old position.
    function syncScroll() {
      if (y - scrollY < 135 || y - scrollY > innerHeight - 28) landNearby();
    }
    function run(now: number) {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      const move =
        Number(pressed.has("ArrowRight")) - Number(pressed.has("ArrowLeft"));
      if (move) dir = move;
      let old = y;
      const onBridge = standing && bridges.includes(y);
      const atSide = x <= edge + 18 || x >= width - edge - 18;
      // A crossing is a series of short hops. Keep the entire arc in the
      // section gap, including the sprite's head on narrow screens.
      if (onBridge && (move || !atSide)) {
        x = Math.max(edge, Math.min(width - edge, x + move * 375 * dt));
        const count = Math.ceil((width - 2 * edge) / 132);
        const step = (width - 2 * edge) / Math.max(count, 3);
        hop =
          Math.abs(Math.sin((Math.PI * (x - edge)) / step)) *
          (width < 701 ? 8 : 19);
        if (!move) hop = 0;
        draw();
      } else {
        hop = 0;
        if (onBridge) {
          x = x < width / 2 ? edge : width - edge;
          draw();
        }
        if (standing && jump.current) dy = -790;
        else if (standing && drop.current) {
          y += 10;
          old = y;
          dy = 100;
        }
        const left = x < width / 2;
        const limit = Math.min(28, Math.max(0, edge - 16 * scale - 2));
        const center = left ? edge : width - edge;
        x = Math.min(
          center + limit,
          Math.max(center - limit, x + move * 375 * dt),
        );
        dy += 1500 * dt;
        y += dy * dt;
        standing = false;
        if (dy >= 0) {
          let floor = world.height - 35;
          for (const p of ledges) {
            if (
              old <= p.y &&
              y >= p.y &&
              Math.abs(x - p.x) <= Math.max(49, limit + 19)
            )
              floor = Math.min(floor, p.y);
          }
          if (y >= floor) {
            standing = true;
            y = floor;
            dy = 0;
            if (bridges.includes(y)) x = center;
          }
        }
      }
      jump.current = drop.current = false;
      if (y !== old || move) {
        const top = Math.min(180, innerHeight * 0.32),
          bottom = innerHeight - Math.min(140, innerHeight * 0.27);
        const screen = y - window.scrollY;
        if (screen > bottom || screen < top)
          window.scrollTo({
            top: y - (screen > bottom ? bottom : top),
            behavior: "instant",
          });
        draw();
      }
      targets.forEach((t, i) => {
        if (
          !taken.current.has(i) &&
          Math.abs(x - t.x) < 25 &&
          Math.abs(y - t.y) < 29
        ) {
          taken.current.add(i);
          update([...taken.current]);
        }
      });
      if (taken.current.size < 4) frame = requestAnimationFrame(run);
    }
    function stop() {
      cancelAnimationFrame(frame);
      pressed.clear();
      jump.current = drop.current = false;
      pause(true);
    }
    function resume() {
      if (
        !el.contains(document.activeElement) ||
        document.activeElement?.classList.contains("resume")
      )
        return;
      cancelAnimationFrame(frame);
      pause(false);
      last = performance.now();
      syncScroll();
      if (taken.current.size < 4) frame = requestAnimationFrame(run);
    }
    el.addEventListener("focusin", resume);
    el.addEventListener("focusout", stop);
    window.addEventListener("blur", stop);
    window.addEventListener("focus", resume);
    window.addEventListener("scrollend", syncScroll);
    resume();
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("focusin", resume);
      el.removeEventListener("focusout", stop);
      window.removeEventListener("blur", stop);
      window.removeEventListener("focus", resume);
      window.removeEventListener("scrollend", syncScroll);
    };
  }, [world]);
  useEffect(() => {
    board.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={board}
      className="level"
      tabIndex={0}
      role="group"
      aria-label="Collect four project chips"
      aria-describedby="instructions"
      onKeyDown={(e) => {
        if (!keys.includes(e.code) || found.length === 4) return;
        if (e.code === "Space" && e.target !== board.current) return;
        e.preventDefault();
        if (!e.repeat) press(e.code);
      }}
      onKeyUp={(e) => held.current.delete(e.code)}
      onPointerDown={(e) => {
        if (e.target instanceof Element && !e.target.closest("button"))
          board.current?.focus({ preventScroll: true });
      }}
    >
      {paused && found.length < 4 && (
        <button
          className="resume"
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => board.current?.focus({ preventScroll: true })}
        >
          Resume game
        </button>
      )}
      <div role="status">
        {found.length} / 4{" "}
        <span>
          ·{" "}
          {found.length === 4
            ? "All systems collected!"
            : paused
              ? "Paused"
              : found.length
                ? featured[found[found.length - 1]].title
                : "Collect the project chips"}
        </span>
      </div>
      <svg
        className="world"
        width={world.width}
        height={world.height}
        aria-hidden="true"
      >
        {world.ledges.map(({ x, y, chip, bridge }, i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <g
              transform={`scale(${bridge && x > world.edge && x < world.width - world.edge ? 0.85 : world.half / 40} 1)`}
            >
              <path d="M-40 0H40L36 6H-36Z" fill="#183859" />
              <path d="M-40 0H40" stroke="#51c6b9" strokeWidth="2" />
            </g>
            {chip !== undefined && !found.includes(chip) && (
              <g className="chip" data-project={featured[chip].slug}>
                <path
                  d="M0 -30L11 -19L0 -8L-11 -19Z"
                  fill="#bca5ff"
                  stroke="#f5eaff"
                  strokeWidth="2"
                />
                <path
                  d="M-4 -19H4M0 -23V-15"
                  stroke="#312460"
                  strokeWidth="3"
                />
              </g>
            )}
          </g>
        ))}
        <g ref={bot} shapeRendering="crispEdges">
          <path
            fill="#64ffda"
            d="M-2 -34h5v6h-5zM-12 -26h24v15h-24zM-8 -10H8v7H-8zM-10 -4h6v4h-6zm14 0h6v4H4z"
          />
          <path fill="#08203b" d="M-8 -23H10v9H-8z" />
          <path fill="white" d="M-4 -21h3v4h-3zm9 0h3v4H5z" />
        </g>
      </svg>
      {found.length === 4 ? (
        <button className="replay" onClick={replay}>
          Play again ↻
        </button>
      ) : (
        <div className="pad">
          {[ArrowLeft, ArrowRight, ArrowUp, ArrowDown].map((Icon, i) => (
            <button
              key={i}
              aria-label={["Move left", "Move right", "Jump", "Drop"][i]}
              onPointerDown={(e) => {
                e.preventDefault();
                board.current?.focus({ preventScroll: true });
                e.currentTarget.setPointerCapture(e.pointerId);
                press(keys[i]);
              }}
              onLostPointerCapture={() => held.current.delete(keys[i])}
              onKeyDown={(e) => {
                if (e.code === "Space" || e.code === "Enter") {
                  e.preventDefault();
                  if (!e.repeat) press(keys[i]);
                }
              }}
              onKeyUp={() => held.current.delete(keys[i])}
            >
              <Icon size={19} />
            </button>
          ))}
        </div>
      )}
      <div id="instructions">← → cross · ↑ jump · ↓ drop · Esc exit</div>
    </div>
  );
}
