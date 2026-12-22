/* =====================================================================
   06l FLAGS — drawn as small SVGs, because Windows can't show flag emoji
   (it prints "US", "DE" … instead). Simplified but recognisable.
   ===================================================================== */
const hS = (...c) => { const h = 20 / c.length; return c.map((x, i) => `<rect y="${(i * h).toFixed(2)}" width="30" height="${(h + .2).toFixed(2)}" fill="${x}"/>`).join(""); };
const vS = (...c) => { const w = 30 / c.length; return c.map((x, i) => `<rect x="${(i * w).toFixed(2)}" width="${(w + .2).toFixed(2)}" height="20" fill="${x}"/>`).join(""); };
const nordic = (bg, cross, inner) => `<rect width="30" height="20" fill="${bg}"/><rect x="8" width="${inner ? 6 : 4}" height="20" fill="${cross}"/><rect y="${inner ? 7 : 8}" width="30" height="${inner ? 6 : 4}" fill="${cross}"/>${inner ? `<rect x="9.5" width="3" height="20" fill="${inner}"/><rect y="8.5" width="30" height="3" fill="${inner}"/>` : ""}`;
const star = (cx, cy, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="${fill}"/>`; };
const FLAG_SVG = {
  de: svgFlag(hS("#000", "#dd0000", "#ffce00")),
  en: svgFlag('<rect width="30" height="20" fill="#fff"/><rect x="13" width="4" height="20" fill="#ce1124"/><rect y="8" width="30" height="4" fill="#ce1124"/>'),
  sc: svgFlag('<rect width="30" height="20" fill="#005eb8"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="3.2"/>'),
  es: svgFlag('<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>'),
  it: svgFlag(vS("#009246", "#fff", "#ce2b37")), fr: svgFlag(vS("#0055a4", "#fff", "#ef4135")), ie: svgFlag(vS("#169b62", "#fff", "#ff883e")), be: svgFlag(vS("#000", "#fdda24", "#ef3340")),
  nl: svgFlag(hS("#ae1c28", "#fff", "#21468b")), at: svgFlag(hS("#c8102e", "#fff", "#c8102e")), pl: svgFlag(hS("#fff", "#dc143c")), rs: svgFlag(hS("#c6363c", "#0c4077", "#fff")), hr: svgFlag(hS("#ff0000", "#fff", "#171796") + '<rect x="12" y="5" width="6" height="7" fill="#fff" stroke="#ff0000" stroke-width=".6"/><path d="M12 5h2v2h-2zM16 5h2v2h-2zM14 7h2v2h-2zM12 9h2v2h-2zM16 9h2v2h-2z" fill="#ff0000"/>'),
  pt: svgFlag('<rect width="30" height="20" fill="#ff0000"/><rect width="12" height="20" fill="#006600"/><circle cx="12" cy="10" r="3.6" fill="#ffcc00"/>'),
  se: svgFlag(nordic("#006aa7", "#fecc00")), dk: svgFlag(nordic("#c8102e", "#fff")), no: svgFlag(nordic("#ba0c2f", "#fff", "#00205b")),
  ch: svgFlag('<rect width="30" height="20" fill="#da291c"/><rect x="13" y="4" width="4" height="12" fill="#fff"/><rect x="9" y="8" width="12" height="4" fill="#fff"/>'),
  cz: svgFlag('<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#d7141a"/><path d="M0 0L15 10L0 20Z" fill="#11457e"/>'),
  tr: svgFlag('<rect width="30" height="20" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/>' + star(17.5, 10, 2.4, "#fff")),
  ar: svgFlag(hS("#74acdf", "#fff", "#74acdf") + '<circle cx="15" cy="10" r="1.9" fill="#f6b40e"/>'),
  uy: svgFlag('<rect width="30" height="20" fill="#fff"/>' + [1, 3, 5, 7].map(i => `<rect y="${i * 2.22}" width="30" height="2.22" fill="#0038a8"/>`).join("") + '<rect width="12" height="11" fill="#fff"/><circle cx="6" cy="5.5" r="2.6" fill="#fcd116"/>'),
  co: svgFlag('<rect width="30" height="10" fill="#fcd116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#ce1126"/>'),
  br: svgFlag('<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5L27 10L15 17.5L3 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.2" fill="#002776"/>'),
  sn: svgFlag(vS("#00853f", "#fdef42", "#e31b23") + star(15, 10, 2.6, "#00853f")), ng: svgFlag(vS("#008751", "#fff", "#008751")),
  gh: svgFlag(hS("#ce1126", "#fcd116", "#006b3f") + star(15, 10, 2.8, "#000")), ci: svgFlag(vS("#f77f00", "#fff", "#009e60")),
  ma: svgFlag('<rect width="30" height="20" fill="#c1272d"/>' + star(15, 10, 4.6, "none").replace('fill="none"', 'fill="none" stroke="#006233" stroke-width="1"')),
  dz: svgFlag(vS("#006233", "#fff") + '<circle cx="15" cy="10" r="4.6" fill="#d21034"/><circle cx="16.4" cy="10" r="3.8" fill="#fff"/><rect x="15" width="0" height="0"/><path d="M15 0h15v20H15" fill="none"/>' + star(17.3, 10, 2, "#d21034")),
  jp: svgFlag('<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.6" fill="#bc002d"/>'),
  kr: svgFlag('<rect width="30" height="20" fill="#fff"/><path d="M11 10a4 4 0 0 1 8 0z" fill="#c60c30"/><path d="M11 10a4 4 0 0 0 8 0z" fill="#003478"/><path d="M4 4l3 2M4 16l3-2M26 4l-3 2M26 16l-3-2" stroke="#000" stroke-width="1.6"/>'),
  us: svgFlag('<rect width="30" height="20" fill="#fff"/>' + [0, 2, 4, 6, 8, 10, 12].map(i => `<rect y="${i * 1.54}" width="30" height="1.54" fill="#b22234"/>`).join("") + '<rect width="13" height="10.8" fill="#3c3b6e"/>' + [2, 5, 8, 11].map(x => [2.5, 5.4, 8.3].map(y => `<circle cx="${x}" cy="${y}" r=".6" fill="#fff"/>`).join("")).join("")),
  mx: svgFlag(vS("#006847", "#fff", "#ce1126") + '<circle cx="15" cy="10" r="2.2" fill="#8c6b34"/>'),
  au: svgFlag('<rect width="30" height="20" fill="#012169"/><rect width="13" height="10" fill="#012169"/><path d="M0 0L13 10M13 0L0 10" stroke="#fff" stroke-width="1.6"/><rect x="5.5" width="2" height="10" fill="#fff"/><rect y="4" width="13" height="2" fill="#fff"/><rect x="6" width="1" height="10" fill="#c8102e"/><rect y="4.5" width="13" height="1" fill="#c8102e"/>' + star(6.5, 15, 2.2, "#fff") + star(23, 5, 1.2, "#fff") + star(20, 11, 1.2, "#fff") + star(25, 13, 1.2, "#fff") + star(23, 17, 1.2, "#fff")),
  dd: HIST_FLAG_SVG.dd
};
for (const k in NAT_EXTRA.flags) if (!FLAG_SVG[k]) FLAG_SVG[k] = svgFlag(NAT_EXTRA.flags[k]);
function flagSvg(code) { const sv = HIST_SVG[code]; return sv ? HIST_FLAG_SVG[sv] : FLAG_SVG[code] || ""; }

