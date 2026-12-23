
/* ---------- Jedinice: fizika i elektronika. U = 5 V, R = 2,2 kΩ → I = U/R ≈ 2,273 mA ---------- */
Racun.jedinice = (() => {
  // dimenzije redom: m, kg, s, A, K
  const OSN = { V: [2, 1, -3, -1, 0], A: [0, 0, 0, 1, 0], '\\Omega': [2, 1, -3, -2, 0], W: [2, 1, -3, 0, 0], F: [-2, -1, 4, 2, 0], H: [2, 1, -2, -2, 0], J: [2, 1, -2, 0, 0], N: [1, 1, -2, 0, 0], C: [0, 0, 1, 1, 0], T: [0, 1, -2, -1, 0], Wb: [2, 1, -2, -1, 0], S: [-2, -1, 3, 2, 0], Pa: [-1, 1, -2, 0, 0], m: [1, 0, 0, 0, 0], s: [0, 0, 1, 0, 0], K: [0, 0, 0, 0, 1], Hz: [0, 0, -1, 0, 0] };
  const PREF = { G: 9, M: 6, k: 3, m: -3, '\\mu': -6, n: -9, p: -12 }, PO = { 9: 'G', 6: 'M', 3: 'k', 0: '', '-3': 'm', '-6': '\\mu ', '-9': 'n', '-12': 'p' };
  const smePref = (j, e) => j === 'K' ? !e : j === 's' ? e <= 0 && e >= -9 : j === 'm' ? e <= 3 && e >= -9 : true;
  const TAB = {}; for (const [j, d] of Object.entries(OSN)) { TAB[j] = { j, e: 0, m: 1, d, p: '' }; for (const [p, e] of Object.entries(PREF)) if (smePref(j, e)) TAB[p + j] = { j, e, m: 1, d, p } }
  /* kucanje bez posebnih znakova: uA je µA, ohm i om su Ω */
  for (const [k, u] of Object.entries(TAB)) { if (u.p === '\\mu') TAB[k.replace('\\mu', 'u')] = u; if (u.j === '\\Omega') for (const w of ['ohm', 'om', 'oma']) TAB[k.replace('\\Omega', w).replace('\\mu', 'u')] = u }
  Object.assign(TAB, { g: { j: 'g', e: -3, m: 1, d: [0, 1, 0, 0, 0], p: '' }, kg: { j: 'g', e: 0, m: 1, d: [0, 1, 0, 0, 0], p: 'k' }, mg: { j: 'g', e: -6, m: 1, d: [0, 1, 0, 0, 0], p: 'm' }, cm: { j: 'm', e: -2, m: 1, d: OSN.m, p: 'c' }, dm: { j: 'm', e: -1, m: 1, d: OSN.m, p: 'd' }, h: { j: 'h', e: 0, m: 3600, d: OSN.s, p: '' }, min: { j: 'min', e: 0, m: 60, d: OSN.s, p: '' } });
  const SLOZ = [['\\mathrm{m/s}', [1, 0, -1, 0, 0]], ['\\mathrm{m/s^2}', [1, 0, -2, 0, 0]], ['\\mathrm{m^2}', [2, 0, 0, 0, 0]], ['\\mathrm{m^3}', [3, 0, 0, 0, 0]], ['\\mathrm{V/m}', [1, 1, -3, -1, 0]], ['\\mathrm{N/m}', [0, 1, -2, 0, 0]], ['\\mathrm{kg/m^3}', [-3, 1, 0, 0, 0]], ['\\mathrm{A/m}', [-1, 0, 0, 1, 0]], ['\\mathrm{kg\\,m/s}', [1, 1, -1, 0, 0]]];
  const slovo = o => /^[a-zA-Z]$/.test(o) || /^\\(alpha|beta|gamma|delta|epsilon|varepsilon|eta|theta|varphi|phi|lambda|mu|nu|rho|sigma|tau|omega|Omega|Delta|Phi|Psi|psi|xi|kappa)$/.test(o), broj = o => /^\d/.test(o || '');
  const FJ = /^\s*(sin|cos|tan|tg|ctg|cot|cotg|ln|log|exp|e|d|arcsin|arccos|arctan|arctg)\s*$/;
  /* 3\frac{m}{s} je isto što i 3 m/s, a \mathrm{m/s^2} su obična slova */
  const razvi = t => Racun._.znaci(t.replace(/\\(?:mathrm|text|mathit)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g, (m, w) => FJ.test(w) ? m : ' ' + w + ' ').replace(/(\d|\^\{-?\d+\})((?:\\[,;: ]|\s)*)\\frac\s*\{([a-zA-Z\\ ][a-zA-Z\\ ^{}\d]*?|1)\}\s*\{([a-zA-Z\\ ]+(?:\^\{?\d\}?)?)\}/g, (m, c, _, a, b) => c + (a === '1' ? '' : ' ' + a) + '/' + b + ' ')).flatMap(o => o[0] === '\u0002' ? [...o.slice(1, -1)] : [o]);
  const jedT = u => u.j === '\\Omega' ? (u.p === '\\mu' ? '\\mu ' : u.p ? '\\mathrm{' + u.p + '}' : '') + '\\Omega ' : u.p === '\\mu' ? '\\mu\\mathrm{' + u.j + '}' : '\\mathrm{' + u.p + u.j + '}';
  /* ime veličine na mestu i: slovo i indeks */
  function ime(T, i) { if (!slovo(T[i])) return null; let k = i + 1, s = T[i]; if (T[k] === '_') { k++; if (T[k] === '{') { let d = 0; do { if (T[k] === '{') d++; if (T[k] === '}') d--; if (!/[{}]/.test(T[k])) s += (s.includes('_') ? '' : '_') + T[k]; k++ } while (d && k < T.length) } else s += '_' + T[k++] } return [s, k] }
  function jedinica(T, i) { for (let n = 5; n; n--) { const q = T.slice(i, i + n); if (q.length < n || !q.every(slovo)) continue; const u = TAB[q.join('')]; if (u && T[i + n] !== '_') return [u, i + n] } return null }
  const stepenKraj = (T, i) => { if (T[i] !== '^') return i; if (T[i + 1] !== '{') return i + 2; let d = 0, k = i + 1; do { if (T[k] === '{') d++; if (T[k] === '}') d--; k++ } while (d && k < T.length); return k };
  /* oznake → delovi: niska, jedinica {u} ili zamenjena veličina {z} */
  function delovi(T, D) {
    const O = []; let kljuc = false; for (let i = 0; i < T.length;) {
      const o = T[i]; if (broj(o) && T[i - 1] !== '^' && T[i - 1] !== '{' || broj(o)) { let u = T[i - 1] !== '^' && jedinica(T, i + 1); if (u && !D[ime(T, i + 1)?.[0]] || u) { O.push('(', { n: o }); let k = i + 1; while (u) { O.push({ u: u[0] }); k = u[1]; const e = stepenKraj(T, k); O.push(...T.slice(k, e)); k = e; if (T[k] === '\\cdot' && jedinica(T, k + 1) && !D[ime(T, k + 1)?.[0]]) k++; u = jedinica(T, k); if (u && D[ime(T, k)?.[0]]) u = null } O.push(')'); kljuc = true; i = k; continue } O.push(o); i++; continue }
      if (slovo(o)) { const m = ime(T, i); if (D[m[0]]) { O.push({ z: D[m[0]] }); i = m[1]; kljuc = true; continue } if (o === 'e') { O.push(o); i++; continue } const u = jedinica(T, i); if (!u || !O.some(q => q.u) && !(T[i - 1] === '/' && broj(T[i - 2])) && !/10\^(\{-?\d+\}|-?\d+)$/.test(T.slice(0, i).join(''))) return null; kljuc = true; O.push({ u: u[0] }); i = u[1]; continue }
      if (o === '\\circ' || /^\\(begin|int|lim|sum|infty|pm|mp|Delta)/.test(o)) return null; O.push(o); i++ }
    return kljuc ? O : null }
  const mnoz = (u, b, l) => { let n = BigInt(u.m), d = 1n; if (u.e > 0) n *= 10n ** BigInt(u.e); else d *= 10n ** BigInt(-u.e); const p = b === undefined ? 0 : u.d[b]; if (p > 0) n *= BigInt(l) ** BigInt(p); else if (p) d *= BigInt(l) ** BigInt(-p); return '(\\frac{' + n + '}{' + d + '})' };
  const zaRacun = (O, b, l) => O.map(q => typeof q === 'string' ? q : q.n ? q.n.replace(/[.,]/, '{,}') + ' ' : q.u ? mnoz(q.u, b, l) : '(' + zaRacun(q.z.O, b, l) + ')').join(' ');
  const obrisi = s => s.replace(/\(\s*/g, '\\left(').replace(/\s*\)/g, '\\right)');
  /* prikaz: vrednost u osnovnim jedinicama ili kako je napisano */
  const brT = s => s.replace(/[.,]/, '{,}'), uSI = (n, us) => { if (us.length !== 1) return null; const u = us[0], v = +n.replace(',', '.') * u.m * 10 ** u.e, k = String(+v.toPrecision(12)); return !/e/.test(k) && k.length < 8 ? brT(k) : brT(n) + '\\cdot 10^{' + u.e + '}' };
  function prikaz(O, si) {
    let r = '', pv = false; // pv: upravo je upisana vrednost, pa sledeći činilac traži tačku
    const pre = () => { if (r && !/(?:[+\-=({[/^]|\\cdot|\\times)\s*$/.test(r) && !/\\(?!(?:pi|Omega)(?![a-z]))[a-zA-Z]+\s*$/.test(r)) r += '\\cdot ' };
    const vred = (v, sl) => { pre(); r += /^-/.test(v) && !/^$|[={(]\s*$/.test(r) || sl === '^' || /\/\s*$/.test(r) && /cdot/.test(v) ? '\\left(' + v + '\\right)' : v; pv = true };
    for (let i = 0; i < O.length; i++) { const q = O[i];
      if (q.z) { vred(si ? q.z.si || brT(q.z.dec) : q.z.tekst, O[i + 1]); continue }
      if (q === '(' && O[i + 1]?.n) { let k = i + 1; const n = O[k++].n, ost = [], us = []; while (O[k] !== ')') { ost.push(O[k]); if (O[k].u) us.push(O[k].u); k++ } const m = si && ost.length === us.length ? uSI(n, us) : null; vred(m !== null ? m : si ? [brT(n), ...us.filter(u => u.e).map(u => '10^{' + u.e + '}')].join('\\cdot ') : brT(n) + '\\,' + ost.map(w => w.u ? jedT(w.u) : w).join(''), O[k + 1]); i = k; continue }
      if (q.u) { r += si ? q.u.m > 1 ? q.u.m : q.u.e ? '10^{' + q.u.e + '}' : '1' : jedT(q.u); continue }
      if (broj(q)) { if (pv) pre(); r += brT(q); pv = false; continue }
      if (pv && slovoIli(q)) pre(); pv = false; r += q === '(' ? '\\left(' : q === ')' ? '\\right)' : q + (/^\\[a-zA-Z]/.test(q) ? ' ' : '') }
    if (si) r = r.replace(/\/1(?:\^\{?-?\d+\}?)?(?!\d|\{,\})/g, ''); return r }
  const slovoIli = o => typeof o === 'string' && (/^\\(frac|sqrt|pi|sin|cos|tan|ln)/.test(o) || broj(o) || o === 'e');
  function dimenzija(O) { const v = Racun.broj(zaRacun(O)); if (!v) return { greska: 'Ovaj izraz ne umem da izračunam.' }; if (!v.v) return { v, d: null }; const d = []; for (let b = 0; b < 5; b++) { const a = Racun.broj(zaRacun(O, b, 2)), c = Racun.broj(zaRacun(O, b, 3)); if (!a || !c) return { greska: 'Jedinice se ne slažu.' }; const p = Math.log2(a.v / v.v), q = Math.log(c.v / v.v) / Math.log(3); if (!(Math.abs(p - q) < 1e-7)) return new Set((JSON.stringify(O).match(/"j":"[^"]+"/g) || [])).size < 2 ? null : { greska: 'Jedinice se ne slažu. Proveri da li sabiraš iste veličine, na primer volte sa voltima.' }; const r = Math.round(p * 2) / 2; if (Math.abs(r - p) > 1e-7) return { greska: 'Jedinice se ne slažu.' }; d.push(r + 0) } return { v, d } }
  const isto = (a, b) => a.every((q, i) => q === b[i]);
  function zapis(v, d, L, O) {
    const cif = m => { const D = String(+m.toPrecision(13)), k = +m.toFixed(3), p = String(+m.toFixed(10)); return [k === +D ? '=' : '\\approx ', brT(String(k)), brT(p), k === +p ? '=' : '\\approx '] };
    let j = '', e = 0, m = v; if (d && d.some(Boolean)) {
      if (isto(d, OSN.Hz)) { const w = L?.startsWith('\\omega'); j = w ? '\\mathrm{rad/s}' : /^(f|\\nu)/.test(L || '') || JSON.stringify(O).includes('"Hz"') ? 'Hz' : '\\mathrm{s^{-1}}' } else if (isto(d, [0, 1, 0, 0, 0])) j = 'g'; else j = Object.keys(OSN).find(k => k !== 'Hz' && isto(d, OSN[k])) || SLOZ.find(q => isto(d, q[1]))?.[0] || ['m', 'kg', 's', 'A', 'K'].map((q, i) => d[i] ? '\\mathrm{' + q + '}' + (d[i] === 1 ? '' : '^{' + d[i] + '}') : '').filter(Boolean).join('\\,');
      if (j === 'g') { const a = Math.abs(v); if (a >= 1 || !a) j = '\\mathrm{kg}'; else if (a >= 1e-3) { m = v * 1e3; j = '\\mathrm{g}' } else { m = v * 1e6; j = '\\mathrm{mg}' } }
      else if (OSN[j]) { e = v ? Math.max(-12, Math.min(9, Math.floor(Math.log10(Math.abs(v) * (1 + 1e-12)) / 3) * 3)) : 0; while (!smePref(j, e)) e += e > 0 ? -3 : 3; m = v / 10 ** e; j = jedT({ j, p: PO[e].trim() }) } }
    let ex = 0; if (m && (Math.abs(m) < .01 || Math.abs(m) >= 1e6)) { ex = Math.floor(Math.log10(Math.abs(m)) / 3) * 3; m /= 10 ** ex } const [o1, k, p, o2] = cif(m), r = (ex ? '\\cdot 10^{' + ex + '}' : '') + (j ? '\\,' + j : ''); return [...new Map([[k, o1 + k + r], [p, o2 + p + r]]).values()] }
  /* osnovna jedinica uz međurezultat */
  const osnJ = (d, f) => { if (!d || !d.some(Boolean)) return ''; const j = Object.keys(OSN).find(k => k !== 'Hz' && isto(d, OSN[k])); if (isto(d, OSN.g || [0, 1, 0, 0, 0])) return '\\,\\mathrm{kg}'; const m = /\\,/.exec(f); return j ? '\\,' + jedT({ j, p: '' }) : m ? f.slice(m.index).replace('\\mathrm{kHz}', '\\mathrm{Hz}').replace(/\{[MG]Hz\}/, '{Hz}') : '' };
  const podeli = (T, r) => { const D = [[]]; let d = 0; for (const o of T) { if (/^[{([]$/.test(o)) d++; if (/^[})\]]$/.test(o)) d--; if (!d && r.test(o)) D.push([]); else D.at(-1).push(o) } return D.filter(q => q.length) };
  function strane(T, D) { if (T.some(o => /^([<>]|\\(le|ge|ne|lt|gt|leq|geq|neq|Rightarrow|Leftrightarrow))$/.test(o))) return null; const S = podeli(T, /^(=|\\approx)$/); let L = null; if (S.length && T.some(o => /^(=|\\approx)$/.test(o))) { const m = ime(S[0], 0); if (!m || m[1] !== S[0].length) return null; L = [m[0], S[0]]; S.shift() } return { L, S } }
  /* veličine zadate u redovima iznad */
  function zadato(redovi) { const D = {}; for (const t of redovi) { let T; try { T = razvi(t) } catch { continue } for (const q of podeli(T, /^(,|;|\\\\)$/)) { const s = strane(q, D); if (!s?.L || !s.S.length) continue; for (const w of s.S) { let O = delovi(w, D); if (!O && !w.some(slovo) && Racun.broj(w.join(' '))) O = w; if (!O) continue; const r = dimenzija(O); if (!r || r.greska) break; const z = zapis(r.v.v, r.d, s.L[0], O)[0].replace(/^(=|\\approx )/, ''); const lit = O.length === 4 && O[1].n && O[2].u; D[s.L[0]] = { O, tekst: lit || !O.some(q => q.u || q.z) ? prikaz(O) : z, si: lit ? prikaz(O, true) : '', dec: String(+r.v.v.toPrecision(10)) }; break } } } return D }
  function resi(t, iznad = []) { try {
    const D = zadato(iznad), T = razvi(t.replace(/=\s*$/, '')), s = strane(T, D); if (!s) return null; if (s.L) delete D[s.L[0]]; let O = null; for (const w of s.S) if (O = delovi(w, D)) break; if (!O) return null; const Lt = s.L ? s.L[1].map(o => o + (/^\\/.test(o) ? ' ' : '')).join('') + '=' : '', r = dimenzija(O); if (!r || r.greska) return r;
    const K = [], ime_ = !!O.find(q => q.z), pr = JSON.stringify(O).match(/"e":-?[1-9]/) || JSON.stringify(O).includes('"m":60') || JSON.stringify(O).includes('"m":3600'); if (ime_) K.push({ o: 'Zamenimo zadate vrednosti.', t: Lt + prikaz(O) }); if (pr) K.push({ o: 'Sve prebacimo u osnovne jedinice, bez prefiksa.', t: Lt + prikaz(O, true) });
    const F = zapis(r.v.v, r.d, s.L?.[0], O); K.push({ o: 'Izračunamo. Zaokružuje se samo konačan rezultat, ne i međurezultati.', t: Lt + (r.v.d ? brT(String(+r.v.v.toPrecision(13))) : r.v.t) + osnJ(r.d, F[0]) });
    if (K.length === 1 && O.length === 4 && O[1].n && F.some(f => razvi(f.replace(/^=|^\\approx /, '')).join('') === s.S[0].join(''))) return null;
    const pun = Lt ? Lt.slice(0, -1) : prikaz(O); return { koraci: K, oblici: F.map(f => pun + f), rez: [pun + F[0]], provereno: true, napomena: r.d?.some(Boolean) && !Object.values(OSN).some(q => isto(r.d, q)) && !SLOZ.some(q => isto(r.d, q[1])) && !isto(r.d, [0, 1, 0, 0, 0]) ? 'Jedinica rezultata nije uobičajena. Proveri da li je uz svaku zadatu vrednost upisana jedinica.' : '' } } catch (e) { return null } }
  /* isti red bez jedinica, u osnovnim jedinicama, za proveru postupka */
  function bez(t, iznad = []) { try { const T = razvi(t), D = zadato(iznad), P = []; let s = [], bilo = false; const zav = () => { if (!s.length) return; const m = ime(s, 0), O = !P.length && m && m[1] === s.length ? null : delovi(s, D); if (O) { bilo = true; P.push(zaRacun(O)) } else P.push(s.join(' ')); s = [] }; for (const o of T) if (/^(=|\\approx)$/.test(o)) { zav(); P.push(o) } else s.push(o); zav(); return bilo ? P.join(' ') : t } catch { return t } }
  /* vrednost sa jedinicom: [kratko, puno], svako počinje sa = ili ≈ */
  const vel = (v, j) => zapis(v, OSN[j], '', []);
  return { resi, bez, vel } })();
