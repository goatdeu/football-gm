# Football GM Online

An OOTP-style football (soccer) management game: general manager and manager roles, prestige careers,
fictional and real leagues, single player in the browser and asynchronous multiplayer leagues.

**Current version: v18**

## What's in here

| Path | What it is |
|---|---|
| `public/index.html` | The whole game (one file). Also works offline: just open it in a browser. |
| `public/api/` | The small PHP server for online leagues: accounts, leagues, team files, sims. |
| `public/data/` | Where league files are stored (kept in a Docker volume on the server). |
| `sim-server/` | Plays the scheduled sims of online leagues, so nobody needs an open browser. |
| `Dockerfile`, `docker-compose.yml` | How Coolify builds and runs the game together with its MariaDB database and the sim server. |

## Running it on the VPS (Coolify)

1. In Coolify: **Projects → + New → Resource → Private Repository (with GitHub App)**, pick `goatdeu/football-gm`, branch `main`.
2. Build pack: **Docker Compose** (file: `/docker-compose.yml`).
3. Give the `app` service its domain, e.g. `https://fgm.pitsch.nl`. The `db` service gets no domain.
   The `sim` service gets no domain either.
4. Deploy. Coolify generates the database passwords and the sim server's secret by itself.
5. Open the site. The **first account you create becomes the site admin.**

DNS: an `A` record for the subdomain must point to the VPS IP (at INWX).

### Optional settings (Coolify → the resource → Environment variables)

| Variable | Meaning |
|---|---|
| `REGISTRATION` | `invite` (default), `open` or `closed` — who may create accounts at first. Can be changed later in the game's Site admin. |
| `MAIL_FROM` | Sender address for invites and password resets. Empty = no emails (you copy invite links yourself). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Mailbox to send emails through (needed for emails in Docker). |

## Automatic sims

Online leagues can play their sims on a schedule, like OOTP. The `sim` service does this; it starts together with the game.

1. Open your league as commissioner and go to **Online league → Automatic sims & reminders**.
2. Check that it says **Sim server ready**.
3. Pick the sim days and the deadline time.
4. Tick one or both: *sim when all moves are in*, *sim at the deadline even if moves are missing*. Save.

After every sim the server publishes the league, handles transfers between GMs and emails everyone (if emails are set up).
If a sim fails, the league stays as it was, the server tries again, and the commissioner gets an email after three tries.

- **Memory:** a normal league needs little. Very large worlds (400 clubs with squads) need about 0.5–1 GB free while a sim runs.
- **"Sim server not running":** look at the logs of the `sim` service. `SIM_TOKEN` must be the same for `app` and `sim` (Coolify does this by itself).
- **Without Docker:** automatic sims then only run while the commissioner has the league open. To run the sim server elsewhere, set the same
  `sim_token` in `api/config.php` and start `node sim-server/worker.js` (Node 22) with `SIM_TOKEN`, `GAME_URL=https://your-site` and `GAME_FILE=public/index.html`.

## Updating the game

Replace `public/index.html` (and `public/api/index.php` and `sim-server/` if they changed), commit, push. Coolify redeploys
(automatically if auto-deploy is on, otherwise click **Redeploy**). Accounts, leagues and saves stay in the volumes.
