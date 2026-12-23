/* =====================================================================
   06c EVENTS — random stories and incidents that colour the world
   ===================================================================== */

function eventClubPool() {
  // weight: human clubs and top divisions are more newsworthy
  return Object.values(G.clubs).map(c => ({ c, w: (c.human ? 5 : 1) * (divOf(c).tier === 0 ? 3 : divOf(c).tier === 1 ? 1.6 : 1) }));
}
function randomEvents(date) {
  if (!G.settings.events && G.settings.events !== undefined) return;
  const pool = eventClubPool();
  const n = Math.max(1, Math.round(Object.keys(G.clubs).length / 28)) + (chance(.5) ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const c = wpickArr(pool, x => x.w).c;
    const ev = wpick({ late: 1.6, media: .8, charity: 3, night: 2, rumour: 4, bustup: 1.4, baby: 2, fans: 1.5, storm: .5, homesick: 1, veteran: 1 });
    try { EVENTS[ev](c, date); } catch (e) { console.warn("event", ev, e); }
  }
  monthlyAwards(date);
  if (!intlOn()) internationalBreak(date);
  anniversaries(date);
}
const firstTeam = c => clubPlayers(c.id, "first").filter(p => !p.loan || p.loan.to === c.id);
const EVENTS = {
  charity(c) { popAdd(c, 2.5);
    const p = pick(firstTeam(c)); if (!p) return;
    const what = pick(["visited the children's ward at the city hospital", "opened a new community pitch in his old neighbourhood", "donated his match bonus to a local food bank", "ran a free training camp for 200 local kids", "auctioned his match shirt for a homeless charity"]);
    p.morale = clamp(p.morale + 4, 0, 100); c.mood = clamp(c.mood + 1, 0, 100);
    addNews({ type: "story", tag: "Off the pitch", nat: c.nat, clubs: [c.id], players: [p.id], imp: 1, h: vary([`${pname(p)} wins hearts off the pitch`, `${c.short} star gives back`, `A day to remember for ${c.city}'s young fans`]), body: [`${pname(p)} of ${c.name} ${what}. "Football gave me everything, so this is the least I can do," he said.`, `Supporters' groups praised the gesture on social media.`] });
  },
  late(c) {
    const ps = firstTeam(c).filter(p => p.per.prof < 50); const p = pick(ps); if (!p) return;
    const times = (p.lateN = (p.lateN || 0) + 1);
    if (c.human && !agmActive(c)) openCase(c, p, "late", `${pname(p)} turned up ${rnd(20, 50)} minutes late for training${times > 1 ? " — again. That's " + plural(times, "time") + " this season" : ""}.`);
    else if (headCoach(c) && (headCoach(c).per === "Disciplinarian" || times > 1)) finePlayer(c, p, times > 1 ? 1 : .5, "late", true);
  },
  media(c) {
    const ps = firstTeam(c).filter(p => p.morale < 50 && p.per.amb > 55); const p = pick(ps); if (!p) return;
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], imp: 2, h: vary([`${pname(p)} hits out at ${c.name}`, `${pname(p)}: "I deserve more respect"`]), body: [`${pname(p)} has criticised ${c.name} in an interview, complaining about his role in the team.`, `"I'm not here to sit on the bench," he said.`] });
    if (c.human && !agmActive(c)) openCase(c, p, "media", `${pname(p)} criticised the club in an interview about his role in the team. The press loved it, the dressing room less so.`);
    else if (chance(.5)) finePlayer(c, p, 1, "media", true);
  },
  night(c) { popAdd(c, -2);
    const ps = firstTeam(c).filter(p => age(p) <= 30 && p.per.prof < 55); const p = pick(ps); if (!p) return;
    p.morale = clamp(p.morale - 6, 0, 100); p.cond = Math.max(55, p.cond - 8); p.form = Math.max(5, (p.form || 6.5) - .3);
    const hc = headCoach(c); const strict = hc && (hc.per === "Disciplinarian" || hc.a.discipline > 70);
    addNews({ type: "story", tag: "Off the pitch", nat: c.nat, clubs: [c.id], players: [p.id], imp: 2, h: vary([`${pname(p)} in hot water after late night out`, `${c.name} investigate ${pname(p)} nightclub reports`, `Questions over ${pname(p)}'s professionalism`]), body: [`${pname(p)} was photographed leaving a nightclub in the early hours, two days before ${c.name}'s next game.`, strict ? { quote: "Rules are rules. He will be dealt with internally.", who: sname(hc) + ", head coach" } : `The club said the matter would be handled internally.`] });
    if (c.human && !agmActive(c)) openCase(c, p, "night", `${pname(p)} was spotted at a nightclub two days before our game. His condition and focus have suffered.`);
    else if (strict && p.con) finePlayer(c, p, 1, "night", true);
  },
  rumour(c) {
    const ps = firstTeam(c).filter(p => p.ovr >= divLevel(divOf(c)) + 4); const p = pick(ps); if (!p) return;
    const bigger = Object.values(G.clubs).filter(x => x.id !== c.id && x.rep > c.rep + 6 && x.g === c.g); const suitor = pick(bigger); if (!suitor) return;
    p.morale = clamp(p.morale - (p.per.amb > 65 ? 3 : 1), 0, 100);
    addNews({ type: "rumour", tag: "Transfers", nat: c.nat, clubs: [c.id, suitor.id], players: [p.id], imp: 2, h: vary([`${suitor.name} eye ${pname(p)}`, `Rumour mill: ${pname(p)} on ${suitor.short}'s radar`, `Is ${pname(p)} heading for ${suitor.city}?`]), dek: "Gossip column", body: [`Sources close to ${suitor.name} say the club have sent scouts to watch ${pname(p)} (${posLong(p.pos).toLowerCase()}, ${age(p)}) several times this season.`, p.per.amb > 65 ? `The ambitious ${p.ln} is said to be flattered by the interest.` : `${p.ln} is understood to be happy at ${c.name}, whose contract with him runs until ${p.con ? p.con.until : "?"}.`] });
  },
  bustup(c) { popAdd(c, -1.5);
    const ps = firstTeam(c).filter(p => p.per.temp < 50); if (ps.length < 2) return; const [a, b] = shuffle(ps.slice()).slice(0, 2);
    a.morale = clamp(a.morale - 8, 0, 100); b.morale = clamp(b.morale - 8, 0, 100);
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], players: [a.id, b.id], imp: 2, h: `Training ground bust-up at ${c.name}`, body: [`Tempers flared at ${c.name}'s training session as ${pname(a)} and ${pname(b)} had to be separated by team-mates.`, `Both players are said to have apologised, but the mood in the camp is tense.`] });
    if (c.human) inboxAdd(c.id, "Head coach", "Training ground incident", `${pname(a)} and ${pname(b)} clashed in training. Both are unsettled for now.`, "player");
  },
  baby(c) { popAdd(c, .5);
    const ps = firstTeam(c).filter(p => p.kidsLeft > 0 && age(p) >= 23 && age(p) <= 38); const p = pick(ps); if (!p) return;
    const daughter = chance(.5);
    if (!daughter || G.settings.women) { const k = addPendingKid(p, G.cal.season, c.id); if (daughter) k.sex = "f"; }
    p.kidsLeft--; p.morale = clamp(p.morale + 8, 0, 100);
    const nm = pick(poolFor(NATIONALITIES[p.nat]?.pool || p.nat)[daughter ? "female" : "first"] || poolFor("en").first);
    addNews({ type: "story", tag: "Off the pitch", nat: c.nat, clubs: [c.id], players: [p.id], imp: 1, h: `${daughter ? "It's a girl" : "It's a boy"} for ${pname(p)}`, body: [`${pname(p)} and his partner have welcomed ${daughter ? "a daughter" : "a son"}, ${nm}. ${c.name} sent their congratulations — and, supporters joked, an academy application form.`] });
    if (c.human) inboxAdd(c.id, "Squad", "Congratulations to " + pname(p), `${pname(p)} has become a father. He's walking on air.`, "player", { kind: "player", id: p.id });
  },
  fans(c) { popAdd(c, 1.5);
    const amt = niceRound(Math.max(2000, c.fans * rndf(.5, 2)) * TX());
    c.mood = clamp(c.mood + 3, 0, 100); c.cash += amt; ledger(c, "inc", "other", amt);
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], imp: 1, h: vary([`${c.name} supporters raise ${fmtMoney(amt)} for the club`, `Fan power at ${c.name}`]), body: [`Supporters of ${c.name} have handed the club ${fmtMoney(amt)} raised through a sponsored walk and a club-museum night, earmarked for the academy.`] });
  },
  storm(c) {
    const st = G.stadiums[c.stadiumId]; st.pitch = Math.max(20, st.pitch - rnd(6, 14));
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], imp: 1, h: `Storm damages ${st.name}`, body: [`Heavy storms left the pitch at ${st.name} waterlogged and damaged. Groundstaff are working around the clock.`] });
    if (c.human) inboxAdd(c.id, "Stadium", "Storm damage", `The pitch at ${st.name} was damaged by the storm (condition now ${st.pitch}/100). A pitch-relaying project in Stadium would fix it.`, "finance");
  },
  homesick(c) { popAdd(c, -.5);
    const ps = firstTeam(c).filter(p => !localTo(p, c) && p.per.adapt < 45 && (p.con && p.con.signed >= G.cal.season - 1)); const p = pick(ps); if (!p) return;
    p.morale = clamp(p.morale - 7, 0, 100);
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], imp: 1, h: `${pname(p)} struggling to settle`, body: [`${pname(p)} admitted he is finding life in ${c.city} difficult. "The language, the weather, everything is new. I need time," he said.`] });
  },
  veteran(c) {
    const ps = firstTeam(c).filter(p => age(p) >= 33); const p = pick(ps); if (!p) return;
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], imp: 1, h: `${pname(p)}: "I still feel 25"`, body: [`At ${age(p)}, ${pname(p)} has no plans to hang up his boots. "As long as my legs carry me and the coach needs me, I'll keep going," he told reporters.`] });
  }
};

