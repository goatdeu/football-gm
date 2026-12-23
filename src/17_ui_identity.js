/* =====================================================================
   17 CLUB IDENTITY — crest designer (or uploaded logo) and kit designer
   ===================================================================== */

const CREST_SHAPES = {
  shield: "M20 1.5 L38 6.5 V22 C38 33.5 30.5 40.5 20 44.5 C9.5 40.5 2 33.5 2 22 V6.5 Z",
  classic: "M3 2 H37 V20 C37 34 28 41 20 45 C12 41 3 34 3 20 Z",
  round: "M20 3 A19.5 19.5 0 1 1 19.99 3 Z",
  modern: "M5 2 H35 Q38 2 38 5 V29 L20 44.5 L2 29 V5 Q2 2 5 2 Z",
  diamond: "M20 1 L39 23 L20 45 L1 23 Z",
  badge: "M20 1.5 L36 8 L38 26 L20 44.5 L2 26 L4 8 Z"
};
const CREST_PATTERNS = { none: "Plain", stripe: "Centre stripe", stripes: "Stripes", band: "Band", diag: "Diagonal", halves: "Halves", quarters: "Quarters", hoops: "Hoops", chevron: "Chevron" };
const CREST_ICONS = {
  none: "", star: "M20 12 L22.6 18.2 L29.3 18.6 L24.2 22.9 L25.8 29.4 L20 25.8 L14.2 29.4 L15.8 22.9 L10.7 18.6 L17.4 18.2 Z",
  ball: "M20 13 A9 9 0 1 1 19.99 13 Z M20 17.5 L23.4 20 L22.1 24 L17.9 24 L16.6 20 Z",
  crown: "M11 27 L11 17 L15.5 21.5 L20 14 L24.5 21.5 L29 17 L29 27 Z",
  tower: "M13 30 V16 H15.5 V13.5 H18 V16 H22 V13.5 H24.5 V16 H27 V30 H22.5 V25 A2.5 2.5 0 0 0 17.5 25 V30 Z",
  wave: "M9 22 Q12.5 18 16 22 T23 22 T30 22 T31 22 V25 Q27.5 21 24 25 T17 25 T10 25 Z M9 28 Q12.5 24 16 28 T23 28 T31 28 V31 Q27.5 27 24 31 T17 31 T9 31 Z",
  leaf: "M20 12 C28 15 30 24 20 32 C10 24 12 15 20 12 Z",
  eagle: "M20 14 L22.5 18 L30 16 L26 22 L29 26 L23 25 L20 31 L17 25 L11 26 L14 22 L10 16 L17.5 18 Z",
  anchor: "M19 12 H21 V14.5 A2 2 0 1 1 19 14.5 Z M19 16 H21 V28 Q26 27 27 22 L29 23 Q27 31 20 31 Q13 31 11 23 L13 22 Q14 27 19 28 Z"
};
let CREST_UID = 0;
function defaultCrest(c) {
  const v = hashStr(c.id) % 4;
  return { shape: v === 3 ? "classic" : "shield", pattern: ["none", "stripe", "band", "diag"][v], c1: c.colors[0], c2: c.colors[1], c3: luma(c.colors[0]) > .6 ? "#1b1b1b" : "#ffffff", icon: "none", text: c.short };
}
function crestPattern(k) {
  const b = k.c2;
  switch (k.pattern) {
    case "stripe": return `<path d="M14 0 H26 V46 H14 Z" fill="${b}"/>`;
    case "stripes": return `<path d="M6 0 H11 V46 H6 Z M17.5 0 H22.5 V46 H17.5 Z M29 0 H34 V46 H29 Z" fill="${b}"/>`;
    case "band": return `<path d="M0 16 H40 V26 H0 Z" fill="${b}"/>`;
    case "diag": return `<path d="M0 6 L6 0 L40 34 L40 44 L36 46 L0 12 Z" fill="${b}"/>`;
    case "halves": return `<path d="M20 0 H40 V46 H20 Z" fill="${b}"/>`;
    case "quarters": return `<path d="M20 0 H40 V23 H20 Z M0 23 H20 V46 H0 Z" fill="${b}"/>`;
    case "hoops": return `<path d="M0 9 H40 V15 H0 Z M0 21 H40 V27 H0 Z M0 33 H40 V39 H0 Z" fill="${b}"/>`;
    case "chevron": return `<path d="M0 14 L20 26 L40 14 V22 L20 34 L0 22 Z" fill="${b}"/>`;
  }
  return "";
}
function crestSvg(k, size) {
  const id = "cr" + (++CREST_UID); const shape = CREST_SHAPES[k.shape] || CREST_SHAPES.shield; const h = Math.round(size * 1.15);
  const icon = CREST_ICONS[k.icon] ? `<path d="${CREST_ICONS[k.icon]}" fill="${k.c3}" fill-rule="evenodd"/>` : "";
  const txt = size >= 30 && k.text && !CREST_ICONS[k.icon] ? `<text x="20" y="27" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${k.text.length > 3 ? 9 : 11.5}" fill="${k.c3}">${esc(k.text.slice(0, 4))}</text>` : size >= 30 && k.text && CREST_ICONS[k.icon] ? `<text x="20" y="40" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="6.5" fill="${k.c3}">${esc(k.text.slice(0, 5))}</text>` : "";
  return `<svg class="crest" width="${size}" height="${h}" viewBox="0 0 40 46" aria-hidden="true"><defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="40" height="46" fill="${k.c1}"/>${crestPattern(k)}</g>${icon}${txt}<path d="${shape}" fill="none" stroke="${luma(k.c1) > .8 ? "#9aa3ab" : k.c2}" stroke-width="2"/></svg>`;
}

