// Infinite Loop — the `while (true) {}` joke: something that never finishes.
// A full-color pixel-art hamster sprints on a spinning wheel while a segmented
// loading bar + percentage climb toward 99%, then snap back to 0% and start
// over — forever. Glowing `while (true) {` / `}` code text frames the scene,
// and a little comet spinner ticks beside the readout. Auto-loops (that's the gag).

import { makeSprite } from "./pixel.js";

// ---------- Wheel (generated ring: rim + spokes + hub + one red bolt) ----------
const WHEEL_PAL = {
  M: "#a9d2f0", // rim light
  m: "#5c82ac", // rim dark (shaded side)
  S: "#84add6", // spokes
  h: "#f0b83a", // hub
  H: "#ffe89a", // hub highlight
  k: "#ff5b5b", // bolt — an asymmetric marker so the spin is obvious
};

function wheelRows(size) {
  const c = (size - 1) / 2;
  const R = c;
  const rimInner = R - 2.4;
  const rows = [];
  for (let y = 0; y < size; y++) {
    let row = "";
    for (let x = 0; x < size; x++) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      let ch = ".";
      if (r <= R + 0.5 && r >= rimInner) {
        // rim band, shaded toward the lower-right for a little depth
        ch = dx - dy > R * 0.5 ? "m" : "M";
        // one bolt fixed near the top of the sprite — orbits as the wheel spins
        if (dy < 0 && Math.abs(dx) <= 1.2) ch = "k";
      } else if (r < rimInner) {
        if (r < 2.0) {
          ch = dx + dy < 0 ? "H" : "h"; // hub with a highlight corner
        } else if (Math.abs(dx) < 0.9 || Math.abs(dy) < 0.9) {
          ch = "S"; // 4 spokes (a plus)
        }
      }
      row += ch;
    }
    rows.push(row);
  }
  return rows;
}

// ---------- Hamster (two run-cycle frames; only the feet row differs) ----------
const HAM_PAL = {
  O: "#c9772f", // dark fur / outline
  o: "#ef9d4e", // orange body
  y: "#f7c485", // light tan
  b: "#fff2db", // cream belly
  e: "#1c0f07", // eye
  n: "#ff8fa6", // nose (pink)
  c: "#ffc9a0", // cheek highlight
  f: "#e07a34", // feet
};
const HAM_A = [
  "...OOOOOO....",
  ".OOoooooooOO.",
  "OooooooooyyoO",
  "OoooybbbbyyeO",
  "Ooybbbbbbbycn",
  "Ooybbbbbbbbyn",
  "OoooybbbbyyoO",
  ".OoooooooooO.",
  "..f.f...f.f..",
  ".............",
];
const HAM_B = [
  "...OOOOOO....",
  ".OOoooooooOO.",
  "OooooooooyyoO",
  "OoooybbbbyyeO",
  "Ooybbbbbbbycn",
  "Ooybbbbbbbbyn",
  "OoooybbbbyyoO",
  ".OoooooooooO.",
  "...f.f.f.f...",
  ".............",
];

// ---------- Spinner (comet ring: 8 dots, bright -> dim; rotates to sweep) ------
const SPIN_PAL = {
  1: "#c8ffd4",
  2: "#7dffa0",
  3: "#3bff6e",
  4: "#00e64a",
  5: "#00b23a",
  6: "#00812a",
  7: "#045a1e",
  8: "#033b14",
};

function spinnerRows(size) {
  const c = (size - 1) / 2;
  const R = c - 1.5;
  const grid = Array.from({ length: size }, () => Array(size).fill("."));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const cx = Math.round(c + Math.cos(a) * R);
    const cy = Math.round(c + Math.sin(a) * R);
    const ch = String(i + 1);
    for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const nx = cx + ox;
      const ny = cy + oy;
      if (nx >= 0 && nx < size && ny >= 0 && ny < size) grid[ny][nx] = ch;
    }
  }
  return grid.map((r) => r.join(""));
}

// ---------- Module state ----------
let root = null;
let caption = null;
let pctEl = null;
let barFill = null;
let pct = 0;
let stopped = false;
let timers = new Set();

// Self-cleaning timer helper: completed timers drop out of the set on their own,
// so it never grows unbounded; stop() clears whatever is still pending.
function later(fn, ms) {
  const id = setTimeout(() => {
    timers.delete(id);
    if (!stopped) fn();
  }, ms);
  timers.add(id);
  return id;
}

export function start(stage) {
  stopped = false;
  timers = new Set();
  pct = 0;

  root = document.createElement("div");
  root.className = "loop-scene";

  caption = document.createElement("div");
  caption.className = "anim-caption loop-caption";
  root.appendChild(caption);

  // Glowing code frame — top line.
  const codeTop = document.createElement("div");
  codeTop.className = "loop-code loop-code-top";
  codeTop.textContent = "while (true) {";
  root.appendChild(codeTop);

  // The spinning wheel + running hamster.
  const rig = document.createElement("div");
  rig.className = "loop-rig";

  const wheel = makeSprite(wheelRows(21), WHEEL_PAL, {
    scale: 12,
    cls: "loop-wheel",
  });
  rig.appendChild(wheel);

  const ham = document.createElement("div");
  ham.className = "loop-ham";
  ham.appendChild(makeSprite(HAM_A, HAM_PAL, { scale: 9, cls: "loop-ham-a" }));
  ham.appendChild(makeSprite(HAM_B, HAM_PAL, { scale: 9, cls: "loop-ham-b" }));
  rig.appendChild(ham);

  root.appendChild(rig);

  // Meter row: comet spinner + segmented bar + percentage readout.
  const meter = document.createElement("div");
  meter.className = "loop-meter";

  const spinner = makeSprite(spinnerRows(12), SPIN_PAL, {
    scale: 5,
    cls: "loop-spinner",
  });
  meter.appendChild(spinner);

  const bar = document.createElement("div");
  bar.className = "loop-bar";
  barFill = document.createElement("div");
  barFill.className = "loop-bar-fill";
  bar.appendChild(barFill);
  meter.appendChild(bar);

  pctEl = document.createElement("div");
  pctEl.className = "loop-pct";
  meter.appendChild(pctEl);

  root.appendChild(meter);

  // Glowing code frame — closing brace.
  const codeBot = document.createElement("div");
  codeBot.className = "loop-code loop-code-bot";
  codeBot.textContent = "}";
  root.appendChild(codeBot);

  stage.appendChild(root);

  render(0);
  later(tick, 400);
}

export function stop() {
  stopped = true;
  timers.forEach(clearTimeout);
  timers.clear();
  if (root) {
    root.remove();
    root = null;
  }
  caption = null;
  pctEl = null;
  barFill = null;
}

// Paint the current percentage into the bar, the readout, and the caption.
function render(p) {
  if (pctEl) pctEl.textContent = p + "%";
  if (barFill) barFill.style.width = p + "%";
  if (caption) caption.textContent = "// loading... " + p + "%";
  if (root) root.classList.toggle("loop-warn", p >= 90);
}

// The endless climb: 0 -> 99, an agonizing hold at 99, snap back to 0, repeat.
function tick() {
  if (stopped || !root) return;

  if (pct >= 99) {
    render(99);
    // so close... hold, then reset and start the whole thing over.
    later(() => {
      if (stopped) return;
      pct = 0;
      render(0);
      later(tick, 260);
    }, 820);
    return;
  }

  pct += 1;
  render(pct);
  later(tick, 55);
}
