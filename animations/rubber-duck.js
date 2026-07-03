// Rubber Duck Debug — the rubber-duck-debugging trope. A cute full-color pixel
// duck sits on the right. Fake code scrolls in on the left with one red buggy
// line. The duck "listens" (a "?" thought bubble pops), then a lightbulb flashes
// "AHA!", the buggy red line flips to green, and a "✓ FIXED" badge pops.
// Auto-loops. No sound.

import { makeSprite } from "./pixel.js";

// ---- Duck sprite (full color, facing left toward the code) ----
const DUCK_PAL = {
  Y: "#ffd21c", // body yellow
  y: "#e0a815", // body shadow
  H: "#fff29a", // body highlight
  O: "#ff7a1a", // beak orange
  o: "#d55c0e", // beak shadow
  e: "#241c14", // eye
  w: "#ffffff", // eye glint / shine
};
const DUCK = [
  "........HYYy......",
  ".......HYYYYy.....",
  "......HYYYYYYy....",
  "......YYYeeYYy....",
  "OOO..YYYewYYYy....",
  "OOOOOoYYYYYYYy....",
  "OOO..yYYYYYYYy..y.",
  ".....yYYYYYYYyyYy.",
  ".....HYYYYYYYYYYy.",
  "...yyYYYHwYYYYYyy.",
  "..yYYYYYHwYYYYYYy.",
  ".yYYYYYYYYYYYYYYYy",
  ".yYYYYYYYYYYYYYYYy",
  "..yyYYYYYYYYYYyy..",
  "....yyyyyyyyyy....",
];

// ---- Fake code: one line is buggy (off-by-one), and its fixed form ----
const CODE = [
  { t: "function sum(list) {" },
  { t: "  let total = 0;" },
  {
    t: "  for (i=0; i <= list.length; i++)",
    bug: true,
    fix: "  for (i=0; i < list.length; i++)",
  },
  { t: "    total += list[i];" },
  { t: "  return total;" },
  { t: "}" },
];

// ---- Timing (ms) ----
const T_BUBBLE = 1700; // duck "listens" — "?" thought bubble pops
const T_AHA = 2650; // lightbulb + "AHA!" above the duck
const T_FIX = 2950; // buggy red line flips to green + "✓ FIXED"
const T_LOOP = 5400; // full cycle before restart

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
  root.className = "rd-scene";

  caption = document.createElement("div");
  caption.className = "anim-caption rd-caption";
  caption.textContent = "// explaining the bug to the duck...";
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

  // Wipe everything except the caption, and reset caption state.
  root.querySelectorAll(".rd-actor").forEach((n) => n.remove());
  if (caption) {
    caption.classList.remove("rd-caption-solved");
    caption.textContent = "// explaining the bug to the duck...";
  }

  // ---- Code panel (left) ----
  const panel = document.createElement("div");
  panel.className = "rd-actor rd-code";
  let bugLine = null;
  let bugData = null;
  CODE.forEach((c, i) => {
    const line = document.createElement("div");
    line.className = "rd-line";
    line.style.animationDelay = `${i * 95}ms`;

    const gutter = document.createElement("span");
    gutter.className = "rd-gutter";
    gutter.textContent = String(i + 1).padStart(2, "0");

    const text = document.createElement("span");
    text.className = "rd-text";
    text.textContent = c.t;

    line.appendChild(gutter);
    line.appendChild(text);
    if (c.bug) {
      line.classList.add("rd-bug");
      bugLine = line;
      bugData = c;
    }
    panel.appendChild(line);
  });
  root.appendChild(panel);

  // ---- Duck (right) ----
  const duckWrap = document.createElement("div");
  duckWrap.className = "rd-actor rd-duck";

  const sprite = makeSprite(DUCK, DUCK_PAL, { scale: 9, cls: "rd-duck-sprite" });
  duckWrap.appendChild(sprite);

  // Thought bubble ("?") — hidden until the duck "listens".
  const bubble = document.createElement("div");
  bubble.className = "rd-bubble";
  bubble.innerHTML =
    '<span class="rd-bubble-q">?</span>' +
    '<span class="rd-bubble-tail"></span>';
  duckWrap.appendChild(bubble);

  // Lightbulb ("AHA!") — hidden until the aha moment.
  const bulb = document.createElement("div");
  bulb.className = "rd-bulb";
  bulb.innerHTML =
    '<span class="rd-bulb-glow"></span>' +
    '<span class="rd-bulb-icon">💡</span>' +
    '<span class="rd-bulb-aha">AHA!</span>';
  duckWrap.appendChild(bulb);

  root.appendChild(duckWrap);

  // ---- Beats ----
  later(() => {
    if (!root) return;
    duckWrap.classList.add("rd-listening");
    bubble.classList.add("rd-show");
  }, T_BUBBLE);

  later(() => {
    if (!root) return;
    bubble.classList.remove("rd-show");
    duckWrap.classList.remove("rd-listening");
    duckWrap.classList.add("rd-aha");
    bulb.classList.add("rd-show");
  }, T_AHA);

  later(() => {
    if (!root || !bugLine) return;
    // Flip the buggy red line to a fixed green line + "✓ FIXED" badge.
    const text = bugLine.querySelector(".rd-text");
    if (text && bugData) text.textContent = bugData.fix;
    bugLine.classList.remove("rd-bug");
    bugLine.classList.add("rd-fixed");

    const badge = document.createElement("span");
    badge.className = "rd-badge";
    badge.textContent = "✓ FIXED";
    bugLine.appendChild(badge);

    if (caption) {
      caption.textContent = "// the duck was right all along";
      caption.classList.add("rd-caption-solved");
    }
  }, T_FIX);

  later(loop, T_LOOP);
}
