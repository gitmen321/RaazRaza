import { useEffect, useRef } from "react";
// Paths follow the supplied portrait in its original 960 × 1280 coordinate space.
const layers: [number, string][] = [
  [
    115,
    "M28 1000 Q73 810 190 810 L290 777 Q292 730 354 707 L520 690 Q560 684 584 736 Q794 773 819 809 L891 1000Z",
  ],
  [64, "M360 668 L516 570 Q511 690 559 730 L427 896 L326 790Z"],
  [128, "M516 586 L531 699 L555 733 L427 893 L390 839 Q493 795 516 586"],
  [
    210,
    "M288 779 L338 826 L425 899 L319 853Z M432 886 L563 714 L635 805 L547 777Z",
  ],
  [
    138,
    "M255 469 L284 579 Q284 640 353 714 Q374 751 456 709 Q515 659 521 578 Q551 578 543 506 Q540 472 519 491 L482 395Z",
  ],
  [
    216,
    "M374 474 L484 432 Q516 516 485 603 L458 666 L407 700 L347 689 L324 619 L356 545Z",
  ],
  [
    177,
    "M290 571 L332 552 L347 576 L319 624 L306 631Z M296 530 L306 505 L340 506 L357 517Z M378 491 L450 460 L475 486 L426 486Z",
  ],
  [
    102,
    "M265 510 L358 500 L340 561 L310 581 L281 568Z M367 510 L460 479 L482 512 L403 550 L375 542Z",
  ],
  [
    158,
    "M284 553 Q308 525 343 540 L313 544Z M388 523 Q421 491 467 511 L426 509Z",
  ],
  [
    12,
    "M268 533 Q297 501 339 529 L312 523Z M376 509 Q412 476 463 500 L414 496Z M282 559 Q304 530 340 545 L297 555Z M389 530 Q416 501 464 514 Q429 537 389 530",
  ],
  [
    252,
    "M363 522 L337 601 L378 611 L398 587 L375 585Z M405 558 L471 530 L457 571Z M347 672 L428 641 L392 667Z",
  ],
  [
    43,
    "M327 610 L340 592 L348 609 L380 616 L410 599 L384 626 L325 616Z M313 663 Q329 632 397 613 L445 617 L395 628Z M328 661 L429 635 L453 641 L431 641 L379 661Z M336 692 Q397 735 501 628 Q427 769 351 719Z",
  ],
  [
    72,
    "M268 532 Q235 530 241 489 Q171 478 199 416 Q184 373 237 353 Q242 313 306 317 Q365 262 401 307 Q458 279 477 323 Q556 328 545 390 Q584 416 553 451 L578 457 Q563 485 513 489 L495 514 L480 452 Q442 462 413 433 Q433 482 380 501 L395 466 Q354 527 262 481Z",
  ],
  [
    145,
    "M207 421 Q219 331 316 347 Q238 347 207 421 M260 365 Q313 447 376 354 Q332 462 260 365 M211 444 Q285 521 375 446 Q300 534 211 444 M356 319 Q430 285 456 378 Q427 309 356 319 M465 433 Q568 376 478 337 Q590 382 465 433 M401 404 Q488 475 519 417 Q487 487 401 404 M285 326 Q343 292 372 323 Q332 308 285 326",
  ],
];
export default function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!,
      mask = document.createElement("canvas");
    mask.width = 960;
    mask.height = 1000;
    const m = mask.getContext("2d")!;
    for (const [v, d] of layers) {
      m.fillStyle = "rgb(" + v + ",0,0)";
      m.fill(new Path2D(d));
    }
    const data = m.getImageData(0, 0, 960, 1000).data;
    const dots: { x: number; y: number; v: number; seed: number }[] = [];
    for (let y = 275; y < 977; y += 10)
      for (let x = 95; x < 770; x += 7) {
        const v = data[(960 * y + x) * 4];
        if (v)
          dots.push({
            x: (x - 95) * 0.52,
            y: (y - 265) * 0.52,
            v,
            seed: Math.sin(x * 8 + y * 37),
          });
      }
    const atlas = document.createElement("canvas");
    atlas.width = 200;
    atlas.height = 20;
    const a = atlas.getContext("2d")!;
    a.font = "bold 13px monospace";
    a.fillStyle = "#64ffda";
    Array.from("..:-=+*#%@").forEach((c, i) => a.fillText(c, i * 20 + 4, 14));
    ctx.scale(2, 2);
    let frame = 0,
      last = 0,
      visible = false,
      mx = -500,
      my = -500;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
      start = performance.now();
    function paint(now: number) {
      if (!visible) return;
      const still = reduced.matches;
      if (!still) frame = requestAnimationFrame(paint);
      if (!still && last && now - last < 40) return;
      last = now;
      const t = still ? 0 : (now - start) / 1000,
        scatter = still ? 0 : Math.max(0, 1 - t / 1.35) ** 3;
      ctx.clearRect(0, 0, 360, 380);
      for (const { x, y, v, seed } of dots) {
        const dx = x - mx,
          dy = y - my,
          r = still
            ? 0
            : Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 66) ** 2 * 3;
        const wave = Math.sin(x * 0.059 + y * 0.013 + t * 1.75);
        ctx.globalAlpha = Math.min(
          1,
          0.22 + v / 320 + wave * 0.09 + seed * 0.07,
        );
        ctx.drawImage(
          atlas,
          Math.max(0, Math.min(9, Math.floor(v / 29 + seed * 0.85))) * 20,
          0,
          20,
          20,
          x - 4 + dx * r + scatter * seed * 55,
          y - 5 + dy * r + wave * 1.65 + scatter * Math.cos(x * y) * 50,
          10,
          10,
        );
      }
    }
    function reset() {
      cancelAnimationFrame(frame);
      paint(performance.now());
    }
    canvas.onpointermove = (e) => {
      const b = canvas.getBoundingClientRect();
      mx = ((e.clientX - b.left) * 360) / b.width;
      my = ((e.clientY - b.top) * 380) / b.height;
    };
    canvas.onpointerleave = () => {
      mx = my = -500;
    };
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      reset();
    });
    obs.observe(canvas);
    reduced.addEventListener("change", reset);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", reset);
    };
  }, []);
  return <canvas ref={ref} width="720" height="760" aria-hidden="true" />;
}
