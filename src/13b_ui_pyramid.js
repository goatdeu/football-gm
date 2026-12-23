/* =====================================================================
   13b AMATEUR PYRAMID — browse the light amateur levels
   ===================================================================== */
VIEWS.pyramid = () => {
  if (!deepOn()) return `<div class="page-h"><div><h1>Amateur pyramid</h1></div></div><section class="panel"><div class="empty">This world has no amateur pyramid. Germany and the Netherlands can get one when you create a new world.</div></section>`;
  const nats = Object.keys(G.deep); const nat = nats.includes(App.filters.pyN) ? App.filters.pyN : nats[0]; const Dp = G.deep[nat];
  const di = App.filters.pyN === nat && Dp.divs[+App.filters.pyD] ? +App.filters.pyD : 0; const div = Dp.divs[di]; const L = Dp.lv[div.l];
  const t = deepTable(Dp, div); const n = t.length;
  const up = div.l === 0 ? (G.divisions[div.fp] ? 1 : 0) : 1;
  const down = div.ch.filter(ci => Dp.divs[ci].c.length).length;
  const chain = []; let p = div.p; while (p >= 0) { chain.unshift(Dp.divs[p]); p = Dp.divs[p].p; }
  const top = Dp.divs[chain.length ? chain[0].i : di]; const fd = G.divisions[top.fp];
  const crumbs = [fd ? `<a href="#" data-a="pyFull" data-id="${fd.id}">${esc(fd.name)}</a>` : ""].concat(chain.map(x => `<a href="#" data-a="pyGo" data-v="${x.i}">${esc(x.n)}</a>`)).filter(Boolean).join(' <span class="muted">›</span> ');
  const sameLevel = Dp.divs.filter(x => x.l === div.l);
  const champ = Dp.hist[0] && Dp.hist[0].champs[di];
  const played = t.reduce((s, r) => s + r.p, 0) / 2;
  return `<div class="page-h"><div><h1>${esc(div.n)}</h1><div class="sub">${flagSvg(nat)} ${esc(G.nations[nat].name)} · tier ${Dp.s + div.l + 1} · ${n} clubs${up ? ` · champion promoted` : ""}${down ? ` · bottom ${down} relegated` : ""}</div></div>
    <div class="row" style="flex-wrap:wrap">${nats.length > 1 ? `<select data-c="pyNat" style="width:auto">${nats.map(k => `<option value="${k}" ${k === nat ? "selected" : ""}>${esc(G.nations[k].name)}</option>`).join("")}</select>` : ""}
    <select data-c="pyLvl" style="width:auto">${Dp.lv.map((x, i) => `<option value="${i}" ${i === div.l ? "selected" : ""}>${Dp.s + i + 1}. ${esc(x.n)} (${Dp.divs.filter(d => d.l === i).length})</option>`).join("")}</select>
    <select data-c="pyDiv" style="width:auto;max-width:280px">${sameLevel.map(x => `<option value="${x.i}" ${x.i === di ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</select></div></div>
    <p class="small muted" style="margin:-4px 0 12px">${crumbs ? "Above: " + crumbs : ""}</p>
    <div class="cols c21"><section class="panel">${table("py", [{ k: "pos", t: "#", cls: "num", f: r => r.pos }, { k: "n", t: "Club", f: r => { const c = Dp.clubs[r.id] || {}; return `<b>${esc(r.n)}</b>${c.dorm ? ' <span class="badge">ex-pro</span>' : ""} ${c.c && !r.n.includes(c.c) ? `<span class="tiny muted">${esc(c.c)}</span>` : ""}`; } }, { k: "p", t: "P", cls: "num", f: r => r.p }, { k: "w", t: "W", cls: "num", f: r => r.w }, { k: "d", t: "D", cls: "num", f: r => r.d }, { k: "l", t: "L", cls: "num", f: r => r.l }, { k: "gf", t: "GF", cls: "num", f: r => r.gf }, { k: "ga", t: "GA", cls: "num", f: r => r.ga }, { k: "gd", t: "GD", cls: "num", f: r => (r.gd > 0 ? "+" : "") + r.gd }, { k: "pts", t: "Pts", cls: "num", f: r => `<b>${r.pts}</b>` }], t, { rowCls: r => r.pos <= up ? "zu" : r.pos > n - down ? "zd" : "" })}
      <div class="row tiny muted" style="margin-top:8px">${up ? `<span><span class="swatch" style="background:var(--good)"></span> Promotion</span>` : ""}${down ? `<span><span class="swatch" style="background:var(--bad)"></span> Relegation</span>` : ""}<span>${played ? `${Math.round(played)} matches played` : "Season not started"}</span></div></section>
    <div class="stack"><section class="panel"><div class="panel-h"><h3>About the amateur levels</h3></div><p class="small ink2" style="margin:0">Clubs down here are simulated lightly: results, tables, promotion and relegation — no squads. Champions of the top amateur level join the full game (they get a squad, staff and finances); clubs relegated from the lowest full tier drop down here.</p>
      <p class="small" style="margin:8px 0 0"><b>${Object.keys(Dp.clubs).length.toLocaleString()}</b> amateur clubs in <b>${Dp.divs.length}</b> divisions.</p>${champ ? `<p class="small" style="margin:6px 0 0">Last season's champion: <b>${esc(champ)}</b></p>` : ""}</section>
      ${div.ch.length ? `<section class="panel"><div class="panel-h"><h3>Feeder divisions</h3><span class="small muted">${Dp.lv[div.l + 1] ? esc(Dp.lv[div.l + 1].n) : ""}</span></div><div class="list small">${div.ch.map(ci => `<div class="li"><a href="#" data-a="pyGo" data-v="${ci}">${esc(Dp.divs[ci].n)}</a><span class="muted">${Dp.divs[ci].c.length} clubs</span></div>`).join("")}</div></section>` : ""}</div></div>`;
};
C.pyNat = el => { App.filters.pyN = el.value; App.filters.pyD = 0; rerender(); };
C.pyLvl = el => { const Dp = G.deep[App.filters.pyN] || G.deep[Object.keys(G.deep)[0]]; App.filters.pyN = Object.keys(G.deep).find(k => G.deep[k] === Dp); const first = Dp.divs.find(d => d.l === +el.value); App.filters.pyD = first ? first.i : 0; rerender(); };
C.pyDiv = el => { App.filters.pyN = App.filters.pyN || Object.keys(G.deep)[0]; App.filters.pyD = +el.value; rerender(); };
A.pyGo = d => { App.filters.pyN = App.filters.pyN || Object.keys(G.deep)[0]; App.filters.pyD = +d.v; rerender(); };
A.pyFull = d => { App.filters.stDiv = d.id; go("standings"); };

