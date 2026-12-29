# Bonsai Chronograph

A serene 2D cartoon-style Japanese bonsai garden & rhythm-synchronization puzzle game built with HTML5 Canvas, CSS3, and modular ES6 JavaScript.

## Features

- **5 Playable Levels**:
  1. **Beginner Tutorial** — Guided relay controls and 3-sync victory goal.
  2. **Crystal Canyon** — Crystal obstacles block direct routes, requiring alternate split paths.
  3. **EMP Storm** — Timed 45s challenge with periodic EMP surges and a Hidden Resonance Path.
  4. **Ancient Knot** — Branch knot obstacles, locked Relay B, and tighter Master Beat timing.
  5. **Chrono Mastery (Final)** — Combines all mechanics, frequent EMPs, and a 12-sync finale.
- **2D Cartoon Japanese Garden**: Seasonal skies, miniature terraces, Torii gate, glowing stone lantern, drifting fireflies, and falling leaves.
- **Procedural Audio**: Web Audio API pentatonic background music, nature ambience, and tactile SFX.

## Controls

- **Mouse**: Click **Relay A** / **Relay B** (or their HUD pills) to toggle; click branches in **Prune** mode to shape the bonsai.
- **Keyboard**:
  - `1` / `A` or `←`: Select Relay A
  - `2` / `B` or `→`: Select Relay B
  - `Space` / `Enter`: Toggle selected relay (sync when the Master Beat ring turns green!)
  - `Escape`: Clear selection

## Running Locally

Serve the project over any static HTTP server:

```bash
npx serve .
# or
python -m http.server 8080
```

## GitHub Pages

This repository includes `.github/workflows/pages.yml` to automatically deploy to GitHub Pages on push to `main`.
