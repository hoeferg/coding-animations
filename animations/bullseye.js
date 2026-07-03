// Bullseye — a dart misses the first dartboard; the camera pans to follow it and
// a second board scrolls in, where the dart lands a bullseye. Then a banner:
// "FAILED TASK IS A SUCCESS". Auto-loops (fully CSS-driven, synchronized 6s cycle).
// The joke: you missed what you aimed at but hit something better.

import { makeSprite } from "./pixel.js";

const DART_PAL = { F: "#18b0d0", b: "#8a8a8a", t: "#d8d8d8", P: "#f4f4f4" };
const DART = [
  "F...........",
  "FF.bbbbbbb..",
  "FFFbbbbbbttP",
  "FF.bbbbbbb..",
  "F...........",
];

const SVGNS = "http://www.w3.org/2000/svg";

// A dartboard as concentric crisp-edged rings (reads as a target).
function dartboard() {
  const rings = [
    [20, "#141414"],
    [18, "#d9c48a"],
    [14, "#b23a2a"],
    [11, "#d9c48a"],
    [8, "#2f7d4f"],
    [5, "#d9c48a"],
    [3, "#2f7d4f"],
    [1.6, "#e02020"],
  ];
  const svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("width", 200);
  svg.setAttribute("height", 200);
  svg.classList.add("sprite", "dart-board");
  for (const [r, color] of rings) {
    const c = document.createElementNS(SVGNS, "circle");
    c.setAttribute("cx", 20);
    c.setAttribute("cy", 20);
    c.setAttribute("r", r);
    c.setAttribute("fill", color);
    svg.appendChild(c);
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

  const board1 = document.createElement("div");
  board1.className = "dart-board1";
  board1.appendChild(dartboard());

  const board2 = document.createElement("div");
  board2.className = "dart-board2";
  board2.appendChild(dartboard());
  const hit = document.createElement("div");
  hit.className = "dart-hit";
  board2.appendChild(hit);

  const dart = makeSprite(DART, DART_PAL, { scale: 6, cls: "dart-dart" });

  world.appendChild(board1);
  world.appendChild(board2);
  world.appendChild(dart);
  root.appendChild(world);

  // Banner rides on the screen (outside the panning world) so it stays centered.
  const banner = document.createElement("div");
  banner.className = "dart-banner";
  banner.textContent = "FAILED TASK IS A SUCCESS";
  root.appendChild(banner);

  stage.appendChild(root);
}

export function stop() {
  if (root) {
    root.remove();
    root = null;
  }
}
