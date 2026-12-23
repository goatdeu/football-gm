# How the game is built

## Files in `src/`
| Files | Contents |
|---|---|
| `00_shell.html` | page frame and all CSS |
| `01*` | countries, cities, name pools, fictional regions, amateur pyramids |
| `02_util` | random numbers, dates (`D`), money, names, storage (IndexedDB), files |
| `03_model` | players, staff, clubs, creating a world; lookups such as `clubPlayers`, `headCoach`, `divOf` |
| `04_calendar`, `05_match` | fixtures, tables; the minute-by-minute match engine |
| `06a`-`06p` | coach, market, events, academy, continental, national teams, ownership, people, referees, deputies, history, flags, deals, rules, season formats, amateur pyramid |
| `06q`-`06s` | assistant; roles, contracts, prestige; vision, dressing room, press, job market, hall of fame |
| `06_engine`, `07_news` | the sim step and season change; the newspaper |
| `09`-`19`, `22`-`28` | interface |
| `20_i18n`, `21_*` | translation and dictionaries |
| `99_boot` | start |

Everything up to `07_news` runs without a browser. That is what `test/engine.mjs` and `tools/balance.mjs` load.

## The state
`G` is the whole save: `G.clubs`, `G.players`, `G.staff`, `G.divisions`, `G.fixtures`, `G.gms`, `G.settings`, `G.cal` (date, season), `G.meta`. `App` holds what the viewer is doing (role, club, page) and is not saved in `G`.

- Human GMs are in `G.gms`; `club.human` holds the GM's id. `gmOf(c)`, `roleOf(g)`, `playerCoaches(c)`, `mgrOnly(c)`.
- When the player coaches, `headCoach(c)` returns a made-up coach built from his profile (`human` is set). Don't give that object a wage, contract or relationship.
- In manager mode a computer front office runs the club (`foOf(c)`, `deputyFor` returns `"fo"`), and wishes go through `c.mreq`.

## One sim
`simStep()` is `simStepPre()` (orders, training, daily life) followed by `simStepPost()` (matches, then everything after). Two sims a week, roughly 105 a season. A match watched live is played between the two halves and handed over in `LIVE_RES`. Weekly work: `weeklyProcesses`. Season change: the season-end functions in `06_engine`.

`simulateMatch(f, home, away, ctx)` plays one match. With `ctx.pauseAt` it stops and returns `resume(decisions)`.

## Interface
- `VIEWS.name = () => html` is a page at `#/name`; add it to `NAV` in `09_ui_core`.
- `data-a="x"` calls `A.x(dataset)` on click, `data-c` calls `C.x(el)` on change, `data-i` calls `I.x(el)` on input.
- `showModal(fn)` shows a window from `{ title, sub, body, foot, size }`; `refreshModal()` redraws it.
- After changing `G`: `touch()` (saves), then `rerender()`.
- `myClubActs()` is "may act for this club"; `foActs()` is the same without manager mode; `isComm()` is the commissioner.
- `gmOnlyBlocked()` in `25_ui_career` is the last guard for GM-only actions and for editors in prestige mode.

## Online
`public/api/index.php` is one file with one `switch` over `?a=`. `18_online`, `24_online2` and `16_mp` are the client side.
- The commissioner's browser runs the sim and uploads the whole league file. GMs download it and send back a **team file** with their moves (`16_mp`).
- **A new decision a GM can make must be added to the team file**, both export and import. Otherwise it works alone but is lost online.
- Automatic sims need the commissioner's league page open on some device; the server can't simulate.
- Live matches are single player only.
- The first account becomes site admin. Online leagues are for signed-in users, and by default only admins create them.
- `FGM_VERSION` is the database version. Forgetting to raise it once left a live site without a column.

## Traps that have already bitten
- Two functions with the same name in different files (`negWindow`, `NEG`): one window silently replaced another.
- Rounding in a loop that must make progress (contract counter-offers) got stuck above the limit. Test that a counter-offer is accepted when sent back.
- `preventDefault` on the window background broke checkboxes and "more" sections in every window.
- A wage floor that ignored the size of the club let players sign for almost nothing.
- Limits without a cap (board money) were exploited at once.
- Glued text ("Salary: 500") can't be translated; give each part its own element.
- Long button texts were cut off on phones; answer buttons need to wrap.
- Weekly effects add up over 50 weeks. A small-looking penalty got weak clubs' managers sacked in the first season.

## Adding things
- **A page:** `VIEWS.x`, `NAV`, dictionary entries. The browser test opens it by itself.
- **A country:** follow `docs/nation-spec.md`, put it in a `01c_*` file.
- **A file:** add it to `src/ORDER`. Engine code goes before `07_news.js`, interface code after `09_ui_core.js`.
- **A rule:** put it in the engine, not in a click handler, so AI clubs and online moves follow it too.
