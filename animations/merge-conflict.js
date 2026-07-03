// Merge Conflict — two versions of a function slide in from left & right, collide
// into a classic git conflict (<<<<<<< HEAD / ======= / >>>>>>> feature-branch)
// that shakes and clashes red-vs-blue, then RESOLVES into one clean unified green
// block with a "✓ MERGED" stamp. Auto-loops forever.
//
// Pure timed class-toggling over freshly-built DOM (same pattern as bug-smash):
// every deferred call goes through later() and is cleared in stop().

// ---- Content ----
const HEAD_LINES = [
  "function greet(user) {",
  "  return `Hi ${user}`;",
  "}",
];
const INCOMING_LINES = [
  "function greet(user) {",
  "  return `Hello, ${user}!`;",
  "}",
];
const MERGED_LINES = [
  "function greet(user) {",
  "  return `Hello, ${user}!`;",
  "}",
];

const MARK_HEAD = "<<<<<<< HEAD";
const MARK_MID = "=======";
const MARK_TAIL = ">>>>>>> feature-branch";

// ---- Timing (ms) ----
const T_MARKERS = 1050; // slide finishes; markers appear + clash begins
const T_RESOLVE = 2750; // conflict collapses; unified block + stamp
const T_LOOP = 4900; // full cycle length before restart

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
  root.className = "mc-scene";

  caption = document.createElement("div");
  caption.className = "anim-caption mc-caption";
  caption.textContent = "// resolving merge conflict...";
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

function addLines(parent, lines, cls) {
  lines.forEach((txt) => {
    const line = document.createElement("div");
    line.className = "mc-line " + cls;
    line.textContent = txt;
    parent.appendChild(line);
  });
}

function marker(text, cls) {
  const m = document.createElement("div");
  m.className = "mc-marker " + cls;
  m.textContent = text;
  return m;
}

function loop() {
  if (stopped || !root) return;

  // Reset: drop last cycle's box and any caption state.
  root.querySelectorAll(".mc-box").forEach((n) => n.remove());
  if (caption) caption.classList.remove("mc-caption-merged");

  const box = document.createElement("div");
  box.className = "mc-box";

  // --- Conflict view: HEAD side, divider, incoming side, wrapped by markers ---
  const conflict = document.createElement("div");
  conflict.className = "mc-conflict";

  conflict.appendChild(marker(MARK_HEAD, "mc-marker-head"));

  const headSide = document.createElement("div");
  headSide.className = "mc-side mc-side-head";
  addLines(headSide, HEAD_LINES, "mc-line-head");
  conflict.appendChild(headSide);

  conflict.appendChild(marker(MARK_MID, "mc-marker-mid"));

  const incomingSide = document.createElement("div");
  incomingSide.className = "mc-side mc-side-incoming";
  addLines(incomingSide, INCOMING_LINES, "mc-line-incoming");
  conflict.appendChild(incomingSide);

  conflict.appendChild(marker(MARK_TAIL, "mc-marker-tail"));

  box.appendChild(conflict);

  // --- Resolved view (hidden until the resolve beat) ---
  const resolved = document.createElement("div");
  resolved.className = "mc-resolved";
  const resolvedCode = document.createElement("div");
  resolvedCode.className = "mc-side mc-side-merged";
  addLines(resolvedCode, MERGED_LINES, "mc-line-merged");
  resolved.appendChild(resolvedCode);
  box.appendChild(resolved);

  // --- "✓ MERGED" stamp (hidden until resolve) ---
  const stamp = document.createElement("div");
  stamp.className = "mc-stamp";
  stamp.textContent = "✓ MERGED";
  box.appendChild(stamp);

  root.appendChild(box);

  // Beat 2: markers snap in, sides clash (shake + red/blue pulse).
  later(() => {
    if (stopped) return;
    conflict.classList.add("mc-show-markers", "mc-clash");
  }, T_MARKERS);

  // Beat 3: conflict collapses, unified green block + stamp resolve it.
  later(() => {
    if (stopped) return;
    conflict.classList.remove("mc-clash");
    conflict.classList.add("mc-out");
    resolved.classList.add("mc-resolved-on");
    stamp.classList.add("mc-stamp-on");
    if (caption) caption.classList.add("mc-caption-merged");
  }, T_RESOLVE);

  // Beat 4: hold, then loop.
  later(loop, T_LOOP);
}