/* Player of the Month in each top division — first weekend of Sep–May */
function monthlyAwards(date) {
  const m = D.m(date); if (m >= 6 && m <= 8) return; if (D.d(date) > 7) return;
  const key = date.slice(0, 7); if ((G.meta.potm || "") === key) return; G.meta.potm = key;
  for (const d of Object.values(G.divisions)) {
    if (d.tier !== 0) continue;
    const ps = d.clubIds.flatMap(id => firstTeam(G.clubs[id])).filter(p => (p.st.L.ap + p.st.L.sb) >= 3 && !p.inj);
    const best = ps.sort((a, b) => (b.form + b.st.L.g * .05) - (a.form + a.st.L.g * .05))[0]; if (!best) continue;
    const c = G.clubs[best.clubId]; best.morale = clamp(best.morale + 6, 0, 100); (best.hist = best.hist || []).push({ s: G.cal.season, award: "Player of the Month " + D.fmt(D.add(date, -10)).replace(/^\d+ /, "") });
    addNews({ type: "award", tag: "League", nat: d.nat, div: d.id, clubs: [c.id], players: [best.id], imp: 2, h: `${pname(best)} named ${d.name} Player of the Month`, body: [`${pname(best)} of ${c.name} is the ${d.name}'s Player of the Month after a run of outstanding displays (average form ${best.form.toFixed(1)}, ${best.st.L.g} league goals this season).`] });
  }
}

