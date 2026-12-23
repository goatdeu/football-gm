# Open issues

Found in a test run on 22 December 2026 (version 18). The browser test uses random seed 2 by default, where these layout problems don't show; test layout fixes with other seeds too. Reproduce before fixing; remove when fixed and covered by a test.

## Confirmed in the browser
1. **Live match locks up.** Clicking a player's name in the live window and closing his card never brings the match back; "Play sim" then does nothing until a reload. The player card replaces the live window, so `liveIntercept` is skipped. (`27_ui_live`, `10_ui_club`, `14_ui_comm`)
2. **Reloading during a live match repeats part of the sim.** An autosave can store a half-finished sim: training and daily life run twice, and the match can be re-rolled. (`simStepPre` / `simStepPost`, `autosave`)
3. **Contract renewal can be worthless.** In the final season "1 season" ends in the same summer as the current contract. (`negApply`, contract window)
4. **Board patience resets** when contract talks are cancelled and reopened. (`openConTalks`)
5. **A failed interview doesn't block a second try** from the Managers page. (`canApply` in `28_ui_jobs`)
6. **Double clicks** answer two interview questions at once, or skip the whole second half.
7. **Sim center can be slightly too wide** (11px on a 1300px screen) in some random worlds. Look for a seed with `SEED=n npm run test:ui -- en-gm`.
8. **To-do list too wide on phones.** With several player names in a line, the "Open" button leaves the screen by 28-56px. Repeat with `SEED=1 npm run test:ui -- de-manager`. Same line: loose commas between names and no German text (the names are separate flex items). (`todoPanel`)

## Suspected from reading the code
9. Online GMs can renegotiate their own contract, but the team file doesn't carry it. (`teamBlock` in `16_mp`)

## Worth discussing
- A salary of 1 a week is accepted and frees goodwill for other demands.
- With the default leagues, an unknown prestige manager is offered second-division clubs.
- The bottom bar on phones is English in every language.
