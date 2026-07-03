// Wake a Mole — moles pop from holes, the hammer swings and ALWAYS misses
// (the mole ducks a beat before the hammer lands; hammer thuds the dirt).
// Auto-loops. A Playwright / flaky-test pun: the hammer never connects.

import { makeSprite, randInt } from "./pixel.js";

const MOLE_PAL = { m: "#5f3a1c", M: "#8a552a", e: "#000000", n: "#2a1a0e", p: "#c08a55" };
const MOLE = [
  "...mmmmm...",
  "..mMMMMMm..",
  ".mMMMMMMMm.",
  ".mMeMMMeMm.",
  ".mMMMMMMMm.",
  ".mMMnnnMMm.",
  "..mMMMMMm..",
  "...MMMMM...",
  "..p.....p..",
  ".pp.....pp.",
];

const DIRT_PAL = { d: "#5a3a1c", D: "#6e4a26", o: "#140d06" };
const MOUND = [
  "...dDDDDDd...",
  ".dDDDDDDDDDd.",
  "dDDDoooooDDDd",
  "ddDDoooooDDdd",
];

const HAMMER_PAL = { H: "#c3ccd4", h: "#828c94", w: "#8a5a2b", W: "#a9713a", k: "#5c3a17" };
// Head at the BOTTOM so it drops straight down onto the dirt.
const HAMMER = [
  "...kwk...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "...wWw...",
  "hHHHHHHHh",
  "HHHHHHHHH",
  "HHHHHHHHH",
  "HHHHHHHHH",
  "hHHHHHHHh",
];

const HOLE_COUNT = 5;

let root = null;
let ground = null;
let hammer = null;
let hammerWrap = null;
let holes = [];
let timers = [];
let stopped = false;
let lastHole = -1;

function later(fn, ms) {
  const id = setTimeout(() => {
    if (!stopped) fn();
  }, ms);
  timers.push(id);
}

function buildHole() {
  const hole = document.createElement("div");
  hole.className = "mole-hole";

  const pit = document.createElement("div");
  pit.className = "mole-pit";
  const mole = makeSprite(MOLE, MOLE_PAL, { scale: 6, cls: "mole-sprite" });
  pit.appendChild(mole);

  const mound = makeSprite(MOUND, DIRT_PAL, { scale: 6, cls: "mole-mound" });

  hole.appendChild(pit);
  hole.appendChild(mound);
  return hole;
}

export function start(stage) {
  stopped = false;
  timers = [];
  holes = [];
  lastHole = -1;

  root = document.createElement("div");
  root.className = "mole-scene";

  const caption = document.createElement("div");
  caption.className = "anim-caption";
  caption.textContent = "// whac-a-mole: 0 hits, 100% flaky";
  root.appendChild(caption);

  ground = document.createElement("div");
  ground.className = "mole-ground";
  for (let i = 0; i < HOLE_COUNT; i++) {
    const hole = buildHole();
    ground.appendChild(hole);
    holes.push(hole);
  }

  const hand = document.createElement("div");
  hand.className = "mole-hammer";
  hammer = makeSprite(HAMMER, HAMMER_PAL, { scale: 7, cls: "mole-hammer-sprite" });
  hand.appendChild(hammer);
  ground.appendChild(hand);
  hammerWrap = hand;

  root.appendChild(ground);
  stage.appendChild(root);

  later(cycle, 500);
}

export function stop() {
  stopped = true;
  timers.forEach(clearTimeout);
  timers = [];
  if (root) {
    root.remove();
    root = null;
  }
  holes = [];
  hammer = null;
  hammerWrap = null;
  ground = null;
}

function cycle() {
  if (stopped || !root) return;

  // Pick a different hole than last time.
  let i = randInt(0, HOLE_COUNT - 1);
  if (i === lastHole) i = (i + 1) % HOLE_COUNT;
  lastHole = i;
  const hole = holes[i];

  // Move the hammer above this hole (choppy jump).
  const cx = hole.offsetLeft + hole.offsetWidth / 2;
  const topY = hole.offsetTop - 150;
  hammerWrap.style.left = cx + "px";
  hammerWrap.style.top = topY + "px";

  hole.classList.add("up"); // mole pops up

  later(() => hammerWrap.classList.add("swing"), 560); // hammer starts down
  later(() => hole.classList.remove("up"), 820); // mole ducks just before impact
  later(() => puff(hole), 940); // dirt puff where the hammer lands
  later(() => hammerWrap.classList.remove("swing"), 1240);
  later(cycle, 1650);
}

function puff(hole) {
  if (stopped || !root) return;
  const p = document.createElement("div");
  p.className = "mole-puff";
  p.style.left = hole.offsetLeft + hole.offsetWidth / 2 + "px";
  p.style.top = hole.offsetTop + "px";
  p.textContent = "* pow *";
  ground.appendChild(p);
  later(() => p.remove(), 500);
}
