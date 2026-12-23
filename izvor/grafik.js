/* Crta grafik funkcije kao SVG, za belešku, panel i PDF. Grafik.svg(funkcije, prozor, {W,H,x}) */
const Grafik = (() => {
  const korak = d => { const p = 10 ** Math.floor(Math.log10(d)), q = d / p; return (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10) * p };
  const br = v => { const a = Math.abs(v); return a < 1e-12 ? '0' : a >= 1e5 || a < 1e-3 ? v.toExponential(1).replace('.', ',') : String(+v.toFixed(4)).replace('.', ',').replace('-', '−') };
  /* početni prozor: visina po srednjem delu vrednosti, da asimptota ne spljošti grafik */
  function okvir(F, W = 640, H = 400) {
    let x0 = -6, x1 = 6; const def = (a, b) => { const v = []; for (let i = 0; i <= 400; i++) for (const f of F) { const y = f(a + (b - a) * (i + .37) / 401); if (isFinite(y)) v.push(y) } return v.sort((p, q) => p - q) };
    let v = def(x0, x1); if (v.length < 12) { x0 = -60; x1 = 60; v = def(x0, x1) } if (!v.length) return [-6, 6, -6 * H / W, 6 * H / W];
    let a = v[Math.floor(v.length * .06)], b = v[Math.ceil(v.length * .94) - 1]; if (v.at(-1) - v[0] < 3 * (b - a) + 1e-9) { a = v[0]; b = v.at(-1) } a = Math.min(a, 0); b = Math.max(b, 0); const jed = (x1 - x0) * H / W; if (b - a < jed) { const m = (a + b) / 2; return [x0, x1, m - jed / 2, m + jed / 2] } const d = (b - a) * .08; return [x0, x1, a - d, b + d] }
  function putanja(f, [x0, x1, y0, y1], W, H) {
    const n = Math.min(900, Math.round(W * 1.4)), h = (x1 - x0) / n, X = x => (x - x0) / (x1 - x0) * W, Y = y => (y1 - y) / (y1 - y0) * H, v = y1 - y0, sek = y => Math.max(y0 - 3 * v, Math.min(y1 + 3 * v, y)); let s = '', crta = false, py = NaN, px = 0;
    const t = (x, y) => { s += (crta ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(sek(y)).toFixed(1); crta = true };
    /* ivica oblasti definisanosti: polovljenjem do tačke u kojoj funkcija nestaje */
    const ivica = (a, b) => { for (let k = 0; k < 26; k++) { const m = (a + b) / 2; if (isFinite(f(m))) a = m; else b = m } return a };
    for (let i = 0; i <= n; i++) { const x = x0 + i * h, y = f(x);
      if (!isFinite(y)) { if (crta) { const e = ivica(px, x); t(e, f(e)) } crta = false; py = NaN; px = x; continue }
      if (!isFinite(py) && i) { const e = ivica(x, px); if (Math.abs(e - x) > 1e-12) t(e, f(e)) }
      else if (isFinite(py) && Math.abs(y - py) > v * .25) { /* veliki skok: strm deo ili prekid? */ let a = px, b = x, fa = py, fb = y; for (let k = 0; k < 40; k++) { const m = (a + b) / 2, fm = f(m); if (!isFinite(fm)) { a = b = NaN; break } if (Math.abs(fm - fa) > Math.abs(fb - fm)) { b = m; fb = fm } else { a = m; fa = fm } } if (!(Math.abs(fb - fa) < v * .05)) { const pol = Math.abs(fa) + Math.abs(fb) > v * 3; if (pol) { const k = isNaN(a) ? px + h / 2 : a; const l = f(k - h * 1e-3), d = f(k + h * 1e-3); if (isFinite(l)) t(k - h * 1e-3, l); crta = false; if (isFinite(d)) t(k + h * 1e-3, d) } else { if (isFinite(fa)) t(a, fa); crta = false; if (isFinite(fb)) t(b, fb) } } }
      t(x, y); py = y; px = x } return s }
  function svg(F, w, { W = 640, H = 400, x = 'x', id = '' } = {}) {
    const [x0, x1, y0, y1] = w, X = v => (v - x0) / (x1 - x0) * W, Y = v => (y1 - v) / (y1 - y0) * H, sx = korak((x1 - x0) / (W / 62)), sy = korak((y1 - y0) / (H / 46)); let m = '', o = '', t = ''; const ax = Math.max(0, Math.min(W, X(0))), ay = Math.max(0, Math.min(H, Y(0)));
    for (let k = Math.ceil(x0 / sx); k * sx <= x1; k++) { const v = k * sx; m += `M${X(v).toFixed(1)} 0V${H}`; if (k && X(v) > 14 && X(v) < W - 18) t += `<text x="${X(v).toFixed(1)}" y="${ay > H - 20 ? ay - 7 : ay + 16}" text-anchor="middle">${br(v)}</text>` }
    for (let k = Math.ceil(y0 / sy); k * sy <= y1; k++) { const v = k * sy; m += `M0 ${Y(v).toFixed(1)}H${W}`; if (k && Y(v) > 20 && Y(v) < H - 8) t += `<text x="${ax < 38 ? ax + 6 : ax - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="${ax < 38 ? 'start' : 'end'}">${br(v)}</text>` }
    if (x0 < 0 && x1 > 0) o += `M${ax} ${H}V2m-4 7l4-7 4 7`; if (y0 < 0 && y1 > 0) o += `M0 ${ay}H${W - 2}m-7-4l7 4-7 4`; const e = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';').replace(/\\([a-z]+)/g, '$1');
    return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik funkcije"><path class="gm" d="${m}"/><path class="go" d="${o}"/><g class="gt">${t}${y0 < 0 && y1 > 0 ? `<text x="${W - 8}" y="${ay - 9 < 12 ? ay + 20 : ay - 9}" text-anchor="end" class="gi">${e(x)}</text>` : ''}${x0 < 0 && x1 > 0 ? `<text x="${ax + 10}" y="14" class="gi">y</text>` : ''}</g>${F.map((f, i) => `<path class="gk gk${i % 2}" d="${putanja(f, w, W, H)}"/>`).join('')}</svg>` }
  return { svg, okvir, br };
})();
if (typeof module !== 'undefined') module.exports = Grafik;
