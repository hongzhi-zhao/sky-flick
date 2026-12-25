# Devpost Submission Draft — Cloud9 x JetBrains (Category 3)

Status: DRAFT. Devpost registration done and hackathon joined (2026-12-25);
JetBrains trial codes redeemed and the Junie session completed (see
`JETBRAINS_SETUP.md`). Repo published and Pages demo live 2026-12-25; video upload and final
submission still pending account-holder review. Deadline: **2027-01-12 11:00 Pacific Time**
(2027-01-13 03:00 Beijing). Submit early; do not edit after the deadline.

## Registration steps (account holder, in order)

1. ~~Join the hackathon on Devpost~~ — done 2026-12-25.
2. ~~JetBrains trial codes~~ — All Products Pack + AI Ultimate redeemed
   2026-12-25; Junie CLI session completed (see `JETBRAINS_SETUP.md`).
5. Create the public GitHub repo (suggested: `hongzhi-zhao/sky-flick`),
   push this folder including `LICENSE`, enable GitHub Pages for the demo.
6. Record and upload the public YouTube demo (`VIDEO_SCRIPT.md`, ≤ 3:00).
7. On Devpost: **Enter a Submission** → fill fields below → attach repo,
   demo, and video links → select Category 3 → add bonus link → submit.
   Save as draft first, re-check every link in a private window, then submit.

Required at registration: email, password/account, display name.
Required only if you win: government ID verification, winner affidavit,
W-8BEN (non-US resident), bank details for wire transfer. Forms are due
within 10 business days of being sent; prizes are delivered within 60 days
of completed forms. Keep ID and bank details ready but never share them
outside the official winner process.

## Submission fields

**Project name:** Sky Flick — 60-Second Booth Aim Challenge

**Tagline (elevator pitch):** One minute. Every flick counts. A booth-ready
aim-and-reaction game with an offline daily leaderboard.

**Category:** Category 3 (Event Mini Game)

**Text description (features + functionality):**

Sky Flick is a one-minute aim-and-reaction mini-game designed for an esports
event booth. Targets appear across a sky arena in three types — red circles
(10 pts), purple diamonds (25), gold stars (50) — each with a shrinking
lifetime ring. Fast hits earn a reaction bonus (sub-300 ms = +10), streaks
build a combo bonus, and difficulty ramps every 15 seconds with faster
spawns and smaller targets. Every run ends with a grade (S–D), accuracy,
average and fastest reaction times, and best combo.

It is built for repeated booth use: a single START button, point-and-click
or touch controls, a 3-2-1 countdown, automatic return to the attract
screen after 30 seconds idle, operator pause/reset/fullscreen controls, and
a top-10 daily leaderboard stored locally — plus a second-screen leaderboard
view (`?leaderboard=1`) for a booth monitor. Everything works offline with
zero dependencies and no account. Accessibility: shape and ring cues beyond
color, sound toggle, reduced-motion toggle, keyboard start/pause.

The skill it showcases is real: flick accuracy and reaction time, measured
and reported after every run — the same fundamentals competitive FPS players
train.

**Methodology write-up:**

The problem: booth games must entertain a queue — instantly understandable,
finished in minutes, replayable, and reliable all day without Wi-Fi. My
approach separates the game into a pure rules engine and a thin rendering
layer. `game-logic.js` (seeded RNG, spawning, scoring, combo/grade math,
leaderboard) has no DOM dependencies, so it runs identically in the browser
and in Node tests. `app.js` only draws Canvas frames and forwards input.
Grade thresholds were calibrated with seeded simulated players (55%/75%/90%
hit rates) so top grades require both speed and accuracy. The complete loop
— attract → countdown → 60 s play → score screen → clean reset — was
verified end-to-end, including a simulated full session in the test suite.

**Tooling explanation (JetBrains use):**

Built with **JetBrains Junie** (AI Coding Agent, CLI 26.12.2). Junie
reviewed spawn fairness in the pure rules engine, fixed a real edge case
where targets could spawn outside very small arenas, and added the matching
regression test; the diff was reviewed before acceptance and the suite is
12/12 green. Agent conventions are committed in `.junie/guidelines.md`;
details in `AI_SHOWCASE.md`. GRID data was not used (optional for
Category 3); all artwork is original Canvas drawing.

**Built with (tags):** JavaScript, HTML5 Canvas, CSS, Node.js (tests),
JetBrains Junie

**Code repository:** https://github.com/hongzhi-zhao/sky-flick

**Working demo:** https://hongzhi-zhao.github.io/sky-flick/

**Demo video (YouTube, ≤ 3:00, public):** https://youtu.be/oyaY3UU7RBI

**Bonus prize link:** https://github.com/hongzhi-zhao/sky-flick/blob/main/AI_SHOWCASE.md

**Testing instructions for judges:**

Open the demo link (or `index.html` from the repo). Click START, click/tap
targets for 60 seconds. No login. Leaderboard: finish a run, save initials;
open `?leaderboard=1` for the second-screen view. Tests: `node --test
tests/game-logic.test.js` (12 tests). Works offline after first load.

## AI-use disclosure

AI assistance was used to draft code and test scaffolding. Game design,
balance thresholds, artwork, and all final code were reviewed and verified
by the author; correctness is backed by the automated test suite in the
repo. JetBrains tool usage claimed above reflects the actual Junie session
recorded in the repo history (`.junie/`, commits). No third-party game
assets, names, or artwork are used; the game is unaffiliated with Riot Games.

## Pre-submit checklist

- [x] Junie session done; `.junie/` committed; tooling text finalized
- [x] Public repo pushed 2026-12-25 with `LICENSE`; README renders correctly
- [x] Pages demo live 2026-12-25 (HTTP 200, title verified); full-loop playtest pending
- [x] YouTube video public 2026-12-26, 83 s, English subtitles burned in,
      no third-party music/trademarks: https://youtu.be/oyaY3UU7RBI
- [ ] All Devpost text in English; Category 3 selected; bonus link added
- [ ] Submit ≥ 1 day before 2027-01-13 03:00 (Beijing); screenshot confirmation