/* International breaks — call-ups boost morale, sometimes a player comes back injured */
function internationalBreak(date) {
  const m = D.m(date); if (![9, 10, 11, 3].includes(m)) return; if (D.d(date) < 3 || D.d(date) > 12) return;
  const key = date.slice(0, 7); if ((G.meta.intl || "") === key) return; G.meta.intl = key;
  const byNat = {};
  for (const id in G.players) { const p = G.players[id]; if (!p.clubId || p.squad !== "first" || p.ovr < 70 || age(p) < 18) continue; (byNat[p.nat] = byNat[p.nat] || []).push(p); }
  const foreignByLeague = {};
  for (const nat in byNat) {
    const ps = byNat[nat].sort((a, b) => b.ovr - a.ovr).slice(0, 6); const N = NATIONALITIES[nat]; if (!N) continue;
    for (const p of ps) {
      p.morale = clamp(p.morale + 3, 0, 100); p.caps = (p.caps || 0) + rnd(1, 2);
      const c = G.clubs[p.clubId]; if (!G.nations[nat] || c.nat !== nat) (foreignByLeague[c.nat] = foreignByLeague[c.nat] || []).push(p);
      if (chance(.05) && !p.inj) { p.inj = { type: pick(["Hamstring strain", "Ankle knock", "Calf strain", "Thigh strain"]), days: rnd(7, 24) }; if (c.human) inboxAdd(c.id, "Medical", pname(p) + " injured on international duty", `${pname(p)} picked up a ${p.inj.type.toLowerCase()} with ${N.name} and will be out for about ${Math.ceil(p.inj.days / 7)} weeks.`, "medical", { kind: "player", id: p.id }); }
    }
    const home = ps.filter(p => G.clubs[p.clubId].nat === nat);
    if (G.nations[nat] && home.length) addNews({ type: "intl", tag: "International", nat, clubs: [...new Set(home.map(p => p.clubId))].slice(0, 6), players: home.map(p => p.id), imp: 2, h: `${N.name} squad: ${home.slice(0, 2).map(p => p.ln).join(" and ")} lead the call-ups`, body: [`The national team has named its squad for the international break. From our league: ${home.map(p => `${pname(p)} (${G.clubs[p.clubId].name})`).join(", ")}.`] });
  }
  for (const nat in foreignByLeague) {
    const ps = foreignByLeague[nat].sort((a, b) => b.ovr - a.ovr).slice(0, 10); if (!G.nations[nat] || !ps.length) continue;
    addNews({ type: "intl", tag: "International", nat, clubs: [...new Set(ps.map(p => p.clubId))].slice(0, 6), players: ps.map(p => p.id), imp: 1, h: `Internationals round-up: ${ps.length} of our foreign stars on duty`, body: [ps.map(p => `${pname(p)} (${G.clubs[p.clubId].short}) — ${NATIONALITIES[p.nat].name}`).join("\n")] });
  }
}

