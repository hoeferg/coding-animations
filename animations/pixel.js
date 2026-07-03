// Shared pixel-art helper.
// Build a crisp, scalable SVG sprite from an ASCII grid + a color palette.
// Chars not in the palette (space, ".") are transparent.
//
//   makeSprite(rows, palette, { scale, cls })
//     rows    : array of equal-ish length strings, one char per pixel
//     palette : { char: cssColor }
//     scale   : pixels per cell (default 1; SVG stays vector-crisp when scaled)
//     cls     : extra class name(s) for the <svg>

const SVGNS = "http://www.w3.org/2000/svg";

export function makeSprite(rows, palette, opts = {}) {
  const { scale = 1, cls = "" } = opts;
  const h = rows.length;
  const w = rows.reduce((m, r) => Math.max(m, r.length), 0);

  const svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("width", w * scale);
  svg.setAttribute("height", h * scale);
  svg.classList.add("sprite");
  if (cls) cls.split(/\s+/).filter(Boolean).forEach((c) => svg.classList.add(c));

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const fill = palette[ch];
      if (!fill) continue; // transparent
      const rect = document.createElementNS(SVGNS, "rect");
      rect.setAttribute("x", x);
      rect.setAttribute("y", y);
      rect.setAttribute("width", 1);
      rect.setAttribute("height", 1);
      rect.setAttribute("fill", fill);
      svg.appendChild(rect);
    }
  }
  return svg;
}

// Small deterministic-ish PRNG-free helpers used by the animations.
export function rand(min, max) {
  return min + Math.random() * (max - min);
}
export function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}
