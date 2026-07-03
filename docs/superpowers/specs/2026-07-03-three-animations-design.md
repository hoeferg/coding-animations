# Design: Three Fullscreen Animations for Coding Animations

**Date:** 2026-07-03
**Status:** Approved by Gayle (this session)
**Repo:** hoeferg/coding-animations

## Summary

Replace the placeholder buttons on the matrix-themed home screen with four
working, hand-coded animations (Bug Smash, Wake a Mole, Red Alert, Bullseye).
Each button opens a fullscreen animation view with
a Back button in the top-right corner. Animations are built entirely in
CSS/SVG/JS (no .gif files, no build step, no sound). Animated elements are
full-color **pixel-art sprites** in an old-video-game style; the background of
every animation view stays **matrix black/green** so the site feels cohesive.

## Decisions made (with Gayle)

| Decision | Choice |
|---|---|
| Implementation | Hand-built CSS/SVG/JS in-browser; no external gif files |
| Theming | Matrix black/green home AND animation backgrounds; sprites full-color |
| Art style | Pixel art, old-video-game look; chunky pixels, stepped motion |
| Button 1 label | "Bug Smash" (default chosen by Claude, not vetoed) |
| Bug numbering | Little spiders labeled #99 through #127 (29 spiders) |
| Loop behavior | Bug Smash and Wake a Mole auto-play and loop; Red Alert is click-triggered, then blinks until Back |
| Sound | None |
| Navigation | Hash router (#bug-smash etc.); Back button top-right; browser Back also works |

## Architecture

No-build static site. `index.html` gains a tiny hash-router that swaps between
two top-level views:

- **Home view** — the existing matrix screen with the three buttons.
- **Animation view** — a fullscreen container that mounts exactly one animation
  module at a time, plus a fixed Back button in the top-right corner.

Each animation is an isolated module exposing `start(container)` and `stop()`.
The router calls `start()` when its hash becomes active and `stop()` on exit, so
timers/intervals/rAF loops never leak between views.

### File layout

```
index.html              # home + animation-view container + hash router
styles.css              # shared: matrix theme, home buttons, fullscreen view, back button
animations/
  bug-smash.js          # animation 1 logic
  bug-smash.css         # animation 1 keyframes/sprites
  wake-a-mole.js
  wake-a-mole.css
  red-alert.js
  red-alert.css
```

(The current inline CSS/JS in index.html moves out to styles.css and the router
as part of this work.)

### Router behavior

- Home = no hash (or `#home`). Buttons set `location.hash` to `#bug-smash`,
  `#wake-a-mole`, `#red-alert`.
- `hashchange` handler: stop the current animation (if any), hide/show the right
  view, start the new one.
- Back button = `location.hash = ''` (returns home). Browser Back button works
  identically because navigation is hash-based.
- Direct-loading a URL with a hash (e.g. refresh on `#red-alert`) opens that
  animation immediately.

## Visual style (applies to all three)

- **Background:** matrix black (`#000`) with a subtle green scanline or grid
  overlay — same family as the home screen (`--green: #00ff41`).
- **Sprites:** full-color pixel art. Built as SVG `<rect>` grids or CSS
  box-shadow pixel matrices at small logical resolution, scaled up with
  `image-rendering: pixelated` / integer scaling so pixels stay chunky and crisp.
- **Motion:** stepped, not smooth — CSS `steps()` timing / discrete keyframes at
  an 8–12 fps feel, like NES-era animation.
- **Text in animations** (bug numbers, RED ALERT text): pixel/monospace styling
  consistent with the retro look.
- **No sound anywhere.**
- **Back button:** fixed top-right, matrix-green outline style matching the home
  buttons, label like `[ BACK ]`. Always visible above the animation.

## Animation 1 — "Bug Smash"

Button label: **Bug Smash**.

Sequence (auto-plays on open, loops forever):

1. A large cartoon pixel-art spider sits center screen.
2. A big pixel-art hammer swings down from the upper right and smashes it
   (squash frame: spider flattens, small impact stars).
3. From under the flattened spider, a swarm of **29 little spiders** scurries
   out in all directions toward the screen edges.
4. Each little spider carries a tiny label: **#99, #100, … #127** (one number
   each, all 29 used).
