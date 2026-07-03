// Bug Smash — a hammer squashes a spider, then 29 numbered bug-spiders (#99..#127)
// scurry out from under it. Auto-loops. The joke: fix one bug, 29 crawl out.

import { makeSprite, rand } from "./pixel.js";

// ---- Sprite data ----
const SPIDER_PAL = { L: "#141018", b: "#5a3c86", B: "#7d5bb0", e: "#ff3b3b" };
const SPIDER = [
  "L...bbbbb...L",
  ".L.bbBBBbb.L.",
  "..bBBBBBBBb..",
  "L.bBBeBeBBb.L",
  ".LbBBBBBBBbL.",
  "..bBBBBBBBb..",
  ".LbBBBBBBBbL.",
  "L.bBBBBBBBb.L",
  "..bbBBBBBbb..",
  ".L..bbbbb..L.",
  "L....bbb....L",
];

const SMASHED = [
  "L..bBBBBBBBb..L",
  ".LbBBBBBBBBBbL.",
  "bBBBeBBBBBeBBBb",
  ".LbBBBBBBBBBbL.",
  "L..bBBBBBBBb..L",
];

const HAMMER_PAL = { H: "#c3ccd4", h: "#828c94", w: "#8a5a2b", W: "#a9713a", k: "#5c3a17" };
const HAMMER = [
  "hHHHHHHHh",
  "HHHHHHHHH",
  "HHHHHHHHH",
  "HHHHHHHHH",
  "hHHHHHHHh",
  "...kWk...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...kwk...",
];

const MINI_PAL = { l: "#141018", b: "#6a4c96", B: "#8d6bc0", e: "#ff5b5b" };
const MINI = ["l..b..l", ".lbBbl.", "..beb..", ".lbBbl.", "l..b..l"];

// ---- Module state ----
let root = null;
let timers = [];
let stopped = false;

function later(fn, ms) {
  const id = setTimeout(() => {
    if (!stopped) fn();
  }, ms);
  timers.push(id);
}

export function start(stage) {
  stopped = false;
  timers = [];
  root = document.createElement("div");
  root.className = "bug-scene";
  const caption = document.createElement("div");
  caption.className = "anim-caption";
  caption.textContent = "// fix one bug — 29 crawl out";
  root.appendChild(caption);
  stage.appendChild(root);
  loop();
}

export function stop() {
  stopped = true;
  timers.forEach(clearTimeout);
  timers = [];
  if (root) {
    root.remove();
    root = null;
  }
}

function loop() {
  if (stopped || !root) return;

  // Clear everything except the caption.
  root.querySelectorAll(".bug-actor").forEach((n) => n.remove());

  const spider = makeSprite(SPIDER, SPIDER_PAL, { scale: 10, cls: "bug-actor bug-spider stage-center" });
  root.appendChild(spider);

  const hand = document.createElement("div");
  hand.className = "bug-actor bug-hand";
  const hammer = makeSprite(HAMMER, HAMMER_PAL, { scale: 10, cls: "bug-hammer" });
  hand.appendChild(hammer);
  root.appendChild(hand);

  later(() => hammer.classList.add("swing"), 800);
  later(() => impact(spider), 800 + 520);
  later(loop, 800 + 520 + 3400); // full cycle then restart
}

function impact(spider) {
  if (stopped || !root) return;
  spider.remove();

  const smashed = makeSprite(SMASHED, SPIDER_PAL, { scale: 10, cls: "bug-actor bug-smashed stage-center" });
  root.appendChild(smashed);

  // Impact stars
  for (let i = 0; i < 7; i++) {
    const star = document.createElement("div");
    star.className = "bug-actor bug-star";
    star.textContent = "+";
    star.style.setProperty("--sx", `${rand(-90, 90)}px`);
    star.style.setProperty("--sy", `${rand(-70, 20)}px`);
    star.style.animationDelay = `${i * 20}ms`;
    root.appendChild(star);
  }

  // 29 numbered spiders scurry out: #99 .. #127
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxDist = Math.max(vw, vh) * 0.72;
  for (let n = 99; n <= 127; n++) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(maxDist * 0.6, maxDist);
    spawnMini(n, Math.cos(angle) * dist, Math.sin(angle) * dist);
  }
}

function spawnMini(n, tx, ty) {
  const wrap = document.createElement("div");
  wrap.className = "bug-actor bug-mini stage-center";
  wrap.style.setProperty("--tx", `${tx}px`);
  wrap.style.setProperty("--ty", `${ty}px`);
  wrap.style.animationDelay = `${rand(0, 350)}ms`;

  const sprite = makeSprite(MINI, MINI_PAL, { scale: 4, cls: "bug-mini-sprite" });
  const num = document.createElement("span");
  num.className = "bug-num";
  num.textContent = "#" + n;

  wrap.appendChild(sprite);
  wrap.appendChild(num);
  root.appendChild(wrap);
}
