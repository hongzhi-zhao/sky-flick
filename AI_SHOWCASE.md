# AI-Powered Workflow Story — Sky Flick

> Bonus prize entry (Best AI-Powered Workflow Story). Every claim below is
> verifiable from the repo history.

## The challenge

Build a booth mini-game that a fan can learn in seconds, finish in a minute,
and replay all day — with a complete loop (attract → play → score → reset),
an offline leaderboard, and code a judge can test without setup.

## How AI and JetBrains tools accelerated the build

- **Architecture first, code second.** The game rules (spawning, scoring,
  combo math, grades, leaderboard) were isolated into a pure, DOM-free module
  (`game-logic.js`) with a seeded RNG. That single decision made the whole
  game testable headlessly: 12 automated tests, including a simulated full
  60-second session, run in ~0.15 s.
- **JetBrains Junie (AI Coding Agent, CLI 26.12.2):** Junie was given one
  bounded task — review spawn fairness and pause/time handling in
  `game-logic.js`, make one small real improvement with a matching test, and
  keep all tests green. It found a genuine edge case: on very small arenas
  the old spawn code inflated the arena to fit the margin, so targets could
  spawn partly outside the playable area. Junie fixed `spawnTarget` to skip
  spawns that cannot fit and to shrink edge padding when the arena is tight,
  and added a regression test covering narrow, exactly-fitting, and
  too-small arenas. The diff was reviewed line by line before acceptance
  (the caller in `app.js` already treats a null spawn as "try again next
  tick"); the suite went from 11 to 12 tests, all passing. Project
  conventions for the agent live in `.junie/guidelines.md`.
- **Balance by simulation, not guesswork.** Seeded simulated players at
  55% / 75% / 90% hit rates (≈1,406 / 1,895 / 2,499 points) set the grade
  thresholds, so an S grade demands both speed and ≥80% accuracy.

## What AI did not do

Game design decisions (60-second rounds, three target types, combo and
reaction bonuses, booth auto-reset, second-screen leaderboard), all artwork
(Canvas-drawn shapes, no external assets), and final code review were human
decisions. AI assistance was used for drafting and test scaffolding; every
line in the repo was reviewed, and the test suite — not the draft — is the
source of truth for correctness.

## Evidence

- `tests/game-logic.test.js` + `test-output.txt` (12/12 passing)
- `.junie/guidelines.md` (agent conventions) and the Junie-authored
  spawn-fix commit in git history
- Demo video: [YouTube link + timestamp]
