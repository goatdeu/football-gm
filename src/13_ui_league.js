/* =====================================================================
   13 UI — league: newspaper, standings, results, clubs, players, history
   ===================================================================== */

/* ---------- article rendering (shared with the website export) ---------- */
function articleBody(a, link = true) {
  return a.body.map(b => {
    if (typeof b === "string") return b.split("\n").map(x => `<p>${esc(x)}</p>`).join("");
    if (b.quote) return `<blockquote>“${esc(b.quote)}”<cite>— ${esc(b.who)}</cite></blockquote>`;
    if (b.results) return `<div style="font-family:var(--font);font-size:14px;margin:10px 0">${b.results.map(fid => G.fixtures.find(f => f.id === fid)).filter(f => f && f.res).map(f => `<div class="between" style="padding:3px 0;border-bottom:1px solid var(--line-2)"><span>${esc(cn(f.h))}</span><b class="num">${f.res.hg}–${f.res.ag}${f.res.pens ? " p" : ""}</b><span style="text-align:right">${esc(cn(f.a))}</span></div>`).join("")}</div>`;
    if (b.table && G.divisions[b.table]) { const t = standings(b.table).slice(0, 8); return `<table class="t compact" style="font-family:var(--font);margin:10px 0;max-width:420px"><tbody>${t.map(r => `<tr><td class="num">${r.pos}</td><td>${esc(cn(r.id))}</td><td class="num">${r.p}</td><td class="num"><b>${r.pts}</b></td></tr>`).join("")}</tbody></table>`; }
    return "";
  }).join("");
}
function excerpt(a) { const s = a.body.find(b => typeof b === "string") || ""; return s.length > 170 ? s.slice(0, 165).replace(/\s\S*$/, "") + "…" : s; }
A.article = d => { ART_ID = d.id; showModal(articleWindow); };
let ART_ID = null;
function articleWindow() {
  const a = G.news.find(n => n.id === ART_ID); if (!a) return null;
  const nat = G.nations[a.nat];
  return { title: `<div class="art-tag">${esc(a.tag)} · ${esc(nat ? nat.paper : NEWSPAPER_DEFAULT)}</div><div class="art-h" style="font-size:30px;cursor:default">${esc(a.h)}</div>${a.dek ? `<div class="art-dek">${esc(a.dek)}</div>` : ""}<div class="art-by">By ${esc(a.by)} · ${D.fmt(a.d)}</div>`,
    body: `<div class="art-body">${articleBody(a)}</div>${a.clubs.length || a.players.length ? `<hr class="sep"><div class="row small">${a.clubs.slice(0, 6).map(id => clink(id)).join(" ")}${a.players.map(id => G.players[id]).filter(Boolean).slice(0, 6).map(p => plink(p)).join(" · ")}</div>` : ""}${a.fix ? `<div style="margin-top:10px"><button class="btn sm" data-a="match" data-id="${a.fix}">Match details</button></div>` : ""}` };
}

