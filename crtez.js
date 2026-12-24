/* Crtež u belešci: potezi prsta ili olovke, gotovi oblici i natpisi. Čuva se kao niz elemenata, ne kao slika, pa je lagan i može da se menja.
   Potez {t:'p',c,w,p:[x,y,dx,dy…]} u petinama piksela; oblik {t,c,w,a:[x1,y1],b:[x2,y2]}; natpis {t:'T',c,a:[x,y],o:'F_g'}. */
const Crtez = (() => {
  const OBLICI = { lin: 'Linija', isp: 'Isprekidana', vek: 'Vektor', kot: 'Rastojanje', ose: 'Ose', opr: 'Opruga', teg: 'Teg', rav: 'Strma ravan', pod: 'Podloga', kru: 'Krug', ktr: 'Kotur', uga: 'Ugao', oto: 'Otpornik', sin: 'Talas' };
  const DEB = [2, 3.5, 6], r1 = v => Math.round(v * 10) / 10, P = (...v) => v.map(r1).join(' ');
  const beg = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const GRC = { alfa: 'α', beta: 'β', gama: 'γ', delta: 'δ', epsilon: 'ε', teta: 'θ', lambda: 'λ', mi: 'μ', pi: 'π', ro: 'ρ', sigma: 'σ', tau: 'τ', fi: 'φ', omega: 'ω' };

  const tacke = e => { const r = []; let x = 0, y = 0; for (let i = 0; i < e.p.length; i += 2) { x += e.p[i]; y += e.p[i + 1]; r.push([x / 5, y / 5]) } return r };
  function spakuj(T) { const r = []; let a = 0, b = 0; for (const [x, y] of T) { const u = Math.round(x * 5), v = Math.round(y * 5); if (r.length && u === a && v === b) continue; r.push(u - a, v - b); a = u; b = v } return r }
  const odST = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) };
  function uprosti(T, eps) { // izbacuje tačke koje ne menjaju oblik poteza (Ramer, Douglas, Peucker), bez rekurzije
    if (T.length < 3) return T; const z = new Uint8Array(T.length), S = [[0, T.length - 1]]; z[0] = z[T.length - 1] = 1;
    while (S.length) { const [a, b] = S.pop(); let m = 0, k = 0; for (let i = a + 1; i < b; i++) { const d = odST(T[i], T[a], T[b]); if (d > m) { m = d; k = i } } if (m > eps) { z[k] = 1; S.push([a, k], [k, b]) } }
    return T.filter((_, i) => z[i]) }
  function putanja(T) { // glatka kriva kroz sredine duži
    if (T.length === 1) return `M${P(...T[0])}l.1 0`; let d = `M${P(...T[0])}`; if (T.length === 2) return d + `L${P(...T[1])}`;
    for (let i = 1; i < T.length - 1; i++) { const m = i === T.length - 2 ? T[i + 1] : [(T[i][0] + T[i + 1][0]) / 2, (T[i][1] + T[i + 1][1]) / 2]; d += `Q${P(...T[i], ...m)}` } return d }

  /* oblik između a i b → [{d, f: popunjeno, da: isprekidano}] i natpisi */
  function oblik(e) {
    const [x1, y1] = e.a, [x2, y2] = e.b, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, q = (u, v) => [x1 + ux * u - uy * v, y1 + uy * u + ux * v], M = (...T) => T.map((t, i) => (i ? 'L' : 'M') + P(...t)).join('');
    const vrh = (kx, ky, wx, wy, s = 8 + e.w * 1.6) => ({ d: `M${P(kx, ky)}L${P(kx - wx * s - wy * s * .42, ky - wy * s + wx * s * .42)}L${P(kx - wx * s + wy * s * .42, ky - wy * s - wx * s * .42)}Z`, f: 1 }), kr = (x, y, r) => `M${P(x - r, y)}a${P(r, r)} 0 1 0 ${P(2 * r)} 0a${P(r, r)} 0 1 0 ${P(-2 * r)} 0`;
    switch (e.t) {
      case 'isp': return [{ d: M(e.a, e.b), da: 1 }];
      case 'vek': return [{ d: M(e.a, q(Math.max(0, L - 7), 0)) }, vrh(x2, y2, ux, uy)];
      case 'kot': return [{ d: M(q(Math.min(6, L / 2), 0), q(Math.max(L - 6, L / 2), 0)) + M(q(0, -7), q(0, 7)) + M(q(L, -7), q(L, 7)) }, vrh(x2, y2, ux, uy, 8), vrh(x1, y1, -ux, -uy, 8)];
      case 'opr': { const n = Math.max(4, Math.round(L / 13)), z = Math.min(14, L * .12), k = (L - 2 * z) / n, T = [e.a, q(z, 0)]; for (let i = 0; i < n; i++) T.push(q(z + k * (i + .25), 9), q(z + k * (i + .75), -9)); T.push(q(L - z, 0), e.b); return [{ d: M(...T) }] }
      case 'oto': { const z = Math.max(L * .2, (L - 60) / 2); return [{ d: M(e.a, q(z, 0)) + M(q(L - z, 0), e.b) + M(q(z, -8), q(L - z, -8), q(L - z, 8), q(z, 8)) + 'Z' }] }
      case 'pod': { let d = M(e.a, e.b); for (let u = 6; u <= L; u += 10) d += M(q(u, 0), q(u - 7, 8)); return [{ d }] }
      case 'teg': return [{ d: `M${P(x1, y1)}H${P(x2)}V${P(y2)}H${P(x1)}Z` }];
      case 'kru': return [{ d: kr(x1, y1, L) }];
      case 'ktr': return [{ d: kr(x1, y1, L) }, { d: kr(x1, y1, 2.5), f: 1 }];
      case 'rav': { const s = dx < 0 ? -1 : 1, r = Math.min(34, Math.abs(dx) * .3), al = Math.atan2(Math.abs(dy), Math.abs(dx)); return [{ d: M(e.a, [x2, y1], e.b) + 'Z' }, { d: `M${P(x1 + s * r, y1)}A${P(r, r)} 0 0 ${(s > 0) === (dy < 0) ? 0 : 1} ${P(x1 + s * r * Math.cos(al), y1 + Math.sign(dy) * r * Math.sin(al))}` }] }
      case 'uga': { const r = Math.min(L, 36); return [{ d: M(e.a, [x1 + (dx < 0 ? -L : L), y1]) + M(e.a, e.b) }, { d: `M${P(x1 + (dx < 0 ? -r : r), y1)}A${P(r, r)} 0 0 ${(dx >= 0) === (dy < 0) ? 0 : 1} ${P(x1 + ux * r, y1 + uy * r)}` }] }
      case 'ose': { const a = Math.min(x1, x2), b = Math.max(x1, x2), c = Math.min(y1, y2), d = Math.max(y1, y2); return [{ d: M([a - 8, d], [b - 7, d]) + M([a, d + 8], [a, c + 7]) }, vrh(b, d, 1, 0), vrh(a, c, 0, -1), { n: 'x', x: b - 6, y: d + 20 }, { n: 'y', x: a - 18, y: c + 12 }] }
      case 'sin': { const n = Math.max(1, Math.round(L / 46)), k = L / n / 4; let d = M(e.a); for (let i = 0; i < 2 * n; i++) { const s = i % 2 ? 1 : -1; d += `Q${P(...q((2 * i + 1) * k, s * 26), ...q((2 * i + 2) * k, 0))}` } return [{ d }] }
      default: return [{ d: M(e.a, e.b) }] } }
  /* „F_g“ i „alfa“ → delovi natpisa: [tekst, 0 | -1 indeks | 1 stepen] */
  function natpis(o) { const r = []; o = o.replace(/(?<![\p{L}\\])\\?([a-z]+)(?![\p{L}])/gu, (m, w) => GRC[w] || m); for (const m of o.matchAll(/([_^])(?:\{([^}]*)\}|(\S))|([^_^]+|[_^])/g)) r.push(m[1] ? [m[2] ?? m[3], m[1] === '_' ? -1 : 1] : [m[4], 0]); return r }
  const tekstS = (x, y, o, boja) => { let y0 = 0; return `<text x="${r1(x)}" y="${r1(y)}" fill="${boja}" font-family="Onest,system-ui,sans-serif" font-size="19">${natpis(o).map(([t, k]) => { const c = k < 0 ? 5 : k > 0 ? -7 : 0, d = c - y0; y0 = c; return `<tspan dy="${d}"${k ? ' font-size="13"' : ''}>${beg(t)}</tspan>` }).join('')}</text>` };
  const sirT = o => natpis(o).reduce((a, [t, k]) => a + t.length * (k ? 7.5 : 10.8), 0);

  const BOJE = ['var(--cr0)', 'var(--cr1)', 'var(--cr2)', 'var(--cr3)'];
  function elS(e, B = BOJE) {
    const c = B[e.c] || B[0]; if (e.t === 'T') return tekstS(...e.a, e.o, c);
    const D = e.t === 'p' ? [{ d: putanja(tacke(e)) }] : oblik(e);
    return D.map(q => q.n ? tekstS(q.x, q.y, q.n, c) : q.f ? `<path d="${q.d}" fill="${c}"/>` : `<path d="${q.d}" fill="none" stroke="${c}" stroke-width="${e.w}" stroke-linecap="round" stroke-linejoin="round"${q.da ? ` stroke-dasharray="${3 * e.w + 3} ${2 * e.w + 3}"` : ''}/>`).join('') }
  function okvirE(e) {
    if (e.t === 'T') return [e.a[0], e.a[1] - 17, e.a[0] + sirT(e.o), e.a[1] + 8]; const m = e.w / 2 + 1; let T;
    if (e.t === 'p') T = tacke(e); else { const [a, b] = [e.a, e.b], L = Math.hypot(a[0] - b[0], a[1] - b[1]); T = 'kru ktr'.includes(e.t) ? [[a[0] - L, a[1] - L], [a[0] + L, a[1] + L]] : e.t === 'ose' ? [[Math.min(a[0], b[0]) - 20, Math.min(a[1], b[1])], [Math.max(a[0], b[0]) + 6, Math.max(a[1], b[1]) + 24]] : e.t === 'uga' ? [a, b, [a[0] + (b[0] < a[0] ? -L : L), a[1]]] : [a, b]; if ('opr oto pod kot vek sin'.includes(e.t)) T = T.flatMap(([x, y]) => [[x - 13, y - 13], [x + 13, y + 13]]) }
    let x = 1e9, y = 1e9, X = -1e9, Y = -1e9; for (const [a, b] of T) { if (a < x) x = a; if (a > X) X = a; if (b < y) y = b; if (b > Y) Y = b } return [x - m, y - m, X + m, Y + m] }
  function okvir(d) { let r = null; for (const e of d.e) { const o = okvirE(e); r = r ? [Math.min(r[0], o[0]), Math.min(r[1], o[1]), Math.max(r[2], o[2]), Math.max(r[3], o[3])] : o } return r || [0, 0, 100, 60] }
  function svg(d, o = {}) { const [x, y, X, Y] = okvir(d), m = o.m ?? 6, w = r1(X - x + 2 * m), h = r1(Y - y + 2 * m), k = o.k || 1; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${P(x - m, y - m, w, h)}" width="${r1(w * k)}" height="${r1(h * k)}" role="img" aria-label="${beg(opis(d))}">${o.papir ? `<rect x="${r1(x - m)}" y="${r1(y - m)}" width="${w}" height="${h}" fill="${o.papir}"/>` : ''}${d.e.map(e => elS(e, o.boje)).join('')}</svg>` }
  const opis = d => { const N = {}; for (const e of d.e) if (OBLICI[e.t]) N[OBLICI[e.t].toLowerCase()] = 1; const n = d.e.filter(e => e.t === 'T').map(e => e.o); return 'Crtež' + (Object.keys(N).length ? ': ' + Object.keys(N).join(', ') : '') + (n.length ? '. Natpisi: ' + n.join(', ') : '') };

  let g; const ctx = () => g ||= document.createElement('canvas').getContext('2d');
  function pogodi(d, x, y, r) { // najgornji element na dohvat prsta
    for (let i = d.e.length - 1; i >= 0; i--) { const e = d.e[i], o = okvirE(e); if (x < o[0] - r || x > o[2] + r || y < o[1] - r || y > o[3] + r) continue; if (e.t === 'T') return e;
      if (e.t === 'p') { const T = tacke(e); if (T.length === 1 ? Math.hypot(T[0][0] - x, T[0][1] - y) < r + e.w : T.some((t, j) => j && odST([x, y], T[j - 1], t) < r + e.w / 2)) return e; continue }
      const c = ctx(); c.lineWidth = 2 * r + e.w; for (const q of oblik(e)) if (q.d) { const p = new Path2D(q.d); if (c.isPointInStroke(p, x, y) || q.f && c.isPointInPath(p, x, y)) return e } } return null }
  function pomeri(e, dx, dy) { return e.t === 'p' ? { ...e, p: [e.p[0] + Math.round(dx * 5), e.p[1] + Math.round(dy * 5), ...e.p.slice(2)] } : { ...e, a: [r1(e.a[0] + dx), r1(e.a[1] + dy)], ...(e.b ? { b: [r1(e.b[0] + dx), r1(e.b[1] + dy)] } : {}) } }
  /* zadržan prst na kraju poteza: skoro prava linija, krug ili pravougaonik postaje pravilan oblik */
  function ispravi(T) {
    let L = 0; for (let i = 1; i < T.length; i++) L += Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]); if (L < 30) return null; const a = T[0], b = T.at(-1), d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (d > .93 * L) return { t: 'lin', a: a.map(r1), b: poravnaj(a, b).map(r1) }; if (d > .22 * L) return null;
    const X = T.map(t => t[0]), Y = T.map(t => t[1]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y, cx = x + w / 2, cy = y + h / 2; let pk = 0, pp = 0; for (const [u, v] of T) { const p = (u - cx) / (w / 2 || 1), q = (v - cy) / (h / 2 || 1); pk += Math.abs(Math.hypot(p, q) - 1); pp += Math.abs(Math.max(Math.abs(p), Math.abs(q)) - 1) }
    if (Math.min(pk, pp) / T.length > .16) return null; if (pk < pp) { if (Math.max(w / h, h / w) > 1.4) return null; return { t: 'kru', a: [r1(cx), r1(cy)], b: [r1(cx + (w + h) / 4), r1(cy)] } } return { t: 'teg', a: [r1(x), r1(y)], b: [r1(x + w), r1(y + h)] } }
  const poravnaj = (a, b) => { const dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]); return dy < dx * .07 ? [b[0], a[1]] : dx < dy * .07 ? [a[0], b[1]] : b };
  const br = v => Number.isFinite(v) && Math.abs(v) < 1e5, tc = v => Array.isArray(v) && v.length === 2 && v.every(br);
  const elI = e => !!e && typeof e === 'object' && [0, 1, 2, 3].includes(e.c) && (e.t === 'T' ? tc(e.a) && typeof e.o === 'string' && e.o.length <= 60 : br(e.w) && e.w > 0 && e.w < 30 && (e.t === 'p' ? Array.isArray(e.p) && e.p.length >= 2 && e.p.length % 2 === 0 && e.p.length < 20000 && e.p.every(br) : typeof e.t === 'string' && Object.hasOwn(OBLICI, e.t) && tc(e.a) && tc(e.b)));
  const ispravno = d => !!d && Array.isArray(d.e) && d.e.length > 0 && d.e.length < 5000 && d.e.every(elI);
  const cist = d => ({ e: d.e.map(e => ({ t: e.t, c: e.c, ...(e.t === 'T' ? { a: e.a, o: e.o } : e.t === 'p' ? { w: e.w, p: e.p } : { w: e.w, a: e.a, b: e.b }) })) });
  return { OBLICI, DEB, svg, elS, okvir, okvirE, pogodi, pomeri, ispravi, poravnaj, uprosti, spakuj, putanja, tacke, natpis, ispravno, cist };
})();
if (typeof module !== 'undefined') module.exports = Crtez;
