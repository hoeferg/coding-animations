// Bullseye — a dart is thrown at the first dartboard and MISSES it entirely; the
// camera pans to follow the tumbling dart and a second board scrolls into view,
// where the dart lands a dead-center bullseye. Then a banner drops:
// "FAILED TASK IS A SUCCESS". Auto-loops (fully CSS-driven, synchronized 6s cycle).
// The joke: you missed what you aimed at but hit something better.
//
// Contract: export start(stage) / stop(). Motion is 100% CSS keyframes — no JS
// timers/intervals/rAF are created, so stop() only has to remove the DOM.

import { makeSprite } from "./pixel.js";

const SVGNS = "http://www.w3.org/2000/svg";

/* ---------- The dart (pixel-art sprite, tip pointing right) ---------- */
const DART_PAL = {
  f: "#20c4e6", // flight, light cyan
  F: "#0e86a0", // flight, dark cyan (feather bands)
  s: "#d8d8d8", // shaft
  b: "#5a5f66", // barrel, dark metal
  B: "#9aa0a8", // barrel highlight
  t: "#e6e6e6", // tip, silver
  T: "#ffffff", // tip point
};
const DART = [
  "FF..............",
  "FFF.............",
  "ffff............",
  "fffffssssbBbtt..",
  "fffffssssbBbtttT",
  "fffffssssbBbtt..",
  "ffff............",
  "FFF.............",
  "FF..............",
];

/* ---------- A proper regulation-style dartboard as crisp SVG ---------- */
function dartboard() {
  const NS = SVGNS;
  const cx = 50,
    cy = 50;
  const NUMS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

  // radii (playing area fits inside a 0..50 disc)
  const rNum = 45.5; // number placement
  const rDoubleO = 42,
    rDoubleI = 39;
  const rTripleO = 27,
    rTripleI = 24;
  const rBullO = 5,
    rBullI = 2.4;

  const DARK = "#1c1c1c",
    CREAM = "#e7d7a6";
  const RED = "#c8302a",
    GREEN = "#2f9e54";
  const WIRE = "#a6a6a6";

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-3 -3 106 106");
  svg.setAttribute("width", 260);
  svg.setAttribute("height", 260);
  svg.classList.add("sprite", "dart-board");

  const pt = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const add = (el) => svg.appendChild(el);
  const circle = (r, fill, stroke, sw) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", cx);
    c.setAttribute("cy", cy);
    c.setAttribute("r", r);
    c.setAttribute("fill", fill || "none");
    if (stroke) {
      c.setAttribute("stroke", stroke);
      c.setAttribute("stroke-width", sw || 0.5);
    }
    return c;
  };
  const wedge = (rIn, rOut, a0, a1, fill) => {
    const [x0, y0] = pt(rOut, a0);
    const [x1, y1] = pt(rOut, a1);
    const [x2, y2] = pt(rIn, a1);
    const [x3, y3] = pt(rIn, a0);
    const p = document.createElementNS(NS, "path");
    p.setAttribute(
      "d",
      `M${x0} ${y0} A${rOut} ${rOut} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${rIn} ${rIn} 0 0 0 ${x3} ${y3} Z`
    );
    p.setAttribute("fill", fill);
    return p;
  };

  // Metal rim + black number ring backdrop.
  add(circle(50, "#0c0c0c"));
  add(circle(50, "none", "#3a3f45", 2.4));
  add(circle(48.6, "none", "#63696f", 0.7));

  // 20 sectors: single bodies + double/triple ring segments.
  for (let i = 0; i < 20; i++) {
    const center = -90 + i * 18; // sector for number 20 sits at the top
    const a0 = center - 9,
      a1 = center + 9;
    const dark = i % 2 === 0;
    const body = dark ? DARK : CREAM;
    const ring = dark ? RED : GREEN;
    add(wedge(rBullO, rTripleI, a0, a1, body)); // inner single
    add(wedge(rTripleI, rTripleO, a0, a1, ring)); // triple
    add(wedge(rTripleO, rDoubleI, a0, a1, body)); // outer single
    add(wedge(rDoubleI, rDoubleO, a0, a1, ring)); // double
  }

  // Bull: green outer, red inner.
  add(circle(rBullO, GREEN));
  add(circle(rBullI, RED));
  add(circle(rBullI * 0.4, "#e85a52")); // tiny center highlight

  // Spider wires: ring circles + radial spokes.
  for (const r of [rBullO, rTripleI, rTripleO, rDoubleI, rDoubleO]) {
    add(circle(r, "none", WIRE, 0.55));
  }
  for (let i = 0; i < 20; i++) {
    const a = -99 + i * 18;
    const [x0, y0] = pt(rBullO, a);
    const [x1, y1] = pt(rDoubleO, a);
    const ln = document.createElementNS(NS, "line");
    ln.setAttribute("x1", x0);
    ln.setAttribute("y1", y0);
    ln.setAttribute("x2", x1);
    ln.setAttribute("y2", y1);
    ln.setAttribute("stroke", WIRE);
    ln.setAttribute("stroke-width", 0.55);
    add(ln);
  }

  // Numbers around the ring.
  for (let i = 0; i < 20; i++) {
    const center = -90 + i * 18;
    const [x, y] = pt(rNum, center);
    const tx = document.createElementNS(NS, "text");
    tx.setAttribute("x", x);
    tx.setAttribute("y", y);
    tx.setAttribute("fill", "#e7d7a6");
    tx.setAttribute("font-size", "5");
    tx.setAttribute("font-family", "'Courier New', monospace");
    tx.setAttribute("font-weight", "bold");
    tx.setAttribute("text-anchor", "middle");
    tx.setAttribute("dominant-baseline", "central");
    tx.textContent = NUMS[i];
    add(tx);
  }

  return svg;
}

