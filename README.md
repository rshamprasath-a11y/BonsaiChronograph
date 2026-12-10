# G1428: Bonsai Chronograph

A single-screen 2D HTML5 Canvas strategy-rhythm game built with plain HTML, CSS, and JavaScript—no external assets or libraries required.

## Live Demo
[Play the game](https://rshamprasath-a11y.github.io/BonsaiChronograph/)

## How to Run

Open [`index.html`](./index.html) directly in any modern web browser (Chrome, Edge, Firefox, Safari).

## Objective

Guide the brass clockwork automaton across miniature bonsai terraces and activate every **staggered relay switch** in time with the **Master Beat** before the chronograph mainspring unwinds or stability collapses. Complete each stage to unlock the next level in the 10-level archive.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| **Move between terraces** | `W` `A` `S` `D` or `Arrow Keys` | Click any reachable terrace (automatically routes around knots) |
| **Activate / Strike Relay** | `Space` or `Enter` | Click the terrace you are standing on, or click the center **STRIKE** lens |
| **Instant Restart** | `R` | Click **↻ Restart** in the top bar |
| **Level Selection Menu** | `L` | Click **☰ Levels** in the top bar or modal screens |
| **Briefing / Pause** | `?` or `Esc` | Click **?** in the top bar |
| **Mute / Unmute Audio** | `M` | Click **🔊 / 🔇** in the top bar |

## Timing & Staggered Relays

The Master Chronograph ticks in a repeating **4-beat measure (`1 · 2 · 3 · 4`)**, shown on the bottom Beat Rail (twin markers converging on the center **STRIKE** lens) and as a shrinking beat ring around your current terrace.

Each relay switch is tuned to specific beats in the 4-beat measure:
- **ANY (Green · `1·2·3·4`)**: Can be activated on any master beat.
- **ODD (Amber · `1 · 3`)**: Can only be activated on Beats **1** and **3**.
- **EVEN (Teal · `2 · 4`)**: Can only be activated on Beats **2** and **4**.

Striking within the timing window on the matching phase awards **PERFECT** or **GOOD** resonance. Striking off-beat or on the wrong phase costs **1 Stability**.

## Level Progression (10 Levels)

Level 1 begins unlocked; completing each level unlocks the next (progress and best scores are saved locally in your browser). Before every level begins, a briefing card presents the **level name**, **objective**, **difficulty**, and **hazard specs**.

| # | Level Name | Difficulty | Relays | Strikes/Node | Tempo / Window | Hazards |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Morning Sap Calibration | Tutorial | 4 | 1 | 74 BPM / ±200ms | None (teaches controls & phases) |
| 2 | Sunlit Boughs | Novice | 5 | 1 | 78 BPM / ±185ms | Twin-bough parity routing |
| 3 | Gnarled Detour | Apprentice | 5 | 1 | 82 BPM / ±175ms | 2 Branch-Knot Obstacles |
| 4 | Briar Lattice | Apprentice+ | 6 | 1 | 85 BPM / ±168ms | 3 Branch-Knot Obstacles |
| 5 | First Static Surge | Adept | 5 | 2 | 84 BPM / ±165ms | EMP every 6 beats (locks last switch 3b) |
| 6 | Tempest Over the Canopy | Tactician | 5 | 2 | 86 BPM / ±160ms | EMP every 5b (4b lock) + 3 Branch-Knots |
| 7 | Copper Meridian | Artisan | 6 | 2 | 90 BPM / ±150ms | EMP every 5b (4b lock) + 3 Branch-Knots |
| 8 | Escapement Labyrinth | Veteran | 7 | 2 | 94 BPM / ±142ms | EMP every 4b (3b lock) + 4 Branch-Knots |
| 9 | Ironwood Crucible | Master | 7 | 2 | 98 BPM / ±132ms | EMP every 4b (4b lock) + 4 Knots · 3 Stability |
| 10 | Grand Chronograph Crown | Grandmaster | 8 | 2 | 102 BPM / ±124ms | EMP every 4b (4b lock) + 5 Knots · 3 Stability |

## Files

- `index.html` — Single-screen layout, HUD, level selection menu, briefing/result modals, and canvas host
- `style.css` — Horological-zen brass & dark moss styling
- `game.js` — 10-level data, unlock persistence, pathfinding, rhythm timing engine, Web Audio synth, and Canvas 2D renderer
- `README.md` — Controls, mechanics, and 10-level progression guide

## Built With
- HTML5 Canvas
- CSS
- JavaScript

## Author
[rshamprasath-a11y](https://github.com/rshamprasath-a11y)

## Tips
- Watch the Master Beat before activating a switch.
- Complete a level to unlock the next one.