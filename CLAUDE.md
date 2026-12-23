# Football GM Online

A football (soccer) management game in the spirit of OOTP. One HTML file runs the whole game in the browser; a small PHP server adds accounts and asynchronous online leagues. Live at fgm.pitsch.nl (Coolify, Docker). The owner, Martin, is a designer, not a programmer.

## Commands
| | |
|---|---|
| `npm run build` | joins `src/*` (order: `src/ORDER`) into `public/index.html` |
| `npm run lint` | syntax, clashing names, missing files (1 second) |
| `npm run check` | lint, build, engine, server and browser tests (about 2-3 minutes; the parts build by themselves) |
| `npm run test:engine -- gm` / `test:ui -- de-manager` | one part only |
| `node tools/balance.mjs --seasons 3 --seeds 1,2` | realism report over several seasons |
| `npm run serve` | the site on http://127.0.0.1:8099 with a local SQLite database, kept in `public/data/fgm.sqlite` (not committed) |

First time in a new copy: `npm install && npx playwright install chromium` (in a cloud session `npm install` is enough if a browser is already there). The server tests need PHP with SQLite; without it they say SKIPPED.

Martin's own PC runs Windows. If `node` is missing there, nothing can be built or tested: tell him, and offer `winget install OpenJS.NodeJS.LTS` (then restart Claude Code). Never hand-edit `public/index.html` as a way around it.

## Rules
- **Edit `src/`, never `public/index.html`.** Build, and commit both: the server serves the built file.
- **One global scope.** All files are joined, so a second `function foo` or `A.foo` silently replaces the first. Pick specific names; `npm run lint` catches clashes (fully only after `npm install`).
- **Old saves must load.** New fields are missing in existing games: read them with a default, or fill them in `migrate()` (`src/15_setup.js`).
- **`G` is the save file.** Plain JSON only: no functions, class instances, Maps or object references between entities (store ids). Caches live outside `G`.
- **Three roles:** `gm` (default, also when missing), `manager`, `gmmgr`. Actions reserved for the GM belong in `GM_ONLY`, and their buttons use `foActs()`.
- **Three languages.** Game text is written in English; German and Dutch go into `src/21_dict_*.js`.
- **Phone first-class:** everything works at 390px.
- **Player text goes through `esc()`.**
- **Money** is stored in the game currency; use `fmtMoney` / `fmtWage`, and scale amounts to the club and era.
- **No real sponsors, current players or famous club names** in generated worlds.
- Files in `public/data/` are never committed.

## Where to look
- `docs/known-issues.md` - confirmed and suspected bugs that are still open
- `docs/architecture.md` - how the pieces fit together, the traps, and how to add things
- `docs/nation-spec.md` - data format for adding a country
- `test/shots/` - screenshots from the last browser test
