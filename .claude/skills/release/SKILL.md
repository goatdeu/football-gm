---
name: release
description: Put a new version of Football GM Online live. Use when Martin says release, publish, deploy, go live or update the site.
---
# Release

Going live needs Martin's OK for this change. If he hasn't given it, prepare steps 1-4 and ask.

1. Be on a branch with everything committed. Merge the latest `main` into it.
2. Raise `version` in `package.json` (new features: 18.0.0 to 19.0.0; fixes: 18.0.0 to 18.0.1) and the version line in `README.md`. Add a short entry to `CHANGELOG.md`, written for players.
3. Run `npm run check`. Everything must pass, and the output must not say SKIPPED. If something can't run here, tell Martin before going on.
4. For anything bigger than a small fix, have `fgm-playtester` test the branch. Fix proven bugs, then repeat step 3.
5. Commit, including the built `public/index.html`; the server serves exactly that file. Push the branch and open a pull request.
6. With his OK, merge into `main`. Coolify then rebuilds the site if auto-deploy is on; otherwise he clicks **Redeploy** (project "Football GM"). It takes about 7 minutes.
7. Check read-only: `https://fgm.pitsch.nl/api/index.php?a=ping` answers `"ok":true` with the expected `version` (that is the database version), and the start page loads. If you can't reach the site, ask him to look; don't claim it is live.
8. Tell him what's new in a few plain sentences.

If it goes wrong: revert the merge on `main` and redeploy. Never repair the live database by hand. A release that changed the database can't simply be rolled back, so say that before step 6.
