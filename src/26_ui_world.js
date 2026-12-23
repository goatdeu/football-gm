/* 26 UI WORLD (v18) — vision, dressing room, player talks, press conferences */

/* ---------- club vision ---------- */
function visionPanel(c) {
  if (!c || gOf(c) === "f") return ""; const V = visionOf(c);
  return `<section class="panel"><div class="panel-h"><h3>The board's vision</h3><span class="small muted"><span>until</span> ${seasonLabel(V.from + 2)}</span></div>
    <div class="list">${V.items.map(it => { const s = visionStatus(c, it); const counts = visionCounts(c, it);
      const badge = !counts ? '<span class="badge">GM\'s job</span>' : s.ok === true ? '<span class="badge good">On track</span>' : s.ok === false ? '<span class="badge bad">Off track</span>' : '<span class="badge">Too early</span>';
      return `<div class="li" style="align-items:flex-start"><div><div class="small"><b>${esc(VISIONS[it.k].label)}</b></div><div class="tiny muted">${esc(visionText(it))}</div></div><div style="text-align:right;white-space:nowrap">${badge}<div class="tiny muted num" style="margin-top:3px">${esc(s.show)}</div></div></div>`; }).join("")}</div>
    <p class="tiny muted" style="margin:8px 0 0">The vision runs for three seasons. Living up to it lifts board confidence every week${prestigeOn() ? " and your prestige at the end of the season" : ""}.</p></section>`;
}

/* ---------- dressing room ---------- */
function dressingPanel(c) {
  if (!c) return ""; const dr = dressingRoom(c); const prom = clubPlayers(c.id).filter(p => p.promise && p.promise.cid === c.id);
  const moodTxt = dr.mood >= 65 ? ["good", "Happy"] : dr.mood >= 45 ? ["", "Settled"] : dr.mood >= 30 ? ["warn", "Restless"] : ["bad", "Unhappy"];
  return `<section class="panel"><div class="panel-h"><h3>Dressing room</h3><span class="badge ${moodTxt[0]}">${moodTxt[1]}</span></div>
    <div class="list">${dr.leaders.map((p, i) => `<div class="li"><span class="small">${plink(p)} ${p.id === c.captain ? '<span class="badge acc">Captain</span>' : p.id === c.vice ? '<span class="badge">Vice-captain</span>' : '<span class="tiny muted">Leader</span>'}</span><span style="min-width:110px">${meter(p.morale, 100, p.morale < 35 ? "bad" : p.morale < 55 ? "warn" : "good")}</span></div>`).join("")}
    ${dr.vice && !dr.leaders.includes(dr.vice) ? `<div class="li"><span class="small">${plink(dr.vice)} <span class="badge">Vice-captain</span></span><span style="min-width:110px">${meter(dr.vice.morale, 100)}</span></div>` : ""}</div>
    ${prom.length ? `<h3 style="margin:12px 0 6px">Promises</h3><div class="list">${prom.map(p => `<div class="li"><span class="small">${plink(p)} · ${esc(PROMISE_LABEL[p.promise.t])}</span><span class="tiny muted"><span>by</span> ${D.fmtShort(p.promise.due)}</span></div>`).join("")}</div>` : ""}
    ${dr.broken ? `<p class="small bad" style="margin:8px 0 0">${plural(dr.broken, "broken promise")} — the players haven't forgotten.</p>` : ""}
    <p class="tiny muted" style="margin:8px 0 0">The leaders' mood spreads to the whole squad and counts towards team chemistry. Talk to players from their profile.</p></section>`;
}

/* ---------- player window: talk, captaincy, promise ---------- */
function worldPlayerActs(c, p) {
  if (!c || !myClubActs() || p.clubId !== c.id) return []; const out = [];
  if (p.promise && p.promise.cid === c.id) out.push(`<span class="badge info">Promise: ${esc(PROMISE_LABEL[p.promise.t])} · ${D.fmtShort(p.promise.due)}</span>`);
  if (p.id === c.captain) out.push('<span class="badge acc">Captain</span>'); else if (p.id === c.vice) out.push('<span class="badge">Vice-captain</span>');
  if (p.squad === "first") {
    out.push(canTalk(p) ? `<button class="btn" data-a="talkP" data-id="${p.id}">Talk to him</button>` : `<button class="btn" disabled title="You talked to him recently">Talked recently</button>`);
    if (playerCoaches(c) && p.id !== c.captain) out.push(`<button class="btn ghost" data-a="captainP" data-id="${p.id}">Make captain</button>`);
    if (playerCoaches(c) && p.id !== c.captain && p.id !== c.vice) out.push(`<button class="btn ghost" data-a="captainP" data-id="${p.id}" data-v="1">Make vice-captain</button>`);
  }
  return out;
}
let TALK = null;
A.talkP = d => { TALK = { pid: d.id, res: null }; showModal(talkWindow); };
function talkWindow() {
  const p = G.players[TALK.pid]; const c = viewerClub(); if (!p || !c) return null;
  let opts = talkOptions(c, p); if (roleOf(gmOf(c) || {}) === "gm") opts = opts.filter(o => o[0] !== "playtime");
  const st = p.con ? STATUS_LABEL[p.con.status] : "";
  return { title: `<h2>Talk to ${esc(pname(p))}</h2>`, sub: `<span>Morale</span> ${Math.round(p.morale)} · <span>Form</span> ${round1(p.form || 6.5)}${st ? " · " + esc(st) : ""}${p.wantsOut ? ' · <span class="bad">wants to leave</span>' : ""}`, size: "narrow",
    body: TALK.res ? `<div class="note ${TALK.res.ok ? "good" : "bad"}">${esc(TALK.res.msg)}</div><p class="tiny muted" style="margin:10px 0 0">You can talk to him again in a few weeks.</p>`
      : `<p class="small ink2" style="margin-top:0">What do you want to say? Promises lift his mood now, but breaking them hurts him — and the whole dressing room.</p><div class="stack">${opts.map(([k, l]) => `<button class="btn" style="justify-content:flex-start;text-align:left;width:100%;white-space:normal;height:auto;line-height:1.35;padding-top:8px;padding-bottom:8px" data-a="talkDo" data-k="${k}">${esc(l)}</button>`).join("")}</div>`,
    foot: `<div class="sp" style="flex:1"></div><button class="btn" data-a="close">${TALK.res ? "Close" : "Cancel"}</button>` };
}
A.talkDo = d => { const p = G.players[TALK.pid]; const c = viewerClub(); TALK.res = doTalk(c, p, d.k); touch(); refreshModal(); };
A.captainP = d => { const c = viewerClub(); const p = G.players[d.id]; setCaptain(c, p, !!d.v); touch(); toast(d.v ? pname(p) + " is the new vice-captain" : pname(p) + " is the new captain"); refreshModal(); };