/* ---------- Newspaper ---------- */
VIEWS.news = () => {
  const me = viewerClub();
  const nats = Object.values(G.nations);
  const nat = App.filters.paperNat || (me ? me.nat : nats[0].id);
  const sec = App.filters.paperSec || "front";
  const secs = [["front", "Front page"], ["mine", "My club"], ["Match", "Matches"], ["Transfers", "Transfers"], ["Club", "Clubs"], ["Off the pitch", "Off the pitch"], ["Coaching", "Coaching"], ["Youth", "Youth"], ["League", "League"], ["Cup", "Cup"], ["International", "International"], ["Milestones", "Milestones"], ["Opinion", "Opinion"]].filter(([k]) => k !== "mine" || me);
  const divF = App.filters.paperDiv && G.divisions[App.filters.paperDiv] && G.divisions[App.filters.paperDiv].nat === nat ? App.filters.paperDiv : "";
  let arts = G.news.filter(n => n.nat === nat || !G.nations[n.nat]);
  if (divF) arts = arts.filter(n => articleDivs(n).includes(divF));
  if (sec === "mine") arts = arts.filter(n => n.clubs.includes(me.id));
  if (sec !== "front" && sec !== "mine") arts = arts.filter(n => n.tag === sec);
  const paper = G.nations[nat].paper;
  const recent = arts.filter(n => n.sim >= G.meta.simNo - 2);
  const score = n => n.imp * 10 + (n.human ? 6 : 0) + (me && n.clubs.includes(me.id) ? 8 : 0) + (n.sim - G.meta.simNo) * 3;
  const pool = (recent.length >= 4 ? recent : arts.slice(0, 40)).slice().sort((a, b) => score(b) - score(a));
  const lead = pool[0]; const side = pool.slice(1, 5); const used = new Set([lead, ...side].filter(Boolean).map(a => a.id));
  const grid = arts.filter(a => !used.has(a.id)).slice(0, 9); grid.forEach(a => used.add(a.id));
  const briefs = arts.filter(a => !used.has(a.id)).slice(0, 30);
  return `<div class="paper">
    <div class="masthead"><div class="t">${esc(paper)}</div><div class="m"><span>No. ${G.meta.simNo + 1} · ${D.day(G.cal.last || G.cal.date)} ${D.fmt(G.cal.last || G.cal.date)}</span><span>${esc(G.meta.leagueName)}</span><span>${seasonLabel(G.cal.season)} season</span></div></div>
    <div class="paper-sec">${me ? `<button class="${nat === me.nat && divF === me.divId && sec === "front" ? "on" : ""}" data-a="paperHome" title="My country and my league">⌂ Home</button><span style="width:8px"></span>` : ""}${nats.length > 1 ? nats.map(n => `<button class="${n.id === nat ? "on" : ""}" data-a="paperNat" data-v="${n.id}">${flagSvg(n.id)} ${esc(n.name)}</button>`).join("") + '<span style="width:12px"></span>' : ""}${secs.map(([k, l]) => `<button class="${sec === k ? "on" : ""}" data-a="paperSec" data-v="${k}">${l}</button>`).join("")}
      <select data-c="paperDiv" style="width:auto;margin-left:8px;font-family:var(--serif)"><option value="">All leagues</option>${allDivIds(G.nations[nat]).map(id => `<option value="${id}" ${divF === id ? "selected" : ""}>${esc(G.divisions[id].name)}</option>`).join("")}</select></div>
    ${!lead ? '<div class="empty">No stories yet. The presses start rolling after the first sim.</div>' : `
    <div class="lead"><article><div class="art-tag">${esc(lead.tag)}</div><div class="art-h" data-a="article" data-id="${lead.id}">${esc(lead.h)}</div>${lead.dek ? `<div class="art-dek">${esc(lead.dek)}</div>` : ""}<div class="art-by">By ${esc(lead.by)} · ${D.fmt(lead.d)}</div><div class="art-body" style="margin-top:12px">${articleBody({ ...lead, body: lead.body.slice(0, 3) })}</div><button class="lk small" data-a="article" data-id="${lead.id}">Continue reading</button></article>
      <aside>${side.map(a => `<article style="padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid var(--line-2)"><div class="art-tag">${esc(a.tag)}</div><div class="art-h" style="font-size:19px" data-a="article" data-id="${a.id}">${esc(a.h)}</div><div class="art-ex" style="font-family:var(--serif);font-size:14.5px;color:var(--ink-2);margin-top:4px">${esc(excerpt(a))}</div></article>`).join("")}</aside></div>
    <div class="paper-grid">${grid.map(a => `<article class="art"><div class="art-tag">${esc(a.tag)}</div><div class="art-h" data-a="article" data-id="${a.id}">${esc(a.h)}</div><div class="art-ex">${esc(excerpt(a))}</div><div class="art-by">${D.fmtShort(a.d)}</div></article>`).join("")}</div>
    ${briefs.length ? `<h3 style="font-family:var(--serif);font-size:20px;margin:24px 0 6px">In brief</h3>${briefs.map(a => `<div class="brief" data-a="article" data-id="${a.id}"><span class="d">${D.fmtShort(a.d)}</span>${esc(a.h)}</div>`).join("")}` : ""}`}
  </div>`;
};
A.homeDiv = d => { App.filters[d.k] = viewerClub().divId; App.filters.resRound = null; rerender(); };
A.paperHome = () => { const me = viewerClub(); App.filters.paperNat = me.nat; App.filters.paperDiv = me.divId; App.filters.paperSec = "front"; rerender(); };
A.paperNat = d => { App.filters.paperNat = d.v; rerender(); };
A.paperSec = d => { App.filters.paperSec = d.v; rerender(); };
C.paperDiv = el => { App.filters.paperDiv = el.value; rerender(); };
function articleDivs(a) { const out = []; if (a.div) out.push(a.div); for (const id of a.clubs || []) { const c = G.clubs[id]; if (c) out.push(c.divId); } return out; }

