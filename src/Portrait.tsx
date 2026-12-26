import { useEffect, useRef } from "react";
import { black } from "./photos";

// Coordinates follow the 1280 × 960 black-shirt reference. The silhouette
// excludes the canopy and wall when sampling the original photo.
const outline =
  "M349 960 Q355 748 435 693 L632 581 Q600 517 582 407 Q544 409 538 342 Q491 248 528 187 Q533 123 612 99 L715 68 L760 81 Q817 62 851 103 Q945 111 956 219 Q983 324 932 379 L919 475 L898 552 L988 571 Q1012 547 1090 586 Q1175 541 1264 689 L1280 960Z";
const tones: [number, string][] = [
  [78, outline],
  [117, "M636 554 L869 503 Q915 661 806 745 L741 755 Q634 704 636 554"],
  [
    142,
    "M587 304 Q576 546 661 612 L721 674 Q761 698 813 658 Q895 598 903 482 Q938 463 922 379 L905 320 L840 175 L615 172Z",
  ],
  [
    206,
    "M730 396 L814 354 L866 206 L920 376 L893 541 Q867 613 774 668 L757 621 L828 576 L769 535 L743 516Z",
  ],
  [
    243,
    "M888 235 L901 362 L856 357Z M745 407 L786 436 L803 505 L758 518Z M844 466 L893 405 L884 516 L831 542Z M788 613 L837 581 L821 611Z",
  ],
  [
    98,
    "M596 401 L679 384 L728 401 L693 485 L642 479Z M767 407 L846 377 L884 402 L819 453Z M659 569 Q748 513 837 568 L782 555 L714 557Z M696 510 L751 534 L796 505 L780 504 L745 518Z M680 583 L814 573 Q762 617 680 583",
  ],
  [
    48,
    "M598 386 Q626 345 708 379 L710 394 L627 382Z M772 384 Q827 333 879 375 L814 372Z M616 428 Q657 380 708 419 L672 412 L659 422 L644 415Z M768 415 Q820 368 869 399 L832 399 L820 411 L804 402Z M683 589 Q749 578 813 573 L763 590Z M697 617 L785 616 L756 631Z",
  ],
  [
    180,
    "M629 428 L657 417 L697 425Z M788 413 L825 408 L852 402 L828 418Z M711 594 L799 581 L774 605Z M704 451 L702 507 L743 517Z",
  ],
  [
    67,
    "M565 396 Q491 259 532 185 Q557 89 690 94 L827 103 L927 201 L947 311 L912 389 Q881 357 884 228 Q841 482 817 405 Q843 265 813 210 Q714 209 623 244 Q589 263 594 405Z",
  ],
  [
    159,
    "M607 143 Q693 50 794 104 Q685 73 607 143 M771 122 Q901 55 935 222 Q898 80 771 122 M802 148 Q897 159 843 365 Q919 164 802 148 M891 186 Q978 276 903 352 Q959 280 891 186 M534 248 Q566 106 675 128 Q559 85 534 248 M827 164 Q864 265 756 328 Q873 284 827 164",
  ],
  [
    109,
    "M455 699 L621 604 Q627 728 740 771 Q596 733 603 628Z M870 705 Q960 523 1120 595 Q945 514 870 705 M1113 582 Q1181 564 1218 869 Q1155 609 1113 582",
  ],
];
function sample(photo?: HTMLImageElement) {
  const mask = document.createElement("canvas");
  mask.width = 320;
  mask.height = 240;
  const ctx = mask.getContext("2d")!;
  ctx.scale(0.25, 0.25);
  if (photo) {
    ctx.clip(new Path2D(outline));
    ctx.drawImage(photo, 0, 0, 1280, 960);
  } else
    for (const [value, path] of tones) {
      ctx.fillStyle = "rgb(" + value + ",0,0)";
      ctx.fill(new Path2D(path));
    }
  const data = ctx.getImageData(0, 0, 320, 240).data;
  const points = [];
  for (let y = 65; y < 960; y += 19)
    for (let x = 360; x < 1160; x += 13) {
      const k = (320 * (y >> 2) + (x >> 2)) * 4;
      if (!data[k + 3]) continue;
      const value = photo
        ? 62 + 0.39 * data[k] + 0.46 * data[k + 1] + 0.15 * data[k + 2]
        : data[k];
      points.push({
        x: (x - 360) * 0.395 + 22,
        y: (y - 65) * 0.39 + 15,
        value,
        seed: Math.sin(x * 14.3 + y * 9.7),
        dx: 0,
        dy: 0,
      });
    }
  return points;
}
export default function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    let points: ReturnType<typeof sample> = [];
    const photo = new Image();
    if (black) {
      photo.onload = () => {
        points = sample(photo);
        reset();
      };
      photo.src = black;
    }
    const atlas = document.createElement("canvas");
    atlas.width = 220;
    atlas.height = 24;
    const a = atlas.getContext("2d")!;
    a.font = "bold 17px monospace";
    a.fillStyle = "#64ffda";
    Array.from("··:-=+*#%@").forEach((symbol, i) =>
      a.fillText(symbol, i * 22 + 5, 17),
    );
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0,
      last = 0,
      visible = false,
      mx = -600,
      my = -600,
      pulse = -10,
      px = 0,
      py = 0;
    function paint(now: number) {
      if (!visible || document.hidden) return;
      if (!points.length) points = sample();
      const still =
        reduced.matches ||
        document.documentElement.classList.contains("game-active");
      if (!still) frame = requestAnimationFrame(paint);
      if (!still && last && now - last < 32) return;
      last = now;
      const t = still ? 0 : (now - start) / 1000,
        scatter = still ? 0 : Math.max(0, 1 - t / 1.8) ** 2;
      const age = t - pulse;
      ctx.clearRect(0, 0, 360, 380);
      for (const p of points) {
        const { x, y, value, seed } = p;
        const wx = x - mx,
          wy = y - my;
        const force = still
          ? 0
          : Math.max(0, 1 - (wx * wx + wy * wy) / 6400) ** 2;
        const wave =
          Math.sin(x * 0.071 + y * 0.019 - t * 2.5) +
          0.5 * Math.sin(y * 0.051 + t * 1.6 + x * 0.018);
        const ripple =
          age < 1.25 && age >= 0
            ? Math.sin((Math.hypot(x - px, y - py) - age * 300) * 0.065) *
              Math.max(
                0,
                1 - Math.abs(Math.hypot(x - px, y - py) - age * 300) / 60,
              ) *
              (1 - age / 1.25)
            : 0;
        p.dx = still
          ? 0
          : p.dx * 0.79 + force * (wx * 0.09 + Math.sin(t * 6 + y * 0.2) * 2);
        p.dy = still ? 0 : p.dy * 0.79 + force * (wy * 0.11 + wave * 2);
        const glow = Math.max(
          0,
          1 - Math.abs(y - (((t * 80) % 570) - 100) + x * 0.18) / 42,
        );
        const glyph = Math.max(
          0,
          Math.min(
            9,
            Math.floor(
              (value - 76) / 23 + seed * 0.43 + wave * 0.36 + glow * 0.9,
            ),
          ),
        );
        ctx.globalAlpha = Math.min(
          1,
          0.27 + value / 370 + wave * 0.07 + glow * 0.2 + force * 0.24,
        );
        ctx.drawImage(
          atlas,
          glyph * 22,
          0,
          22,
          24,
          x - 5.5 + p.dx + scatter * seed * 88 + wave * 1.1,
          y -
            6 +
            p.dy +
            wave * 2.35 +
            ripple * 14 +
            scatter * Math.sin(x * y) * 85,
          11,
          12,
        );
      }
    }
    function reset() {
      cancelAnimationFrame(frame);
      last = 0;
      paint(performance.now());
    }
    function pointer(e: PointerEvent) {
      const b = canvas.getBoundingClientRect();
      mx = ((e.clientX - b.left) * 360) / b.width;
      my = ((e.clientY - b.top) * 380) / b.height;
      if (e.type === "pointerdown") {
        px = mx;
        py = my;
        pulse = (performance.now() - start) / 1000;
      }
    }
    function release() {
      mx = my = -600;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reset();
    });
    observer.observe(canvas);
    canvas.onpointerdown = canvas.onpointermove = pointer;
    canvas.onpointerleave =
      canvas.onpointercancel =
      canvas.onpointerup =
        release;
    document.addEventListener("visibilitychange", reset);
    document.addEventListener("gamechange", reset);
    reduced.addEventListener("change", reset);
    return () => {
      observer.disconnect();
      photo.onload = null;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", reset);
      document.removeEventListener("gamechange", reset);
      reduced.removeEventListener("change", reset);
    };
  }, []);
  return <canvas ref={ref} width={720} height={760} aria-hidden="true" />;
}
