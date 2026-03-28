# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A browser-based Puyo Puyo puzzle game built with vanilla HTML/CSS/JavaScript (ES modules). No build tools, bundler, or dependencies required.

## Running

Open `index.html` in a browser. If ES module imports fail on `file://`, serve locally:
```
python -m http.server 8000
# or
npx serve .
```

## Architecture

**Rendering approach**: DOM-based (not Canvas). Each puyo is an absolutely-positioned `<div>` inside `#board`. Animations use CSS `@keyframes` and transitions, not JS timers. This enables hardware-accelerated glassmorphism, pop effects, and gravity animations.

**Game loop** (`js/game.js`): `requestAnimationFrame`-driven with a state machine:
```
IDLE -> SPAWN -> CONTROL -> LOCK -> RESOLVE -> (back to SPAWN or GAME_OVER)
```
During RESOLVE, the chain resolution is async — it awaits CSS animation completions via `animationend` events wrapped in Promises.

**Module dependency graph**:
```
main.js -> game.js -> board.js, piece.js, chain.js, renderer.js, input.js
                      All modules import from constants.js
```

- `constants.js` — All magic numbers (grid size, timing, scoring tables, orientations)
- `board.js` — Grid state, gravity (column-scan drop), BFS flood-fill group detection
- `piece.js` — 2-puyo piece (pivot + satellite), rotation with wall kicks, ghost projection
- `chain.js` — Chain resolution loop, classic Puyo scoring formula: `(10 * cleared) * (chain_power + color_bonus + group_bonus)`
- `renderer.js` — DOM diffing by `data-id`, particle spawning via CSS custom properties
- `input.js` — Keyboard + touch, DAS/ARR auto-repeat for held directional keys
- `game.js` — State machine, drop speed curve, async chain resolution orchestration

**Grid coordinate system**: The board is `TOTAL_ROWS` (14) x `COLS` (6). Rows 0-1 are hidden (spawn area). Display row = grid row - `HIDDEN_ROWS`. All position calculations use grid coordinates; the renderer converts to display coordinates.

**Puyo identity**: Each puyo gets a unique monotonic `id` from `board.js:getNextId()`. The renderer uses `data-id` attributes to track DOM elements across position changes, enabling CSS transition-based movement animation.
