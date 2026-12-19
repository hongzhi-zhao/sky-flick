# AI-Powered Workflow Story — Sky Flick

> Bonus prize entry (Best AI-Powered Workflow Story). Complete the bracketed
> sections after the real JetBrains session in `JETBRAINS_SETUP.md`.
> Keep every claim verifiable from the repo history and screenshots.

## The challenge

Build a booth mini-game that a fan can learn in seconds, finish in a minute,
and replay all day — with a complete loop (attract → play → score → reset),
an offline leaderboard, and code a judge can test without setup.

## How AI and JetBrains tools accelerated the build

- **Architecture first, code second.** The game rules (spawning, scoring,
  combo math, grades, leaderboard) were isolated into a pure, DOM-free module
  (`game-logic.js`) with a seeded RNG. That single decision made the whole
  game testable headlessly: 11 automated tests, including a simulated full
  60-second session, run in ~0.15 s.
- **JetBrains WebStorm:** [TODO — inspections run and what they caught;
  debugger session on combo/expiry; run configurations for tests + server.
  Example honest entry: "Inspection flagged unused variables and a missing
  `rel` attribute; the debugger confirmed pause time-shifting keeps reaction
  times honest."]
- **Junie / JetBrains Air (only if used):** [TODO — the bounded task given,
  what the agent proposed, what was accepted vs. rejected and why. Delete
  this section if Junie/Air was not used.]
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

- `tests/game-logic.test.js` + `test-output.txt` (11/11 passing)
- `.idea/` run configurations (committed after the WebStorm session)
- Demo video IDE segment: [YouTube link + timestamp]
