// Bug Smash — a hammer winds up and slams a spider flat, the screen shakes,
// debris flies, then 29 numbered bug-spiders (#99..#127) scurry out from under
// it in all directions at varied speeds and sizes. Auto-loops.
// The joke: fix one bug, 29 crawl out.

import { makeSprite, rand, randInt } from "./pixel.js";

// ---- Sprite data ----
const SPIDER_PAL = {
  L: "#9a78c8", // legs / outline
  b: "#5a3c86", // body dark
  B: "#7d5bb0", // body mid
  h: "#a884d8", // body highlight
  e: "#ff3b3b", // eyes
  f: "#ffd9e6", // fangs
};
const SPIDER = [
  "L...bbBbb...L",
  ".L.bhBBBhb.L.",
  "..bhBBBBBBb..",
  "L.bBBeBeBBb.L",
  ".LbBBfBfBBbL.",
  "..bBBBBBBBb..",
  ".LbBBBBBBBbL.",
  "L.bBBBBBBBb.L",
  "..bbBBBBBbb..",
  ".L..bbBbb..L.",
  "L....bBb....L",
];

const SMASHED_PAL = {
  L: "#9a78c8",
  b: "#5a3c86",
  B: "#7d5bb0",
  h: "#a884d8",
  x: "#2a1a3a", // dead X eyes
};
const SMASHED = [
  "L..bBBhBhBBb..L",
  ".LbBBBBBBBBBbL.",
  "bBBxBxBhBxBxBBb",
  ".LbBBBBBBBBBbL.",
  "L..bBBBBBBBb..L",
];

const HAMMER_PAL = {
  H: "#c3ccd4",
  S: "#eef4f8", // shine
  h: "#828c94",
  d: "#5c636a", // dark edge
  w: "#8a5a2b",
  W: "#a9713a",
  k: "#5c3a17",
};
const HAMMER = [
  "hHHHHHHHh",
  "HSSHHHHHH",
  "HSHHHHHHH",
  "HHHHHHHHH",
  "ddHHHHHdd",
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

const MINI_PAL = { l: "#9a78c8", b: "#6a4c96", B: "#8d6bc0", e: "#ff5b5b" };
const MINI = ["l.b.b.l", ".lbBbl.", "b.beb.b", ".lbBbl.", "l.b.b.l"];

const DEBRIS_COLORS = ["#7d5bb0", "#5a3c86", "#a884d8", "#00ff41", "#ff5b5b"];

// ---- Timing (ms) ----
const T_SWING = 900; // hammer starts its wind-up + slam
const T_IMPACT = 1440; // moment the head lands
const T_LOOP = 4700; // full cycle length before restart

// ---- Module state ----
let root = null;
let caption = null;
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

  caption = document.createElement("div");
  caption.className = "anim-caption bug-caption";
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
  caption = null;
}

function loop() {
  if (stopped || !root) return;

  // Clear everything except the caption, and reset caption state.
  root.querySelectorAll(".bug-actor").forEach((n) => n.remove());
  root.classList.remove("bug-shake");
  if (caption) caption.classList.remove("bug-caption-hit");

  const spider = makeSprite(SPIDER, SPIDER_PAL, {
    scale: 10,
    cls: "bug-actor bug-spider stage-center",
  });
  root.appendChild(spider);

  const hand = document.createElement("div");
  hand.className = "bug-actor bug-hand";
  const hammer = makeSprite(HAMMER, HAMMER_PAL, { scale: 10, cls: "bug-hammer" });
  hand.appendChild(hammer);
  root.appendChild(hand);

  later(() => hammer.classList.add("swing"), T_SWING);
  later(() => impact(spider, hammer), T_IMPACT);
  later(loop, T_LOOP);
}

function impact(spider, hammer) {
  if (stopped || !root) return;
  spider.remove();

  // Flattened spider pops in with a big squash-and-stretch.
  const smashed = makeSprite(SMASHED, SMASHED_PAL, {
    scale: 10,
    cls: "bug-actor bug-smashed stage-center",
  });
  root.appendChild(smashed);

  // Screen shake + caption reaction.
  root.classList.add("bug-shake");
  if (caption) caption.classList.add("bug-caption-hit");
  later(() => root && root.classList.remove("bug-shake"), 460);

  // Hammer recoils / lifts away after the hit.
  later(() => hammer && hammer.classList.add("lift"), 70);

  burst();
  showCounter();

  // 29 numbered spiders scurry out: #99 .. #127
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxDist = Math.max(vw, vh) * 0.72;
  for (let n = 99; n <= 127; n++) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(maxDist * 0.55, maxDist);
    spawnMini(n, Math.cos(angle) * dist, Math.sin(angle) * dist);
  }
}

function burst() {
  // Spark stars.
  for (let i = 0; i < 8; i++) {
    const star = document.createElement("div");
    star.className = "bug-actor bug-star";
    star.textContent = i % 2 ? "+" : "*";
    star.style.setProperty("--sx", `${rand(-110, 110)}px`);
    star.style.setProperty("--sy", `${rand(-90, 25)}px`);
    star.style.animationDelay = `${i * 18}ms`;
    root.appendChild(star);
  }

  // Debris chunks that fly up then fall with a bit of gravity.
  for (let i = 0; i < 12; i++) {
    const bit = document.createElement("div");
    bit.className = "bug-actor bug-debris";
    bit.style.background =
      DEBRIS_COLORS[randInt(0, DEBRIS_COLORS.length - 1)];
    const s = randInt(4, 9);
    bit.style.width = `${s}px`;
    bit.style.height = `${s}px`;
    bit.style.setProperty("--dx", `${rand(-150, 150)}px`);
    bit.style.setProperty("--dup", `${rand(-70, -130)}px`);
    bit.style.setProperty("--dy", `${rand(70, 180)}px`);
    bit.style.setProperty("--dr", `${rand(-540, 540)}deg`);
    bit.style.animationDelay = `${rand(0, 60)}ms`;
    root.appendChild(bit);
  }

  // Low dust cloud puffing outward along the ground line.
  for (let i = 0; i < 7; i++) {
    const dust = document.createElement("div");
    dust.className = "bug-actor bug-dust";
    dust.style.setProperty("--px", `${rand(-70, 70)}px`);
    dust.style.animationDelay = `${i * 25}ms`;
    root.appendChild(dust);
  }
}

function showCounter() {
  const badge = document.createElement("div");
  badge.className = "bug-actor bug-counter";
  badge.textContent = "+29 BUGS";
  root.appendChild(badge);
}

function spawnMini(n, tx, ty) {
  const wrap = document.createElement("div");
  wrap.className = "bug-actor bug-mini stage-center";
  wrap.style.setProperty("--tx", `${tx}px`);
  wrap.style.setProperty("--ty", `${ty}px`);
  // Varied speed + a small stagger so they don't all leave in lockstep.
  wrap.style.animationDuration = `${rand(2.2, 3.4)}s`;
  wrap.style.animationDelay = `${rand(0, 380)}ms`;
  // ~40% of the swarm freezes, then darts.
  if (Math.random() < 0.4) wrap.classList.add("dart");

  // Varied sizes.
  const sprite = makeSprite(MINI, MINI_PAL, {
    scale: randInt(3, 5),
    cls: "bug-mini-sprite",
  });
  // Slightly varied leg-wiggle tempo per bug.
  sprite.style.animationDuration = `${rand(0.1, 0.2)}s`;

  const num = document.createElement("span");
  num.className = "bug-num";
  num.textContent = "#" + n;

  wrap.appendChild(sprite);
  wrap.appendChild(num);
  root.appendChild(wrap);
}
