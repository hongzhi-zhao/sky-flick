# JetBrains Setup — Completed 2026-12-25

Done for real on 2026-12-25: JetBrains account created (GitHub sign-in),
All Products Pack + AI Ultimate trial codes redeemed (AI Ultimate valid
through 2027-02-24), Junie CLI 26.12.2 installed and authenticated, and
Junie completed one bounded task on this project — spawn-fairness review,
small-arena spawn fix in `game-logic.js`, regression test added, suite
12/12 green. Diff reviewed before acceptance. `.junie/guidelines.md`
committed as agent conventions. WebStorm was not used; the tooling claim
is Junie only. The original plan is kept below for reference.

---

# JetBrains Setup — Required Before Submission

The hackathon requires the project to be **built using at least one JetBrains tool**
(JetBrains IDE such as WebStorm/Rider, JetBrains Air, or AI Coding Agent Junie),
with the text description demonstrating that use. Committing `.idea/`, `.junie/`,
or `.air/` is encouraged as supporting evidence.

This prototype was drafted locally first. **It does not yet satisfy the JetBrains
requirement.** Complete the steps below for real, then update `AI_SHOWCASE.md`
and the Devpost draft with what you actually did. Do not fabricate `.idea/`
contents or claim Junie/Air usage that did not happen.

## Steps (account holder does these personally)

1. Register on Devpost and join the hackathon (see `SUBMISSION_DRAFT.md`).
   Trial codes (All Products Pack + AI Ultimate) arrive by email within
   5 business days of registering — register early.
   Note: student licenses do not activate AI Ultimate; use the trial /
   All Products Pack code or the Early Access Program instead.
2. Install **WebStorm** (best fit for this HTML/CSS/JS project; Rider is the
   category's recommendation for game dev, but any JetBrains IDE qualifies).
3. Open this folder in WebStorm. Let it index; run **Code → Inspect Code** and
   fix or consciously accept each finding. Note 2–3 concrete fixes for the showcase.
4. Create run configurations:
   - Node test: `node --test tests/game-logic.test.js` (or `npm test`)
   - Static server / open `index.html` in the IDE browser preview.
5. Debug one real session: set a breakpoint in `applyHit` (combo bonus) and in
   `expireTargets`; verify HUD values against the debugger. Screenshot for video.
6. Optional bonus-prize work: use **Junie** or **JetBrains Air** for one bounded
   task (e.g., "add a test for pause time-shifting" or "review spawn fairness").
   Review every change before accepting; record prompt, outcome, and what you
   rejected. Only then claim it in `AI_SHOWCASE.md`.
7. Commit the generated `.idea/` folder (shared configs; `workspace.xml` etc.
   stay git-ignored) together with your WebStorm edits, so git history shows the
   IDE session honestly.
8. Re-run tests in the IDE (11/11 green), record the demo video's IDE segment,
   then finalize `SUBMISSION_DRAFT.md` tooling text with specifics.

## Tooling explanation (fill after the session)

- WebStorm: [inspections run, issues fixed, debugger use, run configs]
- Junie / Air (only if actually used): [task, result, review notes]
- Other tools used alongside (allowed): [e.g., browser DevTools, Node CLI]