let root = null;

export function start(stage) {
  root = document.createElement("div");
  root.className = "dart-scene";

  const caption = document.createElement("div");
  caption.className = "anim-caption";
  caption.textContent = "// missed the target. shipped anyway.";
  root.appendChild(caption);

  const world = document.createElement("div");
  world.className = "dart-world";

  // --- Board 1 (the intended target — gets whiffed) ---
  const board1 = document.createElement("div");
  board1.className = "dart-board1";
  board1.appendChild(dartboard());
  const miss = document.createElement("div");
  miss.className = "dart-miss";
  const puff = document.createElement("div");
  puff.className = "dart-puff";
  const missText = document.createElement("div");
  missText.className = "dart-miss-text";
  missText.textContent = "MISS!";
  miss.appendChild(puff);
  miss.appendChild(missText);
  board1.appendChild(miss);

  // --- Board 2 (the happy accident — dead-center bullseye) ---
  const board2 = document.createElement("div");
  board2.className = "dart-board2";
  board2.appendChild(dartboard());

  const hit = document.createElement("div");
  hit.className = "dart-hit";
  board2.appendChild(hit);

  const sparks = document.createElement("div");
  sparks.className = "dart-sparks";
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("div");
    s.className = "dart-spark";
    s.style.setProperty("--a", `${i * 36}deg`);
    sparks.appendChild(s);
  }
  board2.appendChild(sparks);

  const bullText = document.createElement("div");
  bullText.className = "dart-bullseye-text";
  bullText.textContent = "BULLSEYE!";
  board2.appendChild(bullText);

  // --- The flying dart (flier handles the flight path, sprite handles spin) ---
  const flier = document.createElement("div");
  flier.className = "dart-flier";
  const trail = document.createElement("div");
  trail.className = "dart-trail";
  const dart = makeSprite(DART, DART_PAL, { scale: 5, cls: "dart-dart" });
  flier.appendChild(trail);
  flier.appendChild(dart);

  world.appendChild(board1);
  world.appendChild(board2);
  world.appendChild(flier);
  root.appendChild(world);

  // Banner rides on the screen (outside the panning world) so it stays centered.
  const banner = document.createElement("div");
  banner.className = "dart-banner";
  banner.textContent = "FAILED TASK IS A SUCCESS";
  root.appendChild(banner);

  stage.appendChild(root);
}

export function stop() {
  // Pure-CSS animation: no timers/intervals/rAF were created, so removing the
  // DOM subtree tears everything down with zero leaks.
  if (root) {
    root.remove();
    root = null;
  }
}