/* ---------- kits ---------- */
const KIT_TEMPLATES = { plain: "Plain", stripes: "Stripes", pinstripes: "Pinstripes", hoops: "Hoops", halves: "Halves", sash: "Sash", quarters: "Quarters", chevron: "Chevron", band: "Chest band" };
const SHIRT = "M30 8 L42 4 Q50 11 58 4 L70 8 L93 22 L85 39 L74 34 V93 H26 V34 L15 39 L7 22 Z";
function defaultKits(c) {
  const v = hashStr(c.id + "k") % 4; const [a, b] = c.colors;
  return { home: { tpl: ["plain", "stripes", "hoops", "plain"][v], c1: a, c2: b, sleeves: v === 3 ? b : a, collar: b }, away: { tpl: "plain", c1: luma(a) > .7 ? "#1b2433" : "#f4f4f2", c2: a, sleeves: luma(a) > .7 ? "#1b2433" : "#f4f4f2", collar: a } };
}
function kitsOf(c) { c = idSrc(c); return c.kits || (c.kits = defaultKits(c)); }
function kitPattern(k) {
  const b = k.c2;
  switch (k.tpl) {
    case "stripes": return `<path d="M30 0 H38 V100 H30 Z M46 0 H54 V100 H46 Z M62 0 H70 V100 H62 Z" fill="${b}"/>`;
    case "pinstripes": return [32, 38, 44, 50, 56, 62, 68].map(x => `<rect x="${x}" width="1.4" height="100" fill="${b}"/>`).join("");
    case "hoops": return `<path d="M0 30 H100 V40 H0 Z M0 50 H100 V60 H0 Z M0 70 H100 V80 H0 Z" fill="${b}"/>`;
    case "halves": return `<path d="M50 0 H100 V100 H50 Z" fill="${b}"/>`;
    case "sash": return `<path d="M26 34 L40 34 L74 80 V93 L64 93 Z" fill="${b}"/>`;
    case "quarters": return `<path d="M50 0 H100 V52 H50 Z M0 52 H50 V100 H0 Z" fill="${b}"/>`;
    case "chevron": return `<path d="M26 34 L50 56 L74 34 V46 L50 68 L26 46 Z" fill="${b}"/>`;
    case "band": return `<path d="M0 42 H100 V56 H0 Z" fill="${b}"/>`;
  }
  return "";
}
function kitSvg(k, size, sponsor, num) {
  const id = "kt" + (++CREST_UID); const ink = luma(k.c1) > .6 ? "#1b1b1b" : "#ffffff";
  const sp = sponsor ? `<text x="50" y="${k.tpl === "band" ? 60 : 55}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${sponsor.length > 12 ? 6.5 : 8.5}" fill="${k.tpl === "band" ? (luma(k.c2) > .6 ? "#1b1b1b" : "#fff") : ink}" style="paint-order:stroke" stroke="${k.tpl === "plain" || k.tpl === "band" ? "none" : k.c1}" stroke-width="1.2">${esc(sponsor.slice(0, 22))}</text>` : "";
  const nm = num ? `<text x="50" y="80" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="18" fill="${ink}">${num}</text>` : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${SHIRT}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${k.c1}"/>${kitPattern(k)}<path d="M30 8 L7 22 L15 39 L26 34 Z M70 8 L93 22 L85 39 L74 34 Z" fill="${k.sleeves || k.c1}"/></g><path d="M42 4 Q50 11 58 4 L55 3 Q50 8 45 3 Z" fill="${k.collar || k.c2}"/><path d="${SHIRT}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>${sp}${nm}</svg>`;
}
function shirtSponsorName(c) { const x = clubSponsors(c.id).find(s => s.type === "shirt" && s.until >= G.cal.season); return x && G.sponsors[x.spId] ? G.sponsors[x.spId].name : ""; }
function kitSupplierName(c) { const x = clubSponsors(c.id).find(s => s.type === "kit" && s.until >= G.cal.season); return x && G.sponsors[x.spId] ? G.sponsors[x.spId].name : ""; }

/* ---------- Identity page ---------- */
VIEWS.identity = () => {
  const vc = viewerClub(); const c0 = App.identityClub && G.clubs[App.identityClub] && isComm() ? G.clubs[App.identityClub] : vc;
  if (!c0) return '<div class="empty">Pick a club first.</div>';
  syncWomenColors(); const c = idSrc(c0); const shared = c !== c0;
  const gmOwns = vc && vc.human && (App.role === "gm" || App.role === "solo" || (App.role === "commissioner" && vc.human === App.gmId));
  const can = ((c0 === vc && gmOwns) || isComm()) && !(vc && c0 === vc && mgrOnly(vc));
  const womenChoice = gOf(c0) === "f" && c0.parent && G.clubs[c0.parent] ? `<section class="panel" style="margin-bottom:14px"><div class="between" style="flex-wrap:wrap;gap:10px"><div><b>${shared ? "Same identity as " + esc(G.clubs[c0.parent].name) : "Own identity"}</b><div class="small muted">${shared ? "Crest, colours and kits follow the club. Changes here change both teams." : "The women's team has its own crest and kits."}</div></div>${can ? btnGroup("idown", [["0", "Use the club's identity"], ["1", "Separate identity"]], shared ? "0" : "1", "idOwn") : ""}</div></section>` : "";
  const k = c.crest || defaultCrest(c); const kits = kitsOf(c); const side = curTab("kit", "home"); const kit = kits[side];
  const sw = (key, val, handler) => `<input type="color" value="${val}" ${can ? `data-c="${handler}" data-k="${key}"` : "disabled"} style="width:52px;height:34px;padding:2px;border:1px solid var(--line);border-radius:6px;background:var(--panel)">`;
  const opt = (map, cur, handler, key) => `<select ${can ? `data-c="${handler}" data-k="${key}"` : "disabled"}>${Object.entries(map).map(([v, l]) => `<option value="${v}" ${cur === v ? "selected" : ""}>${esc(typeof l === "string" && l.length < 40 ? l : v[0].toUpperCase() + v.slice(1))}</option>`).join("")}</select>`;
  const sponsor = shirtSponsorName(c), supplier = kitSupplierName(c);
  const other = c0 !== vc ? `<div class="note info small" style="margin-bottom:12px">Commissioner: you are editing ${esc(c.name)}. <button class="lk" data-a="idBack">Back to ${viewerClub() ? esc(viewerClub().name) : "your view"}</button></div>` : "";
  return other + womenChoice + `<div class="page-h"><div><h1>Club identity</h1><div class="sub">${esc(c.name)} · design the crest and the kits. Changes show everywhere in the game and on the league website.</div></div>${can ? `<button class="btn" data-a="idRandom">Surprise me</button>` : ""}</div>
  <div class="cols c2">
    <section class="panel"><div class="panel-h"><h2>Crest</h2>${c.crest ? `<button class="btn sm ghost" ${can ? 'data-a="crestReset"' : "disabled"}>Reset</button>` : ""}</div>
      <div class="row" style="gap:22px;align-items:flex-start;flex-wrap:wrap">
        <div style="padding:14px;background:var(--panel-2);border-radius:10px">${crest({ ...c, crest: k }, 120)}</div>
        <div class="form" style="flex:1;min-width:220px">
          <label class="f">Shape${opt(Object.fromEntries(Object.keys(CREST_SHAPES).map(s => [s, s[0].toUpperCase() + s.slice(1)])), k.shape, "crest", "shape")}</label>
          <label class="f">Pattern${opt(CREST_PATTERNS, k.pattern, "crest", "pattern")}</label>
          <label class="f">Emblem${opt(Object.fromEntries(Object.keys(CREST_ICONS).map(s => [s, s === "none" ? "Letters only" : s[0].toUpperCase() + s.slice(1)])), k.icon, "crest", "icon")}</label>
          <label class="f">Letters<input type="text" maxlength="5" value="${esc(k.text || "")}" ${can ? 'data-c="crest" data-k="text"' : "disabled"}></label>
          <div class="row" style="gap:10px"><label class="f">Main${sw("c1", k.c1, "crest")}</label><label class="f">Second${sw("c2", k.c2, "crest")}</label><label class="f">Emblem${sw("c3", k.c3, "crest")}</label></div>
        </div></div>
      <hr class="sep"><div class="between" style="flex-wrap:wrap;gap:10px"><div><b class="small">Own logo</b><div class="tiny muted">Upload a PNG, JPG or SVG. It is shrunk to crest size and stored in the league file.</div></div>
        <div class="row">${k.img ? `<img src="${k.img}" width="34" height="39" style="object-fit:contain"> <button class="btn sm ghost" ${can ? 'data-a="crestNoImg"' : "disabled"}>Remove</button>` : ""}<button class="btn sm" ${can ? 'data-a="crestUpload"' : "disabled"}>Upload logo</button></div></div>
    </section>
    <section class="panel"><div class="panel-h"><h2>Kits</h2>${btnGroup("kit", [["home", "Home"], ["away", "Away"]], side)}</div>
      <div class="row" style="gap:22px;align-items:flex-start;flex-wrap:wrap">
        <div style="padding:10px;background:var(--panel-2);border-radius:10px;text-align:center">${kitSvg(kit, 170, sponsor)}<div class="tiny muted">${supplier ? esc(supplier) + " · " : ""}${sponsor ? "shirt sponsor " + esc(sponsor) : "no shirt sponsor"}</div></div>
        <div class="form" style="flex:1;min-width:200px">
          <label class="f">Design${opt(KIT_TEMPLATES, kit.tpl, "kit", "tpl")}</label>
          <div class="row" style="gap:10px;flex-wrap:wrap"><label class="f">Shirt${sw("c1", kit.c1, "kit")}</label><label class="f">Pattern${sw("c2", kit.c2, "kit")}</label><label class="f">Sleeves${sw("sleeves", kit.sleeves || kit.c1, "kit")}</label><label class="f">Collar${sw("collar", kit.collar || kit.c2, "kit")}</label></div>
          <p class="tiny muted">The shirt sponsor comes from your current sponsorship deal (Sponsors page).</p>
        </div></div>
      <hr class="sep"><div class="row" style="gap:18px;justify-content:center">${kitSvg(kits.home, 80, sponsor)}${kitSvg(kits.away, 80, sponsor)}</div>
    </section></div>`;
};
C.crest = el => { const c = identityClub(); const k = c.crest || (c.crest = defaultCrest(c)); k[el.dataset.k] = el.value; if (el.dataset.k === "c1" || el.dataset.k === "c2") c.colors = [k.c1, k.c2]; touch(); rerender(); };
C.kit = el => { const c = identityClub(); const kits = kitsOf(c); kits[curTab("kit", "home")][el.dataset.k] = el.value; touch(); rerender(); };
A.crestReset = () => { const c = identityClub(); delete c.crest; touch(); rerender(); };
A.crestNoImg = () => { const c = identityClub(); if (c.crest) delete c.crest.img; touch(); rerender(); };
A.idRandom = () => { const c = identityClub(); const col = pick(CLUB_COLORS); c.colors = [...col]; c.crest = { shape: pick(Object.keys(CREST_SHAPES)), pattern: pick(Object.keys(CREST_PATTERNS)), c1: col[0], c2: col[1], c3: luma(col[0]) > .6 ? "#1b1b1b" : "#ffffff", icon: pick(Object.keys(CREST_ICONS)), text: c.short }; c.kits = defaultKits(c); c.kits.home.tpl = pick(Object.keys(KIT_TEMPLATES)); touch(); rerender(); };
A.crestUpload = () => {
  const inp = document.getElementById("file-in"); inp.value = ""; inp.accept = "image/*";
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; if (f.size > 4e6) { toast("That image is too large (max 4 MB)"); return; }
    const rd = new FileReader(); rd.onload = () => { const img = new Image(); img.onload = () => { const cv = document.createElement("canvas"); const W = 96, H = 110; cv.width = W; cv.height = H; const ctx = cv.getContext("2d"); const s = Math.min(W / img.width, H / img.height); const w = img.width * s, h = img.height * s; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); const c = identityClub(); c.crest = c.crest || defaultCrest(c); c.crest.img = cv.toDataURL("image/png"); touch(); rerender(); toast("Logo uploaded"); }; img.onerror = () => toast("Could not read that image"); img.src = rd.result; }; rd.readAsDataURL(f); };
  inp.click();
};
function identityClub() { return App.identityClub && G.clubs[App.identityClub] && isComm() ? G.clubs[App.identityClub] : idSrc(viewerClub()); }
A.editIdentity = d => { App.identityClub = d.id; closeModal(); go("identity"); };

A.idBack = () => { App.identityClub = null; rerender(); };

