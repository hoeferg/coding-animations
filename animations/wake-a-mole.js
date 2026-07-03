// Wake a Mole — moles pop from a tidy arcade board, a mallet swings and ALWAYS
// misses. The mole ducks a beat before impact; the hammer thuds empty dirt,
// bounces, kicks up dust, and a "MISS!" tag floats off. A grinning mole often
// pops elsewhere to taunt. Auto-loops forever — snappy, arcade-fast.
//
// A Playwright / flaky-test pun: 0 hits, 100% flaky — the hammer never connects.

import { makeSprite, rand, randInt } from "./pixel.js";

/* ---------- Sprites (full-color pixel art) ---------- */

const MOLE_PAL = {
  o: "#1a1008", // outline
  m: "#6b3f1e", // dark fur
  M: "#8a5a2e", // mid fur
  L: "#b07c44", // light fur
  b: "#e2b483", // face tan
  W: "#ffffff", // eye white
  e: "#10141a", // pupil
  n: "#ff5d7a", // nose (pink)
  s: "#f0c79c", // snout / muzzle
  t: "#fff6e6", // teeth
  B: "#f3d9b0", // belly
  p: "#9a6a3a", // paw
  c: "#ffe9c8", // claw
  g: "#4a2a12", // closed-eye line
};

// Eyes-open, smug grin, little paws over the rim.
const MOLE = [
  "....oooooo....",
  "..oomMMMMmoo..",
  ".omMMLLLLMMmo.",
  "omMLLLLLLLLMmo",
  "oMLLbbbbbbLLMo",
  "oMLbWebbbeWbLo",
  "oMLbbbnnbbbLLo",
  "oMLbbsssssbLLo",
  "oMLbbtttttbLLo",
  ".oMLbbbbbbLLo.",
  "..oMMLLLLMMo..",
  ".poMMbBBbMMop.",
  "..cp......pc..",
];
// Blink frame: same mole, eyes closed to happy lines.
const MOLE_BLINK = MOLE.map((r, i) => (i === 5 ? "oMLbggbbbggbLo" : r));

const HAMMER_PAL = {
  o: "#14100a", // outline
  w: "#6e4420", // wood dark
  W: "#9c6a34", // wood light
  R: "#ff5555", // head red
  r: "#c62f2f", // head red shadow
  H: "#ffd0d0", // head highlight
};
const HAMMER = [
  "....oooo....",
  "...owwwwo...",
  "...owWWwo...",
  "...owWWwo...",
  "...owWWwo...",
  "...owWWwo...",
  "..oooooooo..",
  ".oRRRRRRRRo.",
  "oRHHRRRRHHRo",
  "oRRRRRRRRRRo",
  "orrRRRRRRrro",
  "orrrrrrrrrro",
  ".orrrrrrrro.",
  "..oooooooo..",
];

const HOLE_COUNT = 6; // tidy 3 x 2 cabinet board

const MISS = ["MISS!", "// no hit", "whiff", "0/1", "try again", "off by one"];
const TAUNTS = ["// flaky", "still here", "lol", "retry?", "can't catch me", "again?"];

/* ---------- State ---------- */

let root = null;
let cabinet = null;
let board = null;
let caption = null;
let hammerWrap = null;
let holes = [];
let timers = [];
let stopped = false;
let lastHole = -1;
let cycleN = 0;
let attempts = 0;