5. Brief pause, then the loop resets.

The joke: you fix one bug and 29 more crawl out.

## Animation 2 — "Wake a Mole"

Button label: **Wake a Mole** (intentional Playwright/whack-a-mole pun).

Sequence (auto-plays on open, loops forever):

1. A row/grid of pixel-art dirt holes (3–5 holes).
2. Moles pop up from random holes on a timer.
3. A pixel-art hammer repeatedly swings at moles and **always misses** — the
   mole ducks back down just in time, or the hammer thuds into the dirt beside
   the hole (small dust puff).
4. The hammer never connects; the misses are the gag. Loops indefinitely.

## Animation 4 — "Bullseye" (added after initial approval)

Button label: **Bullseye** (default; the banner text is "FAILED TASK IS A SUCCESS").

Sequence (auto-plays on open, loops forever):

1. A pixel-art dart is thrown toward a dartboard on the left/center of the view.
2. The dart **misses** that first board entirely, flying past it.
3. The camera (stage) **pans to follow the dart** rightward; a second dartboard
   scrolls into view.
4. The dart curves/lands into the **bullseye** of the second board (thunk +
   impact frame).
5. A banner drops in reading **"FAILED TASK IS A SUCCESS"**.
6. Brief hold, then the loop resets.

The joke: you missed the target you aimed at but hit a better one — a failed
task turns out to be a success.

## Animation 3 — "Red Alert"

Button label: **Red Alert**.

Sequence (click-triggered):

1. The fullscreen view opens showing a single large pixel-art button
   (e.g. a big red "DO NOT PRESS" style button) on the matrix background.
2. When the user clicks it, the alert starts: the screen blinks red
   (alternating red flash frames over the matrix-black base) with large flashing
   pixel text **"RED ALERT — WEBSITE DOWN"**, plus a spinning pixel beacon.
3. The blinking continues until the user hits Back (top-right). No auto-stop.

Accessibility note: the blink rate stays at or below ~3 flashes/second to avoid
photosensitivity-trigger territory.

## Error handling

Minimal by nature (no network, no input beyond clicks):

- Router treats an unknown hash as home.
- `stop()` for every animation clears all of its intervals/timeouts/rAF handles;
  the router always calls `stop()` before `start()`ing another view, so leaked
  timers can't stack across navigations.

## Testing / verification

- Manual verification via headed Playwright MCP browser over
  `python -m http.server` (per CLAUDE.md — `file://` is blocked, headless is not
  allowed):
  - Home shows three correctly-labeled buttons.
  - Each button opens its fullscreen view; Back (and browser Back) returns home.
  - Bug Smash: hammer smash occurs, 29 numbered spiders (#99–#127) disperse, loops.
  - Wake a Mole: moles pop, hammer swings and never connects, loops.
  - Red Alert: button shows first; clicking starts the blink + text; Back stops it.
  - Bullseye: dart misses first board, camera follows to second board, bullseye hit, "FAILED TASK IS A SUCCESS" banner, loops.
  - Navigating rapidly between animations doesn't stack animations or leak timers.
- No automated test suite exists in this repo; none is being added for this work.

## Out of scope

- Sound (explicitly none).
- Real .gif export of the animations.
- Mobile-specific layouts beyond the existing responsive flex behavior.
- Additional animations beyond these three.

## Delivery

Work happens on the `feat/animations` topical branch and lands via a PR into
`main` for Gayle's review (per this session's agreement; the git-guard hook has
been scoped to cardnerds so normal git works in this repo). CLAUDE.md's
now-stale "git-guard blocks push to main" wording gets corrected in this same
branch.
