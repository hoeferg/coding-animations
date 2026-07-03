// Red Alert — a big, tempting "DO NOT PRESS" button. When pressed, the screen
// slams into alert mode: it blinks red, hazard stripes crawl top and bottom, twin
// warning beacons spin and pulse, sweeping light beams rake the room, a giant
// glitchy "500" looms, and a fake stack trace spews into a live console.
// Click-triggered; runs until the user hits Back. No sound.
//
// Accessibility: every flash/blink cycle is 0.5s (2 flashes/sec) or slower, well
// under the 3 flashes/sec photosensitive-safety ceiling. Motion (spin, shake,
// scroll, barber-pole stripes) is continuous — not luminance flashing.

import { makeSprite } from "./pixel.js";

const BEACON_PAL = { r: "#ff2b2b", R: "#ff7b7b", G: "#5a5a5a", g: "#3a3a3a", w: "#ffe3e3" };
const BEACON = [
  "...rrr...",
  "..rRwRr..",
  ".rRwwwRr.",
  "rRRwwwRRr",
  "rRRRRRRRr",
  "GGGGGGGGG",
  "gGGGGGGGg",
  "ggGGGGGgg",
];

// Fake stack-trace / status lines that stream into the console during the alert.
const LOG_LINES = [
  "GET /  ->  500 Internal Server Error",
  "  at Server.handleRequest (core.js:1337)",
  "  at Object.render (matrix.js:42)",
  "PANIC: reactor core breach in module <auth>",
  "kernel: CPU#3 stuck for 22s  [soft lockup]",
  "ECONNREFUSED 127.0.0.1:5432  (db unreachable)",
  "WARN  retry 4/4 failed -- giving up",
  "FATAL  unhandled rejection: TheWebsiteIsGone",
  "  at friday.deploy (yolo.js:1:0)",
  "heap out of memory  (4096MB / 4096MB)",
  "segfault at 0xDEADBEEF ip 00007f3c re 06",
  "trace: coffee.exe has stopped responding",
  "cache: 0 hits / 9,001 misses",
  "loadbalancer: 0/12 healthy upstreams",
  "TLS handshake aborted by peer",
  "  at Array.map (<anonymous>)",
  "disk: /var full -- 0 bytes free",
  "watchdog: last heartbeat 47s ago",
  "rollback FAILED -- previous build also on fire",
  "NullPointerException: the void stares back",
];

let root = null;
let timers = [];
let intervals = [];
let stopped = false;
let errorCount = 0;
let logIndex = 0;

function later(fn, ms) {
  const id = setTimeout(() => {
    if (!stopped) fn();
  }, ms);
  timers.push(id);
  return id;
}

function every(fn, ms) {
  const id = setInterval(() => {
    if (!stopped) fn();
  }, ms);
  intervals.push(id);
  return id;
}

export function start(stage) {
  stopped = false;
  timers = [];
  intervals = [];
  errorCount = 0;
  logIndex = 0;

  root = document.createElement("div");
  root.className = "red-scene";

  const caption = document.createElement("div");
  caption.className = "anim-caption";
  caption.textContent = "// status: 200 OK — all systems nominal";
  root.appendChild(caption);

  // Armed state: the tempting button under a hazard-striped bezel.
  const armed = document.createElement("div");
  armed.className = "red-armed";

  const bezel = document.createElement("div");
  bezel.className = "red-bezel";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "red-button";
  btn.innerHTML = "<span>DO&nbsp;NOT</span><span>PRESS</span>";
  bezel.appendChild(btn);

  const warnLabel = document.createElement("p");
  warnLabel.className = "red-armed-label";
  warnLabel.textContent = "// definitely do not deploy on friday";

  armed.appendChild(bezel);
  armed.appendChild(warnLabel);
  root.appendChild(armed);

  btn.addEventListener("click", trigger);

  stage.appendChild(root);
}

function trigger() {
  if (!root || stopped) return;
  if (root.classList.contains("alert")) return; // already blown

  // Tear down the armed UI.
  const armed = root.querySelector(".red-armed");
  if (armed) armed.remove();

  const caption = root.querySelector(".anim-caption");
  if (caption) caption.textContent = "// status: 500 — everything is on fire";

  root.classList.add("alert");

  // Hazard stripes crawl across the top and bottom edges.
  for (const edge of ["top", "bottom"]) {
    const hz = document.createElement("div");
    hz.className = "red-hazard red-hazard-" + edge;
    root.appendChild(hz);
  }

  // Two counter-rotating sweeping light beams.
  const beamA = document.createElement("div");
  beamA.className = "red-beam red-beam-a";
  const beamB = document.createElement("div");
  beamB.className = "red-beam red-beam-b";
  root.appendChild(beamA);
  root.appendChild(beamB);

  // Central alert panel.
  const panel = document.createElement("div");
  panel.className = "red-panel";

  const beaconRow = document.createElement("div");
  beaconRow.className = "red-beacon-row";
  const beaconL = makeSprite(BEACON, BEACON_PAL, { scale: 8, cls: "red-beacon" });
  const beaconR = makeSprite(BEACON, BEACON_PAL, { scale: 8, cls: "red-beacon" });
  beaconRow.appendChild(beaconL);

  const title = document.createElement("div");
  title.className = "red-title";
  title.textContent = "RED ALERT";
  beaconRow.appendChild(title);
  beaconRow.appendChild(beaconR);

  // Giant glitchy "500" behind/under the title.
  const glitch = document.createElement("div");
  glitch.className = "red-500";
  glitch.dataset.text = "500";
  glitch.textContent = "500";

  const sub = document.createElement("div");
  sub.className = "red-sub";
  sub.textContent = "WEBSITE DOWN";

  const readout = document.createElement("div");
  readout.className = "red-readout";
  readout.textContent = "ERRORS: 0";

  panel.appendChild(glitch);
  panel.appendChild(beaconRow);
  panel.appendChild(sub);
  panel.appendChild(readout);
  root.appendChild(panel);

  // Live scrolling console of fake stack-trace lines.
  const console = document.createElement("div");
  console.className = "red-console";
  root.appendChild(console);

  // Stream log lines + tick the error counter on one shared interval.
  // 220ms cadence = smooth scroll of text (motion, not a full-screen flash).
  every(() => {
    const line = document.createElement("div");
    line.className = "red-log-line";
    line.textContent = LOG_LINES[logIndex % LOG_LINES.length];
    logIndex++;
    console.appendChild(line);
    // Keep the DOM bounded — drop old lines as new ones arrive.
    while (console.childElementCount > 14) {
      console.removeChild(console.firstElementChild);
    }

    errorCount += 1 + Math.floor(Math.random() * 7);
    readout.textContent = "ERRORS: " + errorCount.toLocaleString();
  }, 220);
}

export function stop() {
  stopped = true;
  timers.forEach(clearTimeout);
  intervals.forEach(clearInterval);
  timers = [];
  intervals = [];
  if (root) {
    root.remove();
    root = null;
  }
}