/* ---------- Standings ---------- */
function divPicker(key, cur) {
  let h = `<select data-c="divPick" data-k="${key}" style="width:auto">`;
  for (const n of Object.values(G.nations)) { h += `<optgroup label="${esc(n.name)}">`; allTiers(n).forEach(t => t.divisions.forEach(id => { h += `<option value="${id}" ${id === cur ? "selected" : ""}>${esc(G.divisions[id].name)}</option>`; })); h += `</optgroup>`; }
  return h + `</select>`;
}
C.divPick = el => { App.filters[el.dataset.k] = el.value; rerender(); };
VIEWS.standings = () => {
  const me = viewerClub(); const divId = App.filters.stDiv || (me ? me.divId : Object.keys(G.divisions)[0]);
  const d = G.divisions[divId]; const nat = G.nations[d.nat]; const tier = tierOf(d);
  const t = standingsCached(divId); const up = d.tier > 0 ? tier.promo : 0; const n = t.length; const down = tiersFor(d)[d.tier + 1] ? Math.round(tier.releg / tier.divisions.length) : d.g === "f" ? 0 : deepFullDown(d.nat, d.id);
  const ps = Object.values(G.players).filter(p => p.clubId && G.clubs[p.clubId].divId === divId);
  const top = (fn, k) => ps.filter(p => fn(p) > 0).sort((a, b) => fn(b) - fn(a)).slice(0, 8);
  const statList = (title, list, fn, fmt) => `<section class="panel"><div class="panel-h"><h3>${title}</h3></div><div class="list small">${list.map((p, i) => `<div class="li"><span><span class="muted num" style="display:inline-block;width:18px">${i + 1}</span>${plink(p)} <span class="muted tiny">${esc(G.clubs[p.clubId].short)}</span></span><b class="num">${fmt ? fmt(fn(p)) : fn(p)}</b></div>`).join("") || '<div class="empty">No data yet.</div>'}</div></section>`;
  return `<div class="page-h"><div><h1>${esc(d.name)}</h1><div class="sub">${esc(nat.name)} · tier ${d.tier + 1} · ${n} clubs${up ? ` · top ${up} promoted` : ""}${down ? ` · bottom ${down} relegated` : ""}</div></div><div class="row">${me && me.divId !== divId ? `<button class="btn" data-a="homeDiv" data-k="stDiv">⌂ My league</button>` : ""}${divPicker("stDiv", divId)}</div></div>
  <div class="cols c21"><section class="panel">${table("st", [{ k: "pos", t: "#", cls: "num", f: r => r.pos }, { k: "c", t: "Club", f: r => `${clink(r.id)}${G.clubs[r.id].human ? ' <span class="badge info">GM</span>' : ""}` }, { k: "p", t: "P", cls: "num", f: r => r.p }, { k: "w", t: "W", cls: "num", f: r => r.w }, { k: "d", t: "D", cls: "num", f: r => r.d }, { k: "l", t: "L", cls: "num", f: r => r.l }, { k: "gf", t: "GF", cls: "num", f: r => r.gf }, { k: "ga", t: "GA", cls: "num", f: r => r.ga }, { k: "gd", t: "GD", cls: "num", f: r => (r.gd > 0 ? "+" : "") + r.gd }, { k: "pts", t: "Pts", cls: "num", f: r => `<b>${r.pts}</b>` }, { k: "f", t: "Form", f: r => formDots(r.form) }], t, { rowCls: r => (me && r.id === me.id ? "me " : "") + (r.pos <= up ? "zu" : r.pos > n - down - poExtraReleg(d) ? "zd" : poZone(d, r) ? "zp" : "") + (r.grp && t[r.pos - 2] && t[r.pos - 2].grp !== r.grp ? " r-gap" : "") })}
    ${up || down ? `<div class="row tiny muted" style="margin-top:8px">${up ? `<span><span class="swatch" style="background:var(--good)"></span> Promotion</span>` : ""}${down ? `<span><span class="swatch" style="background:var(--bad)"></span> Relegation</span>` : ""}${poCfg(d) || poOfUpper(d) ? `<span><span class="swatch" style="background:var(--info)"></span> Play-offs</span>` : ""}</div>` : ""}
    ${fmtNote(d)}</section>
    ${fmtPanels(d)}
    <div class="stack">${statList("Top scorers", top(p => p.st.L.g), p => p.st.L.g)}${statList("Assists", top(p => p.st.L.a), p => p.st.L.a)}${statList("Average rating (8+ games)", ps.filter(p => p.st.L.ap >= 8).sort((a, b) => b.st.L.rs / (b.st.L.ap + b.st.L.sb) - a.st.L.rs / (a.st.L.ap + a.st.L.sb)).slice(0, 8), p => p.st.L.rs / (p.st.L.ap + p.st.L.sb), v => v.toFixed(2))}</div></div>`;
};

