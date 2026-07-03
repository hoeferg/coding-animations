// Red Alert — a big "DO NOT PRESS" button. When pressed, the screen blinks red
// with flashing "RED ALERT — WEBSITE DOWN" text and a spinning beacon.
// Click-triggered; blinks until the user hits Back. No sound.

import { makeSprite } from "./pixel.js";

const BEACON_PAL = { r: "#ff2b2b", R: "#ff7b7b", G: "#5a5a5a", g: "#3a3a3a" };
const BEACON = [
  "...rrr...",
  "..rRRRr..",
  ".rRRRRRr.",
  "rRRRRRRRr",
  "rRRRRRRRr",
  "GGGGGGGGG",
  "gGGGGGGGg",
  "ggGGGGGgg",
];

let root = null;

export function start(stage) {
  root = document.createElement("div");
  root.className = "red-scene";

  const caption = document.createElement("div");
  caption.className = "anim-caption";
  caption.textContent = "// status: 200 OK";
  root.appendChild(caption);

  // Armed state: the tempting button.
  const armed = document.createElement("div");
  armed.className = "red-armed";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "red-button";
  btn.innerHTML = "<span>DO&nbsp;NOT</span><span>PRESS</span>";
  const warnLabel = document.createElement("p");
  warnLabel.className = "red-armed-label";
  warnLabel.textContent = "// definitely do not deploy on friday";
  armed.appendChild(btn);
  armed.appendChild(warnLabel);
  root.appendChild(armed);

  btn.addEventListener("click", trigger);

  stage.appendChild(root);
}

function trigger() {
  if (!root) return;

  // Remove the armed UI.
  const armed = root.querySelector(".red-armed");
  if (armed) armed.remove();
  const caption = root.querySelector(".anim-caption");
  if (caption) caption.textContent = "// status: 500 — everything is on fire";

  root.classList.add("alert");

  const beam = document.createElement("div");
  beam.className = "red-beam";
  root.appendChild(beam);

  const panel = document.createElement("div");
  panel.className = "red-panel";

  const beacon = makeSprite(BEACON, BEACON_PAL, { scale: 9, cls: "red-beacon" });

  const title = document.createElement("div");
  title.className = "red-title";
  title.textContent = "RED ALERT";

  const sub = document.createElement("div");
  sub.className = "red-sub";
  sub.textContent = "WEBSITE DOWN";

  panel.appendChild(beacon);
  panel.appendChild(title);
  panel.appendChild(sub);
  root.appendChild(panel);
}

export function stop() {
  if (root) {
    root.remove();
    root = null;
  }
}
