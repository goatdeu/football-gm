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
| `Dockerfile`, `docker-compose.yml` | How Coolify builds and runs the game together with its MariaDB database. |

## Running it on the VPS (Coolify)

1. In Coolify: **Projects → + New → Resource → Private Repository (with GitHub App)**, pick `goatdeu/football-gm`, branch `main`.
2. Build pack: **Docker Compose** (file: `/docker-compose.yml`).
3. Give the `app` service its domain, e.g. `https://fgm.pitsch.nl`. The `db` service gets no domain.
4. Deploy. Coolify generates the database passwords by itself.
5. Open the site. The **first account you create becomes the site admin.**

DNS: an `A` record for the subdomain must point to the VPS IP (at INWX).

### Optional settings (Coolify → the resource → Environment variables)

| Variable | Meaning |
|---|---|
| `REGISTRATION` | `invite` (default), `open` or `closed` — who may create accounts at first. Can be changed later in the game's Site admin. |
| `MAIL_FROM` | Sender address for invites and password resets. Empty = no emails (you copy invite links yourself). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Mailbox to send emails through (needed for emails in Docker). |

## Updating the game

Replace `public/index.html` (and `public/api/index.php` if it changed), commit, push. Coolify redeploys
(automatically if auto-deploy is on, otherwise click **Redeploy**). Accounts, leagues and saves stay in the volumes.
