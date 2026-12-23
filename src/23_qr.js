/* =====================================================================
   23 QR CODES — a small encoder (byte mode, error correction M,
   versions 1–10) for join links. Returns an SVG string.
   ===================================================================== */
const QR = (() => {
  const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
  function divisor(deg) { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function remainder(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); } return r; }
  const getBit = (x, i) => ((x >>> i) & 1) !== 0;
  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1; for (; ver <= 10; ver++) { const cap = TOTAL[ver] - BLOCKS[ver] * ECC[ver]; const bits = 4 + (ver < 10 ? 8 : 16) + bytes.length * 8; if (bits <= cap * 8) break; }
    if (ver > 10) throw new Error("Text too long for a QR code");
    const dataCap = TOTAL[ver] - BLOCKS[ver] * ECC[ver];
    const bb = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bb.push((v >>> i) & 1); };
    put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, dataCap * 8 - bb.length)); while (bb.length % 8) bb.push(0);
    const data = []; for (let i = 0; i < bb.length; i += 8) data.push(parseInt(bb.slice(i, i + 8).join(""), 2));
    for (let p = 0xEC; data.length < dataCap; p ^= 0xEC ^ 0x11) data.push(p);
    // blocks and interleaving
    const nb = BLOCKS[ver], ec = ECC[ver], raw = TOTAL[ver]; const shortN = nb - raw % nb, shortLen = Math.floor(raw / nb);
    const div = divisor(ec); const blocks = []; let k = 0;
    for (let i = 0; i < nb; i++) { const dat = data.slice(k, k + shortLen - ec + (i < shortN ? 0 : 1)); k += dat.length; const e = remainder(dat, div); if (i < shortN) dat.push(0); blocks.push(dat.concat(e)); }
    const cw = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ec || j >= shortN) cw.push(b[i]); });
    // matrix
    const size = ver * 4 + 17; const M = Array.from({ length: size }, () => new Array(size).fill(false)); const F = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, v) => { M[y][x] = v; F[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= size || y >= size) continue; const d = Math.max(Math.abs(dx), Math.abs(dy)); set(x, y, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const al = ALIGN[ver]; for (const a of al) for (const b of al) { if ((a === 6 && b === 6) || (a === 6 && b === size - 7) || (a === size - 7 && b === 6)) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const drawFormat = mask => { const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const bits = ((d << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) set(8, i, getBit(bits, i)); set(8, 7, getBit(bits, 6)); set(8, 8, getBit(bits, 7)); set(7, 8, getBit(bits, 8)); for (let i = 9; i < 15; i++) set(14 - i, 8, getBit(bits, i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, getBit(bits, i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, getBit(bits, i)); set(8, size - 8, true); };
    drawFormat(0);
    if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const bits = (ver << 12) | r; for (let i = 0; i < 18; i++) { const v = getBit(bits, i); const a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, v); set(b, a, v); } }
    // data, zigzag
    let i = 0; for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) { const x = right - j; const up = ((right + 1) & 2) === 0; const y = up ? size - 1 - vert : vert; if (!F[y][x] && i < cw.length * 8) { M[y][x] = getBit(cw[i >>> 3], 7 - (i & 7)); i++; } } }
    const maskFn = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && maskFn[m](x, y)) M[y][x] = !M[y][x]; };
    const penalty = () => { let p = 0;
      for (let pass = 0; pass < 2; pass++) for (let a = 0; a < size; a++) { let run = 1; for (let b = 1; b < size; b++) { const v = pass ? M[b][a] : M[a][b], w = pass ? M[b - 1][a] : M[a][b - 1]; if (v === w) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
      const pat = [true, false, true, true, true, false, true]; for (let y = 0; y < size; y++) for (let x = 0; x + 7 <= size; x++) { let h = true, v = true; for (let t = 0; t < 7; t++) { if (M[y][x + t] !== pat[t]) h = false; if (M[x + t][y] !== pat[t]) v = false; } if (h) p += 40; if (v) p += 40; }
      let dark = 0; M.forEach(r => r.forEach(v => { if (v) dark++; })); p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10; return p; };
    let best = 0, bp = Infinity; for (let m = 0; m < 8; m++) { apply(m); drawFormat(m); const p = penalty(); if (p < bp) { bp = p; best = m; } apply(m); }
    apply(best); drawFormat(best);
    return M;
  }
  function svg(text, px = 4, opt = {}) {
    const M = encode(text); const n = M.length, q = 4, s = (n + q * 2) * px; let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) d += `M${(x + q) * px} ${(y + q) * px}h${px}v${px}h-${px}z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${opt.size || s}" height="${opt.size || s}" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
  }
  return { encode, svg };
})();