function later(fn, ms) {
  const id = setTimeout(() => {
    if (!stopped) fn();
  }, ms);
  timers.push(id);
  return id;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

/* ---------- Build ---------- */

function buildHole() {
  const hole = document.createElement("div");
  hole.className = "mole-hole";

  const mouth = document.createElement("div");
  mouth.className = "mole-hole-mouth";

  const pit = document.createElement("div");
  pit.className = "mole-pit";

  const figure = document.createElement("div");
  figure.className = "mole-figure";
  const body = document.createElement("div");
  body.className = "mole-body";
  body.appendChild(makeSprite(MOLE, MOLE_PAL, { scale: 6, cls: "mole-open" }));
  body.appendChild(makeSprite(MOLE_BLINK, MOLE_PAL, { scale: 6, cls: "mole-blink" }));
  figure.appendChild(body);
  pit.appendChild(figure);

  const lip = document.createElement("div");
  lip.className = "mole-hole-lip";

  hole.appendChild(mouth); // behind
  hole.appendChild(pit); // mole (clipped)
  hole.appendChild(lip); // front rim, over the mole's base
  return hole;
}

export function start(stage) {
  stopped = false;
  timers = [];
  holes = [];
  lastHole = -1;
  cycleN = 0;
  attempts = 0;

  root = document.createElement("div");
  root.className = "mole-scene";

  caption = document.createElement("div");
  caption.className = "anim-caption";
  updateCaption();
  root.appendChild(caption);

  cabinet = document.createElement("div");
  cabinet.className = "mole-cabinet";

  const marquee = document.createElement("div");
  marquee.className = "mole-marquee";
  marquee.textContent = "WHAC-A-FLAKE";
  cabinet.appendChild(marquee);

  board = document.createElement("div");
  board.className = "mole-board";
  for (let i = 0; i < HOLE_COUNT; i++) {
    const hole = buildHole();
    board.appendChild(hole);
    holes.push(hole);
  }

  const hand = document.createElement("div");
  hand.className = "mole-hammer";
  hand.appendChild(makeSprite(HAMMER, HAMMER_PAL, { scale: 7, cls: "mole-hammer-sprite" }));
  board.appendChild(hand);
  hammerWrap = hand;

  cabinet.appendChild(board);
  root.appendChild(cabinet);
  stage.appendChild(root);

  later(cycle, 380);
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
  caption = null;
  hammerWrap = null;
  board = null;
  cabinet = null;
}

/* ---------- Loop ---------- */

function updateCaption() {
  if (caption) caption.textContent = `// whac-a-mole: 0 hits / ${attempts} tries — 100% flaky`;
}

function cycle() {
  if (stopped || !root) return;
  cycleN++;
  attempts++;
  updateCaption();

  const multi = cycleN % 4 === 0; // occasionally a couple pop at once
  const doTaunt = cycleN % 3 === 0; // occasionally a grinning taunt elsewhere

  // Pick the target hole (different from last time).
  let ti = randInt(0, HOLE_COUNT - 1);
  if (ti === lastHole) ti = (ti + 1) % HOLE_COUNT;
  lastHole = ti;
  const target = holes[ti];

  const upNow = [target];
  if (multi) {
    let guard = 0;
    while (upNow.length < 2 && guard++ < 20) {
      const h = holes[randInt(0, HOLE_COUNT - 1)];
      if (!upNow.includes(h)) upNow.push(h);
    }
  }

  placeHammer(target);
  upNow.forEach((h) => popMole(h, false));

  // Anticipation: the target flinches back, then the mallet swings.
  later(() => target.classList.add("mole-brace"), 90);
  later(swing, 150); // swing anim runs 0.42s; impact lands ~230ms in

  // The dodge: every popped mole ducks a beat BEFORE impact.
  later(() => upNow.forEach(duckMole), 270);

  // Impact on empty dirt: dust, cabinet shake, floating "MISS!".
  later(() => impact(target), 380);
  later(() => dust(target, true), 470); // secondary bounce puff
  later(() => hammerWrap && hammerWrap.classList.remove("swing"), 580);

  // A grinning mole pops elsewhere to taunt.
  if (doTaunt) later(() => taunt(ti), 430);

  // Next whack — tight, arcade rhythm (~0.9–1.12s per cycle).
  later(cycle, 900 + randInt(0, 220));
}

/* ---------- Moles ---------- */

function popMole(hole, isTaunt) {
  hole.classList.remove("mole-duck");
  hole.classList.add("mole-up");
  if (isTaunt) hole.classList.add("mole-taunt");
  later(() => blink(hole), 130 + randInt(0, 140));
}

function blink(hole) {
  if (stopped || !root || !hole.classList.contains("mole-up")) return;
  hole.classList.add("mole-blink-on");
  later(() => hole.classList.remove("mole-blink-on"), 90);
}

function duckMole(hole) {
  hole.classList.remove("mole-up", "mole-brace", "mole-taunt");
  hole.classList.add("mole-duck");
  later(() => hole.classList.remove("mole-duck", "mole-blink-on"), 160);
}

function taunt(excludeIdx) {
  if (stopped || !root) return;
  let j = randInt(0, HOLE_COUNT - 1);
  if (j === excludeIdx) j = (j + 1) % HOLE_COUNT;
  const h = holes[j];
  popMole(h, true);
  tag(h, pick(TAUNTS));
  later(() => duckMole(h), 480);
}

/* ---------- Hammer ---------- */

function placeHammer(hole) {
  if (!hammerWrap) return;
  const cx = hole.offsetLeft + hole.offsetWidth / 2;
  hammerWrap.style.left = cx + 26 + "px"; // approach from the side
  hammerWrap.style.top = hole.offsetTop - 130 + "px";
}

function swing() {
  if (stopped || !hammerWrap) return;
  hammerWrap.classList.add("swing");
}

/* ---------- Miss comedy ---------- */

function impact(hole) {
  if (stopped || !root) return;
  dust(hole, false);
  shake();
  tag(hole, pick(MISS));
}

function shake() {
  if (!cabinet) return;
  cabinet.classList.add("mole-shake");
  later(() => cabinet && cabinet.classList.remove("mole-shake"), 170);
}

function dust(hole, small) {
  if (stopped || !root || !board) return;
  const x = hole.offsetLeft + hole.offsetWidth / 2;
  const y = hole.offsetTop + hole.offsetHeight - 16;

  const cloud = document.createElement("div");
  cloud.className = "mole-dust" + (small ? " mole-dust-sm" : "");
  cloud.style.left = x + "px";
  cloud.style.top = y + "px";
  board.appendChild(cloud);
  later(() => cloud.remove(), 380);

  const bits = small ? 3 : 6;
  for (let k = 0; k < bits; k++) {
    const b = document.createElement("div");
    b.className = "mole-bit";
    b.style.setProperty("--dx", Math.round(rand(-46, 46)) + "px");
    b.style.setProperty("--dy", Math.round(rand(-56, -20)) + "px");
    b.style.left = x + "px";
    b.style.top = y + "px";
    board.appendChild(b);
    later(() => b.remove(), 400);
  }
}

function tag(hole, text) {
  if (stopped || !root || !board) return;
  const t = document.createElement("div");
  t.className = "mole-tag";
  t.textContent = text;
  t.style.left = hole.offsetLeft + hole.offsetWidth / 2 + "px";
  t.style.top = hole.offsetTop - 4 + "px";
  board.appendChild(t);
  later(() => t.remove(), 680);
}
