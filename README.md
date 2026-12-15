# Lantern Alley — Spot the Sneaky Changes

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Chapo1245/best-spot-the-difference-game-20261215-0400-chapo124574/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Chapo1245/best-spot-the-difference-game-20261215-0400-chapo124574/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt across four hand-drawn scenes — a lantern-lit
night market, a robot repair bay, a coral reef and a dawn sky harbor.
Each scene hides **9 sneaky changes** in the right-hand picture: a moon
that grows a grin, a planet that loses its ring, a clam whose pearl
vanishes. 36 changes in all, and the clock shrinks every scene.

Entry for the make.fun bounty:
https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

## How to play

Serve the `game/` folder with any static server and open it in desktop
Chrome — no network, no build step, no downloads.

- **Mouse:** click a change in either picture. Found changes get a
  pink ring and a green check in both panels; a wrong click costs
  5 seconds and 50 points and breaks your streak.
- **Keyboard:** arrow keys move the gold ring, Enter guesses, Tab
  switches panels, H spends a hint, P pauses, 1–4 jump between scenes.
- **Hints:** 3 per scene; a pulsing ring circles one hidden change
  for 150 points.
- **Scoring:** 100 points per find, +25 for each streak step, plus a
  5-points-per-second time bonus and a star rating per scene.
- **Showcase links:** `?scene=2&found=3` opens a moment mid-hunt with
  the clock held still, handy for sharing a scene.

Every scene is painted procedurally on canvas from one drawing routine
per scene (`game/src/scenes.js`): the original and the sneaky copy come
from the same code, with the nine differences switched on for the copy.
Sounds are procedural WebAudio chimes; there are no image or audio files.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/`)
- `screenshots/` — four renders of the game itself, cover first
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`

Run the hand-in locally with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