/* club anniversaries — every 25 years, at the first sim of a season */
function anniversaries(date) {
  if (D.m(date) !== 7 || D.d(date) > 7) return;
  for (const c of Object.values(G.clubs)) {
    const age = G.cal.season - c.founded; if (age <= 0 || age % 25 || c._anniv === G.cal.season) continue; c._anniv = G.cal.season;
    c.mood = clamp(c.mood + 4, 0, 100); c.fans = Math.round(c.fans * 1.02);
    addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], imp: age >= 100 ? 2 : 1, h: `${c.name} celebrate ${age} years`, body: [`${c.name}, founded in ${c.founded}, mark their ${ord(age)} anniversary this season with a special kit and a celebration match for former players.`] });
  }
}

/* ---------- Local popularity ----------
   How the town feels about the club: results against expectations, cup runs, community work,
   players the locals can identify with (home-grown, loyal, professional) and fair ticket prices. */
function popAdd(c, v) { c.pop = clamp((c.pop ?? 50) + v, 0, 100); }
function popTarget(c) {
  const d = divOf(c); const t = standingsCached(d.id); const r = t.find(x => x.id === c.id);
  const n = t.length || 1; const exp = c.objectives ? c.objectives.expected || n / 2 : n / 2;
  const perf = r && r.p >= 3 ? clamp((exp - r.pos) / n * 40, -18, 18) : 0;
  const ps = clubPlayers(c.id, "first"); const local = ps.length ? ps.filter(p => localTo(p, c)).length / ps.length : .5;
  const acad = ps.length ? ps.filter(p => p.car.length && p.car.every(l => l.c === c.id)).length / ps.length : 0;
  const pers = ps.length ? ps.reduce((s, p) => s + (p.per.prof - 50) * .5 + (p.per.loy - 50) * .5 + (p.per.temp - 50) * .3, 0) / ps.length / 10 : 0;
  const price = c.ticket ? clamp((1 - c.ticket.seated / Math.max(.1, ticketDefaults(c.rep).seated)) * 15, -12, 8) : 0;
  return clamp(45 + perf + (local - .5) * 20 + acad * 25 + pers + price + (c.mood - 55) / 4, 5, 98);
}
function updatePopularity(c) { const t = popTarget(c); c.pop = clamp((c.pop ?? 50) + (t - (c.pop ?? 50)) * .06, 0, 100); }
function popWord(v) { return v >= 80 ? "Beloved" : v >= 65 ? "Popular" : v >= 50 ? "Respected" : v >= 35 ? "Mixed feelings" : v >= 20 ? "Unpopular" : "Resented"; }

