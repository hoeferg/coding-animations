// CI/CD Pipeline — a build pipeline goes all-green then ships.
// A glowing packet travels BUILD -> TEST -> DEPLOY along a track; each stage
// lights green with a checkmark as it arrives. TEST shows tests passing, then
// DEPLOY launches a full-color pixel rocket with a "DEPLOYED ✓" flash.
// Auto-loops. Motion is stepped/retro; timers are all tracked and cleared.

import { makeSprite } from "./pixel.js";

// ---- Full-color pixel icons (one per stage) ----
const GEAR_PAL = { s: "#7d8791", S: "#c3ccd4", p: "#3a4046" };
const GEAR = [
  ".s.s.s.",
  "sSSSSSs",
  ".SSSSS.",
  "sSSpSSs",
  ".SSSSS.",
  "sSSSSSs",
  ".s.s.s.",
];

const FLASK_PAL = { m: "#c3ccd4", c: "#35d0ff" };
const FLASK = [
  "..mmm..",
  "..m.m..",
  "..m.m..",
  ".mcccm.",
  ".mcccm.",
  "mcccccm",
  "mmmmmmm",
];

const BOX_PAL = { b: "#a9713a", B: "#8a5a2b", W: "#d9b784" };
const BOX = [
  ".bbbbb.",
  "bBBBBBb",
  "bBWWWBb",
  "bBWWWBb",
  "bBBBBBb",
  ".bbbbb.",
];

// ---- Traveling packet ----
const TOKEN_PAL = { g: "#067a24", G: "#00ff41" };
const TOKEN = [".ggg.", "gGGGg", "gGGGg", ".ggg."];

// ---- Rocket + flame (full color) ----
const ROCKET_PAL = {
  N: "#ff4d4d",
  B: "#eef4f8",
  w: "#35d0ff",
  f: "#3b6bff",
  e: "#9aa4ac",
};
const ROCKET = [
  "....N....",
  "...NNN...",
  "..NBBBN..",
  "..BwwwB..",
  "..BBBBB..",
  ".fBBBBBf.",
  "ffBBBBBff",
  "..eeeee..",
];
const FLAME_PAL = { o: "#ff8a1f", y: "#ffd23b" };
const FLAME = [".ooo.", "oyoyo", ".oyo.", "..y.."];

const STAGES = [
  { key: "build", label: "BUILD", icon: GEAR, pal: GEAR_PAL, left: "14%" },
  { key: "test", label: "TEST", icon: FLASK, pal: FLASK_PAL, left: "50%" },
  { key: "deploy", label: "DEPLOY", icon: BOX, pal: BOX_PAL, left: "86%" },
];

// ---- Timing (ms) ----
const T = {
  toBuild: 150,
  litBuild: 1000,
  toTest: 1200,
  litTest: 2050,
  toDeploy: 3050,
  litDeploy: 3900,
  launch: 4150,
  loop: 6400,
};

// ---- Module state ----
let root = null;
let pipeline = null;
let token = null;
let fill = null;
let deployed = null;
let stageEls = {};
let timers = [];
let stopped = false;

function later(fn, ms) {
  const id = setTimeout(() => {
    if (!stopped) fn();
  }, ms);
  timers.push(id);
}

function snapToken(pos) {
  if (!token) return;
  token.style.transition = "none";
  token.style.left = pos;
  void token.offsetWidth; // force reflow so the next move animates
  token.style.transition = "";
}

