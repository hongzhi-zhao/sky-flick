# Sky Flick — Junie guidelines

- `game-logic.js` is a pure, DOM-free rules engine (seeded RNG, spawning,
  scoring, combo/grade math, leaderboard). Keep it dependency-free and
  runnable identically in the browser and in Node tests.
- `app.js` only draws Canvas frames and forwards input; game rules belong in
  `game-logic.js`, never in the rendering layer.
- Every behavior change in `game-logic.js` needs a matching test in
  `tests/game-logic.test.js`. Run `npm test` before finishing; all tests
  must pass.
- Do not change scoring values, grade thresholds, or target lifetimes
  without an explicit instruction — they were calibrated by simulation.
- Zero dependencies, works offline, no external assets or network calls.