/* ---------- Results ---------- */
function contView(me, mode) {
  const comps = Object.values(G.cont || {}); if (!comps.length) return `<div class="page-h"><div><h1>Continental competitions</h1></div>${btnGroup("rm", resModes(), mode, "resMode")}</div><div class="empty">No continental competitions this season. They depend on the year (the first European Cup was 1955/56) and can be switched off in Editors → Rules.</div>`;
  const mine = me && comps.find(c => c.teams.includes(me.id));
  const key = App.filters.contKey && G.cont[App.filters.contKey] ? App.filters.contKey : (mine || comps[0]).key; const comp = G.cont[key];
  const fx = G.fixtures.filter(f => f.comp === "E" && f.cc === key);
  let body = "";
  if (comp.groups) body += `<div class="cols c2">${comp.groups.map((g, gi) => `<section class="panel"><div class="panel-h"><h3>Group ${"ABCDEFGH"[gi]}</h3></div>${table("cg" + gi, [{ k: "pos", t: "#", cls: "num", f: r => r.pos }, { k: "c", t: "Club", f: r => clink(r.id) }, { k: "p", t: "P", cls: "num", f: r => r.p }, { k: "w", t: "W", cls: "num", f: r => r.w }, { k: "d", t: "D", cls: "num", f: r => r.d }, { k: "l", t: "L", cls: "num", f: r => r.l }, { k: "gd", t: "GD", cls: "num", f: r => (r.gd > 0 ? "+" : "") + r.gd }, { k: "pts", t: "Pts", cls: "num", f: r => `<b>${r.pts}</b>` }], contGroupTable(comp, gi), { compact: true, rowCls: r => (me && r.id === me.id ? "r-xi " : "") + (r.pos <= 2 ? "" : "") })}
      <div class="list small" style="margin-top:8px">${fx.filter(f => f.group === gi).map(f => `<div class="li">${fixtureLine(f)}</div>`).join("")}</div></section>`).join("")}</div>`;
  body = comp.rounds.slice().reverse().map(rd => `<section class="panel"><div class="panel-h"><h3>${esc(rd.name)}</h3></div><div class="list">${rd.ties.map(t => { const fs = t.f.map(id => G.fixtures.find(f => f.id === id)).filter(Boolean); const agg = fs.length === 2 && fs[1].played ? ` <span class="tiny muted">agg ${fs[0].res.hg + fs[1].res.ag}–${fs[0].res.ag + fs[1].res.hg}</span>` : ""; return `<div class="li" style="flex-direction:column;align-items:stretch">${fs.map(f => fixtureLine(f)).join("")}${t.w ? `<div class="tiny muted" style="text-align:center">${esc(cn(t.w))} go through${agg}</div>` : ""}</div>`; }).join("")}</div></section>`).join("") + body;
  return `<div class="page-h"><div><h1>${esc(comp.name)}</h1><div class="sub">${seasonLabel(comp.season)} · ${comp.size} clubs${comp.winner ? " · winner: " + esc(comp.winnerName) : ""} · clubs from countries outside this league take part as guests</div></div><div class="row">${btnGroup("rm", resModes(), mode, "resMode")}<select data-c="contKey" style="width:auto">${comps.map(c => `<option value="${c.key}" ${c.key === key ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div></div>${body}`;
}
C.contKey = el => { App.filters.contKey = el.value; rerender(); };
const resModes = () => [["league", "League"], ["cup", "Cup"], ...(G.cont && Object.keys(G.cont).length ? [["cont", "Continental"]] : [])];
VIEWS.results = () => {
  const me = viewerClub(); const mode = App.filters.resMode || "league";
  if (mode === "cont") return contView(me, mode);
  if (mode === "cup") {
    const nat = App.filters.cupNat || (me ? me.nat + (gOf(me) === "f" ? "-f" : "") : Object.keys(G.nations)[0]); const cup = G.cups[nat];
    return `<div class="page-h"><div><h1>${cup ? esc(cup.name) : "Cup"}</h1><div class="sub">${cup && cup.winner ? "Winner: " + esc(cn(cup.winner)) : "Knockout · single match · extra time and penalties"}</div></div><div class="row">${btnGroup("rm", resModes(), mode, "resMode")}<select data-c="natFilter" data-k="cupNat" style="width:auto">${Object.keys(G.cups).filter(k => G.cups[k]).map(k => `<option value="${k}" ${k === nat ? "selected" : ""}>${esc(G.cups[k].name)}</option>`).join("")}</select></div></div>
    ${cup ? cup.rounds.slice().reverse().map(rd => `<section class="panel"><div class="panel-h"><h3>${esc(rd.name)}</h3><span class="small muted">${D.day(rd.date)} ${D.fmt(rd.date)}</span></div><div class="list">${rd.fixtures.map(id => G.fixtures.find(f => f.id === id)).filter(Boolean).map(f => `<div class="li">${fixtureLine(f)}</div>`).join("")}</div></section>`).join("") + (cup.byes.length && cup.round === 0 ? `<p class="small muted">Byes into round 2: ${cup.byes.map(id => esc(cn(id))).join(", ")}.</p>` : "") : '<div class="empty">No cup this season.</div>'}`;
  }
  const divId = App.filters.resDiv || (me ? me.divId : Object.keys(G.divisions)[0]);
  const fx = G.fixtures.filter(f => f.comp === "L" && f.div === divId);
  const rounds = Math.max(1, ...fx.map(f => f.round));
  const lastPlayed = Math.max(1, ...fx.filter(f => f.played).map(f => f.round), 1);
  const r = clamp(App.filters.resRound || lastPlayed, 1, rounds);
  const list = fx.filter(f => f.round === r);
  return `<div class="page-h"><div><h1>Results & fixtures</h1><div class="sub">${esc(G.divisions[divId].name)} · matchday ${r} of ${rounds}${list[0] ? " · " + D.day(list[0].date) + " " + D.fmt(list[0].date) : ""}</div></div><div class="row">${me && me.divId !== divId ? `<button class="btn" data-a="homeDiv" data-k="resDiv">⌂ My league</button>` : ""}${btnGroup("rm", resModes(), mode, "resMode")}${divPicker("resDiv", divId)}</div></div>
  <section class="panel"><div class="between" style="margin-bottom:10px"><button class="btn sm" data-a="resRound" data-v="${r - 1}" ${r <= 1 ? "disabled" : ""}>Previous</button><b>${list[0] && list[0].rname ? esc(list[0].rname.split(",")[0]) : "Matchday " + r}</b><button class="btn sm" data-a="resRound" data-v="${r + 1}" ${r >= rounds ? "disabled" : ""}>Next</button></div>
    <div class="list">${list.map(f => `<div class="li">${fixtureLine(f)}</div>`).join("")}</div></section>`;
};
function fixtureLine(f) { const me = App.clubId; return `<div class="fx" style="width:100%"><div class="h">${clink(f.h)}</div>${f.played ? `<button class="score num ${me && (f.h === me || f.a === me) ? "res-" + (f.res.winner === me ? "W" : f.res.winner ? "L" : "D") : ""}" data-a="match" data-id="${f.id}" style="cursor:pointer;font-size:17px">${f.res.hg}–${f.res.ag}${f.res.pens ? `<span class="tiny muted"> p${f.res.pens[0]}–${f.res.pens[1]}</span>` : ""}</button>` : `<span class="score num" style="font-size:14px;color:var(--ink-3)">${D.fmtShort(f.date)}</span>`}<div class="a">${clink(f.a)}</div></div>`; }
A.resMode = d => { App.filters.resMode = d.v; rerender(); };
A.resRound = d => { App.filters.resRound = +d.v; rerender(); };

/* ---------- Clubs ---------- */
VIEWS.clubs = () => {
  const nat = App.filters.clubNat || (viewerClub() ? viewerClub().nat : Object.keys(G.nations)[0]); const n = G.nations[nat];
  return `<div class="page-h"><div><h1>Clubs</h1><div class="sub">${esc(n.name)} · ${allTiers(n).reduce((s, t) => s + t.divisions.reduce((a, id) => a + G.divisions[id].clubIds.length, 0), 0)} clubs</div></div>${natSelect("clubNat", nat)}</div>
  ${allTiers(n).map(t => t.divisions.map(id => { const d = G.divisions[id]; const t2 = standingsCached(id); return `<section class="panel"><div class="panel-h"><h3>${esc(d.name)}</h3></div>${table("cl-" + id, [{ k: "c", t: "Club", f: c => `${clink(c)}${c.human ? ` <span class="badge info">GM ${esc(G.gms[c.human] ? G.gms[c.human].name : "")}</span>` : ""}`, s: c => c.name, asc: 1 }, { k: "city", t: "City", f: c => esc(c.city), s: c => c.city, asc: 1 }, { k: "rep", t: "Reputation", cls: "num", f: c => Math.round(c.rep), s: c => c.rep }, { k: "str", t: "Squad", cls: "num", f: c => Math.round(squadStrength(c.id)), s: c => squadStrength(c.id) }, { k: "fans", t: "Fans", cls: "num", f: c => c.fans.toLocaleString("en-GB"), s: c => c.fans }, { k: "cap", t: "Stadium", cls: "num", f: c => capacityOf(G.stadiums[c.stadiumId]).toLocaleString("en-GB"), s: c => capacityOf(G.stadiums[c.stadiumId]) }, { k: "pos", t: "Pos", cls: "num", f: c => { const r = t2.find(x => x.id === c.id); return r && r.p ? r.pos : "–"; }, s: c => { const r = t2.find(x => x.id === c.id); return r ? -r.pos : 0; } }, { k: "coach", t: "Coach", f: c => slink(headCoach(c)) }], d.clubIds.map(x => G.clubs[x]), { compact: true, sort: { k: "rep", dir: -1 } })}</section>`; }).join("")).join("")}`;
};
A.club = d => { CLUB_ID = d.id; App.tabs.cw = App.tabs.cw || "overview"; showModal(clubWindow); };
let CLUB_ID = null;
function clubWindow() {
  const c = G.clubs[CLUB_ID]; if (!c) return null; const st = G.stadiums[c.stadiumId]; const hc = headCoach(c);
  const tab = App.tabs.cw || "overview"; const t = standingsCached(c.divId).find(r => r.id === c.id);
  let body = "";
  if (tab === "overview") {
    const legends = Object.values(G.retired).filter(r => r.legend === c.id);
    body = `<div class="row" style="gap:14px;margin-bottom:10px">${kitSvg(kitsOf(c).home, 64, shirtSponsorName(c))}${kitSvg(kitsOf(c).away, 64, shirtSponsorName(c))}<span class="small muted">Home and away kits${kitSupplierName(c) ? " · made by " + esc(kitSupplierName(c)) : ""}</span></div><div class="cols c2"><div><dl class="kv"><dt>League</dt><dd>${esc(divOf(c).name)}${t && t.p ? ", " + ord(t.pos) : ""}</dd><dt>City</dt><dd>${esc(c.city)} (${esc(c.group)})</dd><dt>Founded</dt><dd>${c.founded}</dd><dt>Stadium</dt><dd>${esc(st.name)}, ${capacityOf(st).toLocaleString("en-GB")}</dd><dt>Reputation</dt><dd>${Math.round(c.rep)}</dd><dt>Fan base</dt><dd>${c.fans.toLocaleString("en-GB")}</dd><dt>General manager</dt><dd>${c.human ? esc(G.gms[c.human] ? G.gms[c.human].name : "Human") : "Computer"}</dd><dt>Head coach</dt><dd>${slink(hc)}</dd>${isComm() || c.id === App.clubId ? `<dt>Bank balance</dt><dd>${moneyAt(c.cash, c.nat)}</dd><dt>Board / fans</dt><dd>${Math.round(c.board)} / ${Math.round(c.mood)}</dd>` : ""}</dl></div>
      <div><h3 style="margin-bottom:6px">Honours</h3>${c.trophies.length ? c.trophies.slice().reverse().map(x => `<div class="small">${seasonLabel(x.s)} — ${esc(x.name)}</div>`).join("") : '<div class="small muted">None in this league\'s history yet.</div>'}
      ${legends.length ? `<h3 style="margin:14px 0 6px">Club legends</h3>${legends.map(r => `<div class="small">${plink(r)} — ${r.apps} apps, ${r.goals} goals${r.coachId && G.staff[r.coachId] ? ` · now ${esc(G.staff[r.coachId].role.toLowerCase())}` : ""}</div>`).join("")}` : ""}</div></div>`;
  } else if (tab === "squad") {
    const ps = clubPlayers(c.id, "first").sort((a, b) => POSITIONS.indexOf(a.pos) - POSITIONS.indexOf(b.pos) || b.ovr - a.ovr);
    body = table("cw-sq", [{ k: "n", t: "Player", f: p => `${plink(p)} ${statusBadge(p)}`, s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos), s: p => POSITIONS.indexOf(p.pos), asc: 1 }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p) }, { k: "nat", t: "", f: p => flag(p.nat) }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrCell(p), s: p => seenOvr(p) }, { k: "pot", t: "Potential", f: p => potCell(p), s: p => seenPot(p) }, { k: "v", t: "Value", cls: "num", f: p => moneyAt(p.value, c.nat), s: p => p.value }, { k: "u", t: "Contract", cls: "num", f: p => p.con ? p.con.until : "", s: p => p.con ? p.con.until : 0 }], ps, { modal: true });
  } else if (tab === "fixtures") {
    body = `<div class="list">${clubFixtures(c.id).filter(f => f.comp !== "F").map(f => `<div class="li"><span class="small muted" style="min-width:70px">${D.fmtShort(f.date)}</span>${fixtureLine(f)}</div>`).join("")}</div>`;
  } else if (tab === "history") {
    body = c.hist.filter(h => h.pos).length ? `<table class="t compact"><thead><tr><th>Season</th><th>Division</th><th class="num">Pos</th><th class="num">Pts</th></tr></thead><tbody>${c.hist.filter(h => h.pos).slice().reverse().map(h => `<tr><td>${seasonLabel(h.s)}</td><td>${esc(h.div)}</td><td class="num">${h.pos}</td><td class="num">${h.pts}</td></tr>`).join("")}</tbody></table>` : '<div class="empty">History starts after the first completed season.</div>';
  }
  return { title: `<div class="row">${crest(c, 44)}<div><h2 style="font-size:22px">${esc(c.name)}</h2><div class="small muted">${esc(divOf(c).name)} · ${esc(natOf(c).name)}</div></div></div>`, size: "wide", body: tabs("cw", [["overview", "Overview"], ["squad", "Squad"], ["fixtures", "Fixtures"], ["history", "History"]], "overview", true) + body, foot: isComm() && !prestigeLocked() ? `<button class="btn ghost" data-a="editClub" data-id="${c.id}">Edit club</button>` : "" };
}

/* ---------- Players ---------- */
VIEWS.players = () => {
  const me = viewerClub(); const nat = App.filters.plNat || (me ? me.nat : Object.keys(G.nations)[0]);
  const tab = curTab("pl", "g"); const q = App.filters.plQ || "";
  const plG = App.filters.plG || gOf(me) || "m";
  let ps = Object.values(G.players).filter(p => p.clubId && G.clubs[p.clubId].nat === nat && (p.squad === "first") && gOf(p) === plG);
  if (q) ps = Object.values(G.players).filter(p => stripAccents(pname(p).toLowerCase()).includes(stripAccents(q.toLowerCase())));
  const defs = { g: ["Goals", p => p.st.L.g + p.st.C.g], a: ["Assists", p => p.st.L.a + p.st.C.a], r: ["Average rating", p => (p.st.L.ap + p.st.C.ap) >= 8 ? avgRating(p) : 0], cs: ["Clean sheets", p => p.st.L.cs + p.st.C.cs], v: ["Market value", p => p.value], y: ["Best under-21s", p => age(p) <= 21 ? seenOvr(p) * 100 + seenPot(p) : 0] };
  const [label, fn] = defs[tab];
  const list = q ? ps.slice(0, 80) : ps.filter(p => fn(p) > 0).sort((a, b) => fn(b) - fn(a)).slice(0, 50);
  return `<div class="page-h"><div><h1>Players</h1><div class="sub">League leaders and player search</div></div><div class="row"><input type="text" placeholder="Search any player…" value="${esc(q)}" data-c="plQ" style="width:220px">${natSelect("plNat", nat)}${G.settings.women ? btnGroup("plG", [["m", "Men"], ["f", "Women"]], plG, "plG") : ""}</div></div>
  ${q ? "" : tabs("pl", Object.entries(defs).map(([k, [l]]) => [k, l]), "g")}
  <section class="panel">${table("pl", [{ k: "i", t: "#", cls: "num", f: p => list.indexOf(p) + 1 }, { k: "n", t: "Player", f: p => plink(p), s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p) }, { k: "c", t: "Club", f: p => clink(p.clubId), s: p => cn(p.clubId) }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrCell(p), s: p => seenOvr(p) }, { k: "ap", t: "Apps", cls: "num", f: p => p.st.L.ap + p.st.C.ap }, { k: "x", t: q ? "Value" : label, cls: "num", f: p => q ? fmtMoney(p.value) : tab === "r" ? fn(p).toFixed(2) : tab === "v" ? fmtMoney(fn(p)) : tab === "y" ? potCell(p) : fn(p) }], list, { empty: "No players found." })}</section>`;
};
A.plG = d => { App.filters.plG = d.v; rerender(); };
C.plQ = el => { App.filters.plQ = el.value; rerender(); };

/* ---------- History ---------- */
VIEWS.history = () => {
  const seasons = G.history.seasons;
  const legends = Object.values(G.retired).filter(r => r.legend || r.peak >= 80).sort((a, b) => b.apps - a.apps).slice(0, 30);
  return `<div class="page-h"><div><h1>League history</h1><div class="sub">${esc(G.meta.leagueName)} · founded ${seasonLabel(G.meta.startYear)}</div></div></div>
  ${seasons.length ? seasons.map(s => { const aw = Object.entries(s.awards || {}); return `<section class="panel"><div class="panel-h"><h2>${seasonLabel(s.season)}</h2></div><div class="cols c2"><div><h3 style="margin-bottom:6px">Champions</h3>${Object.values(s.divisions).sort((a, b) => a.nat.localeCompare(b.nat) || a.tier - b.tier).map(d => `<div class="li small"><span class="ink2">${esc(d.name)}</span><span>${clink(d.rows[0].id)} <span class="muted num">${d.rows[0].pts} pts</span></span></div>`).join("")}${Object.values(s.cups || {}).map(cu => `<div class="li small"><span class="ink2">${esc(cu.name)}</span><span>${clink(cu.winner)}</span></div>`).join("")}${Object.values(s.cont || {}).map(cu => `<div class="li small"><span class="ink2">${esc(cu.name)}</span><span>${cu.winner && G.clubs[cu.winner] ? clink(cu.winner) : esc(cu.wn)}</span></div>`).join("")}</div>
    <div><h3 style="margin-bottom:6px">Awards</h3>${aw.map(([did, a]) => `<div class="small" style="margin-bottom:6px"><b>${esc(s.divisions[did] ? s.divisions[did].name : "")}</b><br>${a.best && player(a.best) ? "Player of the Season: " + plink(player(a.best)) + "<br>" : ""}${a.scorer && player(a.scorer) ? "Top scorer: " + plink(player(a.scorer)) + ` (${a.goals})<br>` : ""}${a.young && player(a.young) ? "Young player: " + plink(player(a.young)) + "<br>" : ""}${a.coach && G.staff[a.coach] ? "Coach: " + slink(G.staff[a.coach]) : ""}</div>`).join("") || '<div class="small muted">—</div>'}</div></div></section>`; }).join("") : '<div class="panel empty">The first chapter is still being written. Complete a season to fill this page.</div>'}
  ${legends.length ? `<section class="panel"><div class="panel-h"><h2>Hall of fame</h2></div>${table("hof", [{ k: "n", t: "Player", f: r => plink(r) }, { k: "pos", t: "Pos", f: r => posChip(r.pos) }, { k: "c", t: "Club", f: r => r.legend ? clink(r.legend) : "" }, { k: "ap", t: "Apps", cls: "num", f: r => r.apps, s: r => r.apps }, { k: "g", t: "Goals", cls: "num", f: r => r.goals, s: r => r.goals }, { k: "pk", t: "Peak", cls: "num", f: r => r.peak, s: r => r.peak }, { k: "now", t: "Now", f: r => r.coachId && G.staff[r.coachId] ? esc(G.staff[r.coachId].role) : (r.sons && r.sons.length ? plural(r.sons.length, "son") + " in the game" : "") }], legends)}</section>` : ""}`;
};

/* ---------- International football ---------- */
VIEWS.intl = () => {
  if (!intlOn()) return `<div class="page-h"><div><h1>International football</h1></div></div><div class="empty">National teams are switched off. The commissioner can enable them under Editors → Rules.</div>`;
  const me = viewerClub(); const nt = Object.values(G.ntc || {}).sort((a, b) => b.elo - a.elo);
  const tours = Object.values(G.intl || {});
  const mine = me ? clubPlayers(me.id).filter(p => p.caps || Object.values(G.ntc || {}).some(n => n.players.includes(p.id))).sort((a, b) => (b.caps || 0) - (a.caps || 0)) : [];
  const recent = G.fixtures.filter(f => f.comp === "N" && f.played).slice(-16).reverse();
  const nextF = G.fixtures.filter(f => f.comp === "N" && !f.played).slice(0, 1)[0];
  const tourHtml = t => `<section class="panel"><div class="panel-h"><h2>${esc(t.name)}</h2><span class="small muted">${NATIONALITIES[t.host] ? "Hosts: " + esc(NATIONALITIES[t.host].name) + " · " : ""}${t.winner ? "Winners: " + esc(NATIONALITIES[t.winner].name) : D.fmt(t.cal.groups[0]) + " – " + D.fmt(t.cal.ko[t.cal.ko.length - 1])}</span></div>
    ${t.rounds.slice().reverse().map(rd => `<h3 style="margin:8px 0 6px">${esc(rd.name)}</h3><div class="list">${rd.f.map(id => G.fixtures.find(f => f.id === id)).filter(Boolean).map(f => `<div class="li">${fixtureLine(f)}</div>`).join("")}</div>`).join("")}
    <div class="cols c2" style="margin-top:8px">${t.groups.map((g, gi) => `<div><h3 style="margin:8px 0 4px">Group ${"ABCDEFGH"[gi]}</h3>${table("ig" + t.key + gi, [{ k: "pos", t: "#", cls: "num", f: r => r.pos }, { k: "n", t: "Nation", f: r => `${flagSvg(r.id)} ${esc(NATIONALITIES[r.id].name)}` }, { k: "p", t: "P", cls: "num", f: r => r.p }, { k: "gd", t: "GD", cls: "num", f: r => (r.gd > 0 ? "+" : "") + r.gd }, { k: "pts", t: "Pts", cls: "num", f: r => `<b>${r.pts}</b>` }], intlGroupTable(t, gi), { compact: true })}</div>`).join("")}</div></section>`;
  return `<div class="page-h"><div><h1>International football</h1><div class="sub">National teams are picked from the best players of each country — including yours. (Men's national teams; women's internationals are not simulated yet.) International dates: September, October, November and March${nextF ? ` · next: ${D.fmt(nextF.date)}` : ""}.</div></div></div>
  ${tours.map(tourHtml).join("")}
  <div class="cols c21">
    <section class="panel"><div class="panel-h"><h3>Recent internationals</h3></div>${recent.length ? `<div class="list">${recent.map(f => `<div class="li">${fixtureLine(f)}<span class="tiny muted" style="min-width:90px;text-align:right">${esc(f.rname)}</span></div>`).join("")}</div>` : '<div class="empty">No internationals played yet this season.</div>'}</section>
    <div class="stack">
      <section class="panel"><div class="panel-h"><h3>World ranking</h3></div>${table("ntr", [{ k: "i", t: "#", cls: "num", f: n => nt.indexOf(n) + 1 }, { k: "n", t: "Nation", f: n => `${flagSvg(n.nat)} ${esc(n.name)}` }, { k: "e", t: "Points", cls: "num", f: n => Math.round(n.elo) }], nt.slice(0, 20), { compact: true })}</section>
      ${me ? `<section class="panel"><div class="panel-h"><h3>Our internationals</h3></div>${table("ourint", [{ k: "n", t: "Player", f: p => plink(p) + (Object.values(G.ntc || {}).some(n => n.players.includes(p.id)) ? ' <span class="badge acc">In squad</span>' : "") }, { k: "c", t: "Country", f: p => flag(p.nat) }, { k: "ca", t: "Caps", cls: "num", f: p => p.caps || 0 }, { k: "g", t: "Goals", cls: "num", f: p => p.intG || 0 }], mine, { compact: true, empty: "None of our players has been capped." })}</section>` : ""}
      ${(G.history.intl || []).length ? `<section class="panel"><div class="panel-h"><h3>Tournament winners</h3></div><div class="list small">${G.history.intl.slice(0, 16).map(h => `<div class="li"><span class="ink2">${esc(h.name)}</span><span>${flagSvg(h.winner)} ${esc(NATIONALITIES[h.winner].name)}</span></div>`).join("")}</div></section>` : ""}
    </div></div>`;
};

/* ---------- season formats on the standings page ---------- */
function poOfUpper(d) { const below = tiersFor(d)[d.tier + 1]; if (!below || below.divisions.length !== 1) return null; const ld = G.divisions[below.divisions[0]]; const po = poCfg(ld); return po && po.upper ? po : null; }
function poZone(d, r) {
  const t = standingsCached(d.id); const n = t.length; const tier = tierOf(d);
  const po = poCfg(d); if (po) { const up = tier.promo; if (r.pos > up && r.pos <= up + po.spots) return true; }
  if (poOfUpper(d)) { const down = Math.round(tier.releg / tier.divisions.length); if (r.pos === n - down) return true; }
  return false;
}
function fmtNote(d) {
  const f = fmtOf(d); const bits = []; const s = splitCfg(d); const po = poCfg(d);
  if ((f.rr || 2) !== 2) bits.push(`${f.rr === 1 ? "Single" : f.rr === 3 ? "Triple" : "Quadruple"} round robin.`);
  if (s) bits.push(`After the regular season the top ${s.top} play a championship group${s.half ? " with halved points" : ""}${s.bot ? `, the bottom ${s.bot} a relegation group` : ""}.`);
  if (f.periods) bits.push(`The season is split into ${f.periods} periods; period winners qualify for the play-offs.`);
  if (po) bits.push(po.type === "promo" ? `Places ${tierOf(d).promo + 1}–${tierOf(d).promo + po.spots} play off for one more promotion place.` : po.type === "releg" ? `Place ${tierOf(d).promo + 1} meets the team just above the drop zone of the league above in a two-legged play-off.` : `Play-offs for promotion${po.upper ? ", with a team from the league above" : ""}.`);
  if (poOfUpper(d)) bits.push(`The team just above the drop zone has to defend its place in a play-off against a team from the league below.`);
  return bits.length ? `<p class="small ink2" style="margin:10px 0 0">${bits.join(" ")}</p>` : "";
}
function fmtPanels(d) {
  let out = "";
  const f = fmtOf(d);
  if (f.periods) out += `<section class="panel"><div class="panel-h"><h3>Periods</h3></div><div class="cols c2">${Array.from({ length: f.periods }, (_, k) => { const pt = periodTable(d, k); return `<div><div class="small"><b>Period ${k + 1}</b> <span class="muted">matchdays ${pt.lo}–${pt.hi}</span> ${pt.winner ? `· <span class="good">${esc(cn(pt.winner))}</span>` : ""}</div><div class="list small">${pt.rows.slice(0, 3).map((r, i) => `<div class="li"><span>${i + 1}. ${clink(r.id, { short: 1 })}</span><b class="num">${r.pts}</b></div>`).join("")}</div></div>`; }).join("")}</div></section>`;
  const P = (G.po || {})[d.id] && G.po[d.id].s === G.cal.season ? G.po[d.id] : null;
  const below = tiersFor(d)[d.tier + 1]; const Pb = below && below.divisions.length === 1 && G.po && G.po[below.divisions[0]] && G.po[below.divisions[0]].s === G.cal.season && G.po[below.divisions[0]].upper.length ? G.po[below.divisions[0]] : null;
  for (const X of [P, Pb].filter(Boolean)) out += `<section class="panel"><div class="panel-h"><h3>${X === Pb ? "Relegation play-off" : "Play-offs"}</h3>${X.winner ? `<span class="badge good">${esc(cn(X.winner))}</span>` : ""}</div>${X.rounds.slice().reverse().map(rd => `<div class="small muted" style="margin:8px 0 4px">${esc(rd.name)}</div><div class="list">${rd.ties.map(t => { if (t.bye) return `<div class="li small">${clink(t.h)} <span class="muted">— bye</span></div>`; const fs = t.f.map(id => G.fixtures.find(x => x.id === id)).filter(Boolean); return `<div class="li" style="flex-direction:column;align-items:stretch">${fs.map(x => fixtureLine(x)).join("")}</div>`; }).join("")}</div>`).join("")}</section>`;
  return out;
}