function buildStage(cfg) {
  const stage = document.createElement("div");
  stage.className = "ci-stage";
  stage.style.left = cfg.left;

  const icon = makeSprite(cfg.icon, cfg.pal, { scale: 4, cls: "ci-icon" });
  stage.appendChild(icon);

  const node = document.createElement("div");
  node.className = "ci-node";

  const label = document.createElement("span");
  label.className = "ci-label";
  label.textContent = cfg.label;
  node.appendChild(label);

  const check = document.createElement("span");
  check.className = "ci-check";
  check.textContent = "✓";
  node.appendChild(check);

  stage.appendChild(node);

  // TEST stage gets a passing-tests readout below the node.
  if (cfg.key === "test") {
    const tests = document.createElement("div");
    tests.className = "ci-tests";
    const dots = document.createElement("div");
    dots.className = "ci-dots";
    for (let i = 0; i < 12; i++) {
      const d = document.createElement("span");
      d.className = "ci-dot";
      d.style.setProperty("--i", i);
      dots.appendChild(d);
    }
    const count = document.createElement("span");
    count.className = "ci-count";
    count.textContent = "42 passed";
    tests.appendChild(dots);
    tests.appendChild(count);
    stage.appendChild(tests);
  }

  return stage;
}

export function start(stage) {
  stopped = false;
  timers = [];
  stageEls = {};

  root = document.createElement("div");
  root.className = "ci-scene";

  const caption = document.createElement("div");
  caption.className = "anim-caption";
  caption.textContent = "// pipeline: all systems green";
  root.appendChild(caption);

  deployed = document.createElement("div");
  deployed.className = "ci-deployed";
  deployed.textContent = "DEPLOYED ✓";
  root.appendChild(deployed);

  pipeline = document.createElement("div");
  pipeline.className = "ci-pipeline stage-center";

  // Track line + the green progress fill that grows behind the packet.
  const track = document.createElement("div");
  track.className = "ci-track";
  fill = document.createElement("div");
  fill.className = "ci-fill";
  track.appendChild(fill);
  pipeline.appendChild(track);

  STAGES.forEach((cfg) => {
    const el = buildStage(cfg);
    stageEls[cfg.key] = el;
    pipeline.appendChild(el);
  });

  token = makeSprite(TOKEN, TOKEN_PAL, { scale: 6, cls: "ci-token" });
  pipeline.appendChild(token);

  root.appendChild(pipeline);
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
  pipeline = null;
  token = null;
  fill = null;
  deployed = null;
  stageEls = {};
}

function reset() {
  if (!root) return;
  Object.values(stageEls).forEach((el) => el.classList.remove("ci-on"));
  if (fill) fill.style.width = "0%";
  if (deployed) deployed.classList.remove("ci-flash");
  pipeline.querySelectorAll(".ci-rocket-wrap").forEach((n) => n.remove());
  if (token) token.classList.remove("ci-token--gone");
  snapToken("4%");
}

function loop() {
  if (stopped || !root) return;
  reset();

  later(() => token && (token.style.left = "14%"), T.toBuild);
  later(() => {
    if (stageEls.build) stageEls.build.classList.add("ci-on");
    if (fill) fill.style.width = "36%";
  }, T.litBuild);

  later(() => token && (token.style.left = "50%"), T.toTest);
  later(() => {
    if (stageEls.test) stageEls.test.classList.add("ci-on");
    if (fill) fill.style.width = "72%";
  }, T.litTest);

  later(() => token && (token.style.left = "86%"), T.toDeploy);
  later(() => {
    if (stageEls.deploy) stageEls.deploy.classList.add("ci-on");
    if (fill) fill.style.width = "100%";
  }, T.litDeploy);

  later(launch, T.launch);
  later(loop, T.loop);
}

function launch() {
  if (stopped || !root) return;
  if (token) token.classList.add("ci-token--gone");
  if (deployed) deployed.classList.add("ci-flash");

  const wrap = document.createElement("div");
  wrap.className = "ci-rocket-wrap";
  wrap.style.left = "86%";

  const rocket = document.createElement("div");
  rocket.className = "ci-rocket";

  const body = makeSprite(ROCKET, ROCKET_PAL, { scale: 4, cls: "ci-rocket-body" });
  const flame = makeSprite(FLAME, FLAME_PAL, { scale: 4, cls: "ci-flame" });
  rocket.appendChild(body);
  rocket.appendChild(flame);
  wrap.appendChild(rocket);
  pipeline.appendChild(wrap);
}