/* ---------- press conferences ---------- */
function worldAlerts(c) {
  const out = []; const q = (c.pressQ || []).filter(x => Object.keys(x.done).length < x.qs.length);
  void q; return out;
}
function pressPanel(c) {
  if (!c || !c.human || !myClubActs() || gOf(c) === "f") return "";
  const q = (c.pressQ || []).filter(x => Object.keys(x.done).length < x.qs.length);
  if ((c.pressBy || "me") !== "me") return `<section class="panel"><div class="between"><span class="small ink2">Your assistant handles the press conferences.</span><button class="btn sm" data-a="pressBy" data-v="me">Face the press yourself</button></div></section>`;
  if (!q.length) return "";
  return `<section class="panel" style="border-color:var(--accent)"><div class="panel-h"><h3>Press conference</h3><span class="badge acc">${q.length}</span></div><div class="list">${q.map(x => { const opp = anyClub(x.opp);
    return `<div class="li"><span class="small"><b>${x.kind === "pre" ? "Before the match" : "After the match"}</b> · ${opp ? clink(opp, { size: 16 }) : ""}</span><button class="btn sm pri" data-a="pressGo" data-id="${x.id}">Face the press</button></div>`; }).join("")}</div>
    <p class="tiny muted" style="margin:8px 0 0">Your answers affect the players, the board and the fans. Skip it and your assistant goes instead.</p></section>`;
}
let PRESS = null;
A.pressGo = d => { PRESS = { id: d.id }; showModal(pressWindow); };
A.pressBy = d => { const c = viewerClub(); c.pressBy = d.v; if (d.v !== "me") c.pressQ = []; touch(); closeModal(); rerender(); toast(d.v === "me" ? "You face the press again" : "Your assistant takes over the press conferences"); };
function pressWindow() {
  const c = viewerClub(); const P = c && (c.pressQ || []).find(x => x.id === PRESS.id); if (!P) return null; const opp = anyClub(P.opp);
  const q = P.qs.find(x => !(x.id in P.done)); const done = P.qs.filter(x => x.id in P.done);
  return { title: `<h2>Press conference</h2>`, sub: `${P.kind === "pre" ? "Before the match against" : "After the match against"} ${esc(opp ? opp.name : "")}`, size: "narrow",
    body: `${done.map(x => { const a = x.opts.find(o => o[0] === P.done[x.id]); return `<div style="margin-bottom:10px"><div class="tiny muted">${esc(x.q)}</div><div class="small"><span class="qt">${esc(a ? a[1] : "")}</span></div></div>`; }).join("")}
      ${q ? `<div class="note info small" style="margin-bottom:10px"><b>${esc(q.q)}</b></div><div class="stack">${q.opts.map(([k, l]) => `<button class="btn" style="justify-content:flex-start;text-align:left;width:100%;white-space:normal;height:auto;line-height:1.35;padding-top:8px;padding-bottom:8px" data-a="pressA" data-q="${q.id}" data-k="${k}"><span class="qt">${esc(l)}</span></button>`).join("")}</div>`
        : `<div class="note good small">Thank you, that's all for today.</div>`}`,
    foot: q ? `<button class="btn ghost" data-a="pressBy" data-v="asst">Let my assistant do these</button><div class="sp" style="flex:1"></div><button class="btn" data-a="close">Leave</button>` : `<div class="sp" style="flex:1"></div><button class="btn pri" data-a="close">Done</button>` };
}
A.pressA = d => { const c = viewerClub(); const P = (c.pressQ || []).find(x => x.id === PRESS.id); if (!P) return; const q = P.qs.find(x => x.id === d.q); if (!q || q.id in P.done) return; pressAnswer(c, P, q, d.k); touch(); refreshModal(); if (!P.qs.some(x => !(x.id in P.done))) rerender(); };

