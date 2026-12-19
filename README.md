# Sky Flick — 60-Second Booth Aim Challenge

A one-minute aim-and-reaction mini-game built for esports event booths
(Cloud9 x JetBrains: Sky's The Limit Hackathon 2026, **Category 3: Event Mini Game**).

**One minute. Every flick counts.** Targets appear across a sky arena. Click or tap
them before they expire: faster hits earn more, streaks build a combo bonus, and every
run ends with a grade, reaction stats, and a shot at the daily leaderboard.

All names, artwork, and sounds are original. No Riot Games content, logos, or assets
are used. No network, account, or download is required to play.

## Play it

Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Second-screen leaderboard for a booth monitor (auto-refreshes, works offline):

```
index.html?leaderboard=1
```

## How to play

- Press **START** (or `Space`). After a 3-2-1 countdown you have **60 seconds**.
- **Red circle = 10 pts**, **purple diamond = 25 pts**, **gold star = 50 pts**.
  Shapes differ as well as colors, and each target shows a shrinking lifetime ring.
- **Reaction bonus:** hits under 300 ms earn +10, fading to 0 at 900 ms.
- **Combo bonus:** from your 5th consecutive hit, streaks add up to +15 per hit.
  A miss click or an expired target resets the combo.
- Difficulty ramps every 15 seconds: faster spawns, smaller targets, more at once.
- At time-up you get a grade (S/A/B/C/D), accuracy, average and fastest reaction
  times, best combo, and — if you qualify — a place on the local top-10 board.

## Booth-ready design

- **Under 3 minutes per player:** 60-second rounds keep the line moving.
- **Zero tutorial:** one button, point-and-click / touch only.
- **Clean reset:** attract screen → countdown → play → score screen → auto-return
  to attract after 30 s idle; operator Pause / Reset / Fullscreen controls.
- **Offline leaderboard:** top-10 scores persist in `localStorage` on the booth
  device, plus a dedicated second-screen view (`?leaderboard=1`) that updates live.
- **Accessibility:** shape + ring cues (not color alone), sound on/off, reduced-motion
  toggle, large touch targets, keyboard start/pause.
- **Real gamer skill:** flick accuracy + reaction time, the same fundamentals
  FPS players train — measured and reported after every run.

## Tech

| File | Role |
| --- | --- |
| `index.html` | Page structure: HUD, attract / pause / score screens |
| `styles.css` | Booth UI styling (large type, high contrast) |
| `game-logic.js` | Pure, DOM-free rules: spawning, scoring, combo, grades, leaderboard. Runs identically in browser and Node |
| `app.js` | Canvas rendering, input, WebAudio blips (no audio files), booth controls |
| `tests/game-logic.test.js` | 11 automated tests (`node --test`), incl. a simulated full 60 s session |

Design notes:

- **Deterministic core:** a seeded RNG (mulberry32) makes sessions reproducible in
  tests and replays; rendering never mutates scoring rules.
- **No dependencies, no build step:** vanilla HTML/CSS/JS + Canvas 2D. The whole
  game is a few small text files and runs from a USB stick if needed.
- **JetBrains workflow:** the project is structured for JetBrains WebStorm
  (see `JETBRAINS_SETUP.md`): run configurations for the test suite and a static
  server, inspections, and the built-in debugger. Evidence (`.idea/`) is committed
  after the WebStorm session — see `AI_SHOWCASE.md`.

## Tests

```bash
node --test tests/game-logic.test.js
# 11 tests: RNG determinism, difficulty ramp, spawn bounds, hit geometry,
# scoring/combo math, expiry, grades, leaderboard, full-session simulation
```

Latest run: **11 pass / 0 fail** (see `test-output.txt`).

Simulated players (seeded, 250 ms engagement) for balance reference:
casual (55% hit rate) ≈ 1,406 pts / grade C; regular (75%) ≈ 1,895 / A;
sharp (90%) ≈ 2,499 / S. Human reaction times vary, so treat these as
upper-bound references, not predictions.

## Run at a booth (operator checklist)

1. Open `index.html`, press **Fullscreen**.
2. Optional: open `index.html?leaderboard=1` on a second monitor.
3. Between players: nothing to do — the game returns to the attract screen itself.
   Use **Pause** for interruptions, **Clear scores** to start a fresh day.

## License

MIT — see `LICENSE`. Built for the Cloud9 x JetBrains hackathon; game content is
original and unaffiliated with Riot Games.
