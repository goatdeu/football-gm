/* 27 UI LIVE (v18) — watch your match, half-time team talk, substitutions */
const liveOn = c => !!c && playerCoaches(c) && PREFS.live !== false && App.role === "solo";
function liveFixtureFor(c) { if (!liveOn(c)) return null; const f = fixtureInSlot(c.id, G.cal.date); return f && !f.played && f.comp !== "F" && f.comp !== "N" ? f : null; }
let LIVE = null;
const LIVE_TALKS = [["calm", "Keep calm — keep doing what you're doing."], ["encourage", "You can do this. Go out and win it!"], ["praise", "Brilliant half. Keep it up!"], ["demand", "That's not good enough. I want more!"], ["none", "Say nothing."]];
const MENTALITY = [[1, "Very defensive"], [2, "Defensive"], [3, "Balanced"], [4, "Attacking"], [5, "Very attacking"]];
function liveMatch(f, c) {
  return new Promise(resolve => {
    const su = fixtureSetup(f); if (!su) { resolve(); return; }
    const paused = simulateMatch(f, su.hs, su.as, { ...su.ctx, pauseAt: 45 });
    const side = f.h === c.id ? "h" : "a";
    LIVE = { f, c, su, paused, side, phase: "first", min: 0, end: 45, res: null, talk: "calm", resolve, timer: null };
    showModal(liveWindow); liveRun(1, 45, () => { LIVE.phase = "ht"; refreshModal(); });
  });
}
function liveRun(from, to, done) {
  clearInterval(LIVE.timer); LIVE.min = from; LIVE.end = to;
  const step = () => { if (!LIVE) return; LIVE.min++; liveTick(); if (LIVE.min >= to) { clearInterval(LIVE.timer); LIVE.timer = null; done(); } };
  LIVE.timer = setInterval(step, PREFS.liveFast ? 35 : 110); liveTick();
}
const liveEv = () => (LIVE.res ? LIVE.res.ev : LIVE.paused.ev).filter(e => e.m <= LIVE.min && e.t !== "np").sort((a, b) => a.m - b.m);
const liveScore = () => { const e = liveEv(); return [e.filter(x => x.t === "g" && x.s === "h").length, e.filter(x => x.t === "g" && x.s === "a").length]; };
function liveEvHtml(e) {
  const p = ntPlayer(e.p); const nm = p ? plink(p, { short: 1 }) : ""; const club = anyClub(e.s === "h" ? LIVE.f.h : LIVE.f.a); const mine = e.s === LIVE.side;
  const lab = { g: "<b>Goal!</b>", y: "<span>Yellow card</span>", r: '<b class="bad">Red card</b>', s: "", i: '<span class="bad">Injury</span>', pm: "<span>Penalty missed</span>", d: "<span>Goal disallowed</span>" }[e.t] || "";
  const extra = e.t === "s" ? ` <span class="good">▲</span> <span class="muted"><span class="bad">▼</span> ${plink(ntPlayer(e.out), { short: 1 })}</span>` : e.t === "g" && e.as ? ` <span class="muted">(${plink(ntPlayer(e.as), { short: 1 })})</span>` : "";
  return `<div class="li" style="${e.t === "g" ? "background:var(--panel-2)" : ""}"><span class="small"><b class="num" style="display:inline-block;width:34px">${e.m}'</b>${lab} ${nm}${extra}</span><span class="tiny ${mine ? "" : "muted"}">${esc(club ? club.short || club.name : "")}</span></div>`;
}
function liveBoard() {
  const H = anyClub(LIVE.f.h), Aw = anyClub(LIVE.f.a); const [hg, ag] = liveScore();
  const m = LIVE.phase === "ht" ? "HT" : LIVE.phase === "ft" ? "FT" : LIVE.min + "'";
  return `<div class="fx" style="margin:0 0 10px"><div class="h">${crest(H, 26)} <b>${esc(H.name)}</b></div><div class="score num" style="font-size:26px;min-width:90px">${hg}–${ag}</div><div class="a"><b>${esc(Aw.name)}</b> ${crest(Aw, 26)}</div></div>
    <div style="text-align:center;margin-bottom:10px"><span class="badge ${LIVE.phase === "ft" ? "" : "acc"} num">${m}</span></div>
    <div class="meter" style="margin-bottom:10px"><i style="width:${Math.min(100, LIVE.min / 90 * 100)}%"></i></div>`;
}
function liveTick() { const b = document.getElementById("live-board"), f = document.getElementById("live-feed"); if (b) b.innerHTML = liveBoard(); if (f) f.innerHTML = liveEv().slice().reverse().map(liveEvHtml).join("") || '<div class="empty small">Kick-off.</div>'; }
function liveStats(sd) { const s = LIVE.paused[sd].st; return { sh: s.sh, sot: s.sot, pos: Math.round(s.possSum / Math.max(1, LIVE.paused.h.st.possSum + LIVE.paused.a.st.possSum) * 100) }; }
function liveHT() {
  const me = LIVE.paused[LIVE.side]; const left = LIVE.paused.maxSubs - me.subs; const on = me.pl.filter(x => x.on); const bench = me.bench;
  const H = liveStats("h"), Aw = liveStats("a");
  const row = (l, a, b) => `<div class="li"><span class="num small" style="width:40px">${a}</span><span class="tiny muted">${l}</span><span class="num small" style="width:40px;text-align:right">${b}</span></div>`;
  const subRow = i => `<div class="cols c2" style="gap:6px;margin-bottom:6px"><select data-livesub="out" data-i="${i}"><option value="">— Off —</option>${on.map(x => `<option value="${x.p.id}">${esc(x.pos)} · ${esc(pname(x.p))} · ${Math.round(x.cond)}%</option>`).join("")}</select>
    <select data-livesub="in" data-i="${i}"><option value="">— On —</option>${bench.map(p => `<option value="${p.id}">${esc(p.pos)} · ${esc(pname(p))} · ${p.ovr}</option>`).join("")}</select></div>`;
  return `<div class="cols c2" style="gap:14px">
    <div><h3 style="margin:0 0 6px">Team talk</h3><div class="stack">${LIVE_TALKS.map(([k, l]) => `<button class="btn ${LIVE.talk === k ? "pri" : ""}" style="justify-content:flex-start;text-align:left;width:100%;white-space:normal;height:auto;line-height:1.35;padding-top:8px;padding-bottom:8px" data-a="liveTalk" data-k="${k}"><span class="qt">${esc(l)}</span></button>`).join("")}</div>
      <h3 style="margin:14px 0 6px">First half</h3><div class="list">${row("Shots", H.sh, Aw.sh)}${row("On target", H.sot, Aw.sot)}${row("Possession", H.pos + "%", Aw.pos + "%")}</div>
      <div class="list" style="margin-top:8px">${liveEv().filter(e => e.t === "g" || e.t === "r" || e.t === "i").map(liveEvHtml).join("")}</div></div>
    <div><h3 style="margin:0 0 6px">Mentality</h3><select id="live-ment">${MENTALITY.map(([v, l]) => `<option value="${v}" ${(me.tac.mentality || 3) === v ? "selected" : ""}>${l}</option>`).join("")}</select>
      <h3 style="margin:14px 0 6px">Substitutions <span class="tiny muted">(${left} <span>left</span>)</span></h3>${left > 0 ? Array.from({ length: Math.min(3, left) }, (_, i) => subRow(i)).join("") : '<p class="small muted">No substitutions left.</p>'}
      <p class="tiny muted">Your assistant still makes tired players' changes later in the half.</p></div></div>`;
}
function liveWindow() {
  if (!LIVE) return null; const ph = LIVE.phase; const comp = compName(LIVE.f);
  let mid = "";
  if (ph === "ht") mid = liveHT();
  else if (ph === "ft") { const fx = LIVE.dec && LIVE.dec.fx; mid = fx != null && LIVE.dec.talk !== "none" ? `<div class="note ${fx > 0 ? "good" : fx < 0 ? "bad" : ""} small" style="margin-bottom:10px">${fx > 0 ? "Your half-time talk fired the players up." : fx < 0 ? "Your half-time talk didn't go down well." : "Your half-time talk made little difference."}</div>` : ""; }
  return { title: `<h2>Live · ${esc(comp)}</h2>`, sub: `<span>${D.fmt(LIVE.f.date)}</span>`, size: ph === "ht" ? "wide" : "",
    body: `<div id="live-board">${liveBoard()}</div>${mid}${ph === "ht" ? "" : `<div class="list" id="live-feed" style="max-height:340px;overflow:auto">${liveEv().slice().reverse().map(liveEvHtml).join("") || '<div class="empty small">Kick-off.</div>'}</div>`}`,
    foot: ph === "ht" ? `<button class="btn ghost" data-a="liveOff">Don't show my matches live</button><div class="sp" style="flex:1"></div><button class="btn pri" data-a="live2nd">Start the second half</button>`
      : ph === "ft" ? `<button class="btn ghost" data-a="liveOff">Don't show my matches live</button><div class="sp" style="flex:1"></div><button class="btn pri" data-a="liveDone">Continue</button>`
      : `<button class="btn ghost" data-a="liveFast">${PREFS.liveFast ? "Normal speed" : "Faster"}</button><div class="sp" style="flex:1"></div><button class="btn" data-a="liveSkip">Skip to ${LIVE.res ? "full time" : "half time"}</button>` };
}
A.liveTalk = d => { LIVE.talk = d.k; document.querySelectorAll('[data-a="liveTalk"]').forEach(b => b.classList.toggle("pri", b.dataset.k === d.k)); };
A.liveFast = () => { PREFS.liveFast = !PREFS.liveFast; savePrefs(); const ph = LIVE.phase; const done = ph === "first" ? () => { LIVE.phase = "ht"; refreshModal(); } : () => { LIVE.phase = "ft"; refreshModal(); }; liveRun(LIVE.min, LIVE.end, done); refreshModal(); };
A.liveSkip = () => { clearInterval(LIVE.timer); LIVE.min = LIVE.end; LIVE.phase = LIVE.res ? "ft" : "ht"; refreshModal(); };
A.live2nd = () => {
  const me = LIVE.paused[LIVE.side]; const subs = []; const used = new Set();
  document.querySelectorAll('[data-livesub="out"]').forEach(o => { const i = document.querySelector(`[data-livesub="in"][data-i="${o.dataset.i}"]`); if (o.value && i && i.value && !used.has(o.value) && !used.has(i.value)) { subs.push({ out: o.value, in: i.value }); used.add(o.value); used.add(i.value); } });
  const [hg, ag] = liveScore(); const diff = LIVE.side === "h" ? hg - ag : ag - hg;
  const xi = me.pl.filter(x => x.on); const morale = xi.reduce((s, x) => s + x.p.morale, 0) / Math.max(1, xi.length);
  const mentEl = document.getElementById("live-ment");
  LIVE.dec = { side: LIVE.side, talk: LIVE.talk, diff, morale, subs, ment: mentEl ? +mentEl.value : null };
  LIVE.res = LIVE.paused.resume(LIVE.dec); LIVE.phase = "second"; refreshModal();
  const last = Math.max(90, ...LIVE.res.ev.map(e => e.m));
  liveRun(45, last, () => { LIVE.phase = "ft"; refreshModal(); });
};
function liveFinish() {
  const L = LIVE; if (!L) return; clearInterval(L.timer);
  if (!L.res) L.res = L.paused.resume(null);
  const fx = L.dec && L.dec.fx; if (fx) for (const x of L.paused[L.side].pl) x.p.morale = clamp(x.p.morale + (fx > 0 ? 2 : -2), 0, 100);
  LIVE_RES.set(L.f.id, { res: L.res, hs: L.su.hs, as: L.su.as, att: L.su.att });
  LIVE = null; closeModal(); L.resolve();
}
A.liveDone = () => liveFinish();
A.liveOff = () => { PREFS.live = false; savePrefs(); toast("Live matches are off. Turn them back on under This sim on the Office page."); if (LIVE && LIVE.phase === "ht") A.live2nd(); liveFinish(); };
A.liveToggle = () => { PREFS.live = PREFS.live === false; savePrefs(); rerender(); toast(PREFS.live ? "Your matches will be shown live" : "Live matches are off"); };
/* closing the window (×, Esc, click outside) simply plays the match out */
function liveIntercept() { if (!LIVE) return false; if (MODAL_FN !== liveWindow) return false; liveFinish(); return true; }

