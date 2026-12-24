/* Računanje sa postupkom: tačni razlomci i simboli, bez interneta. Svaki rezultat se pre prikaza proverava brojčano.
   Racun.vrsta(tex) → šta može; Racun.resi(tex, radnja, opcije) → {naslov, koraci:[{o,t}], rez, napomena, provereno} ili {greska}
   Datoteka racun.js nastaje spajanjem delova iz foldera racun/ (napravi.py). */
const Racun = (() => {
  class Greska extends Error {}
  const stani = m => { throw new Greska(m) };

  /* ================= tačni brojevi i izrazi ================= */
  const nzd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a };
  const N = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (!d) stani('Deljenje nulom nije dozvoljeno.'); if (d < 0n) { n = -n; d = -d } const g = nzd(n, d) || 1n; return { t: 'n', n: n / g, d: d / g } };
  const V = v => ({ t: 'v', v }), O = N(0), J = N(1), M1 = N(-1), D2 = N(2), POLA = N(1, 2), PI = V('π'), E = V('e');
  const jeN = a => a.t === 'n', jeC = a => a.t === 'n' && a.d === 1n, je0 = a => a.t === 'n' && !a.n, je1 = a => a.t === 'n' && a.n === 1n && a.d === 1n, neg = a => a.t === 'n' && a.n < 0n, br = a => Number(a.n) / Number(a.d);
  const jeE = a => a.t === 'v' && a.v === 'e', konst = a => a.t === 'v' && (a.v === 'e' || a.v === 'π');
  const nA = (a, b) => N(a.n * b.d + b.n * a.d, a.d * b.d), nM = (a, b) => N(a.n * b.n, a.d * b.d), nD = (a, b) => N(a.n * b.d, a.d * b.n), nCmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0 };
  const nPow = (a, k) => { if (k > 4000 || k < -4000) stani('Stepen je prevelik.'); return k >= 0 ? N(a.n ** BigInt(k), a.d ** BigInt(k)) : a.n ? N(a.d ** BigInt(-k), a.n ** BigInt(-k)) : stani('Deljenje nulom nije dozvoljeno.') };
  const key = a => a.k ??= a.t === 'n' ? '#' + a.n + '/' + a.d : a.t === 'v' ? a.v : a.t === '^' ? '(' + key(a.b) + '^' + key(a.e) + ')' : a.t === 'f' ? a.f + '[' + key(a.x) + ']' : a.t + '{' + a.a.map(key).join(',') + '}';
  const ist = (a, b) => key(a) === key(b), po = (a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0;
  const ima = (a, x) => a.t === 'v' ? a.v === x : a.t === 'n' ? false : a.t === '^' ? ima(a.b, x) || ima(a.e, x) : a.t === 'f' ? ima(a.x, x) : a.a.some(q => ima(q, x));
  const slova = (a, s = new Set()) => { if (a.t === 'v') { if (!konst(a)) s.add(a.v) } else if (a.t === '^') { slova(a.b, s); slova(a.e, s) } else if (a.t === 'f') slova(a.x, s); else if (a.a) a.a.forEach(q => slova(q, s)); return s };
  const velicina = a => a.t === 'n' ? (a.d === 1n ? 1 : 2) + String(a.n).length / 6 + String(a.d).length / 6 : a.t === 'v' ? 1 : a.t === '^' ? 1 + velicina(a.b) + velicina(a.e) : a.t === 'f' ? 1 + velicina(a.x) : a.a.reduce((s, q) => s + velicina(q) + .5, 0);
  const koef = a => a.t === 'n' ? [a, J] : a.t === '*' && jeN(a.a[0]) ? [a.a[0], a.a.length === 2 ? a.a[1] : { t: '*', a: a.a.slice(1) }] : [J, a];

  function zbir(L) {
    const M = new Map(); let c = O;
    const dodaj = q => { if (q.t === '+') return q.a.forEach(dodaj); if (jeN(q)) { c = nA(c, q); return } const [k, r] = koef(q), h = key(r), s = M.get(h); M.set(h, s ? [nA(s[0], k), r] : [k, r]) }; L.forEach(dodaj);
    const out = []; for (const [k, r] of M.values()) if (k.n) out.push(je1(k) ? r : r.t === '*' ? { t: '*', a: [k, ...r.a] } : { t: '*', a: [k, r] }); if (c.n) out.push(c);
    return !out.length ? O : out.length === 1 ? out[0] : { t: '+', a: out.sort(po) } }

  function proizvod(L) {
    let c = J; const M = new Map(), kor = new Map(); let opet = false;
    const dodaj = q => { if (q.t === '*') return q.a.forEach(dodaj); if (jeN(q)) { c = nM(c, q); return }
      const [b, e] = q.t === '^' ? [q.b, q.e] : [q, J];
      if (jeN(b) && jeN(e) && b.n > 0n) { const h = key(e); kor.set(h, [kor.has(h) ? nM(kor.get(h)[0], b) : b, e]); return }
      const h = key(b), s = M.get(h); M.set(h, s ? [b, zbir([s[1], e])] : [b, e]) }; L.forEach(dodaj);
    if (je0(c)) return O;
    const out = [], stavi = x => { if (jeN(x)) c = nM(c, x); else if (x.t === '*') { for (const y of x.a) if (jeN(y)) c = nM(c, y); else { out.push(y); opet = true } } else out.push(x) };
    for (const [b, e] of kor.values()) stavi(stepen(b, e)); for (const [b, e] of M.values()) stavi(stepen(b, e));
    if (je0(c)) return O; if (opet && out.length > 1) { const h = out.map(x => key(x.t === '^' ? x.b : x)); if (new Set(h).size < h.length) return proizvod([c, ...out]) }
    if (!out.length) return c; out.sort(po); if (out.length === 1 && je1(c)) return out[0];
    return { t: '*', a: je1(c) ? out : [c, ...out] } }

  const MALI = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n, 67n, 71n, 73n, 79n, 83n, 89n, 97n];
  /* n = vᑫ·u: izvlači iz korena sve što može */
  function izKorena(n, q) { let v = 1n, u = n; const Q = BigInt(q), r = BigInt(Math.round(Number(n) ** (1 / q))); if (r > 1n && r ** Q === n) return [r, 1n]; for (const p of MALI) { const P = p ** Q; while (u % P === 0n) { u /= P; v *= p } } for (let p = 101n; p < 2000n && p ** Q <= u; p += 2n) { const P = p ** Q; while (u % P === 0n) { u /= P; v *= p } } return [v, u] }

  function stepen(b, e) {
    if (je0(e)) { if (je0(b)) stani('Izraz 0⁰ nije određen.'); return J } if (je1(e)) return b; if (je1(b)) return J;
    if (je0(b)) { if (jeN(e)) return e.n > 0n ? O : stani('Deljenje nulom nije dozvoljeno.'); return { t: '^', b, e } }
    if (jeN(b) && jeN(e)) {
      if (e.d === 1n) return nPow(b, Number(e.n));
      const q = Number(e.d); if (q > 60) return { t: '^', b, e };
      if (b.n < 0n) { if (e.d % 2n) { const r = stepen(N(-b.n, b.d), e); return e.n % 2n ? proizvod([M1, r]) : r } return { t: '^', b, e } }
      let fl = e.n / e.d; if (e.n < 0n) fl -= 1n; const r = e.n - fl * e.d, Q = e.d; let sp = nPow(b, Number(fl)); /* imenilac se racionališe */
      const un = (b.n ** r) * (b.d ** (r * (Q - 1n))); sp = nD(sp, N(b.d ** r)); const [v, u] = izKorena(un, q); sp = nM(sp, N(v)); if (u === 1n) return sp;
      let eb = N(1n, Q), ub = u; for (let g = q; g > 1; g--) if (q % g === 0) { const rt = BigInt(Math.round(Number(u) ** (1 / g))); if (rt > 1n && rt ** BigInt(g) === u) { ub = rt; eb = N(BigInt(g), Q); break } }
      const K = { t: '^', b: N(ub), e: eb }; return je1(sp) ? K : { t: '*', a: [sp, K] } }
    if (b.t === '^') { const [bb, be] = [b.b, b.e]; if (jeC(e) || konst(bb) || jeN(bb) && bb.n > 0n) return stepen(bb, be.t === '+' && jeN(e) ? zbir(be.a.map(q => proizvod([q, e]))) : proizvod([be, e]));
      if (jeN(be) && jeN(e)) { if (be.d === 1n && be.n % 2n === 0n) return stepen(fun('abs', bb), nM(be, e)); if (be.d % 2n === 0n) return stepen(bb, nM(be, e)); if (be.d === 1n && be.n % 2n && e.d % 2n) return stepen(bb, nM(be, e)) } return { t: '^', b, e } }
    if (b.t === '*') { if (jeC(e)) return proizvod(b.a.map(q => stepen(q, e)));
      /* napolje idu samo sigurno pozitivni činioci */
      const van = [], u = []; for (const q of b.a) { if (jeN(q)) { if (q.n < 0n) { if (q.n !== -q.d) van.push(N(-q.n, q.d)); u.push(M1) } else van.push(q) } else if (konst(q) || q.t === '^' && (jeE(q.b) || jeN(q.b) && q.b.n > 0n)) van.push(q); else u.push(q) }
      if (van.length) { const U = proizvod(u); return proizvod([...van.map(q => stepen(q, e)), je1(U) ? J : stepen(U, e)]) }
      if (jeN(e) && e.d % 2n === 0n) { const par = u.filter(q => q.t === '^' && jeC(q.e) && q.e.n % 2n === 0n), dr = u.filter(q => !par.includes(q)); if (par.length) return proizvod([...par.map(q => stepen(q, e)), dr.length ? stepen(proizvod(dr), e) : J]) } return { t: '^', b, e } }
    if (jeE(b)) { /* e^{k ln u} = u^k */ const T = e.t === '+' ? e.a : [e], iz = [], os = []; for (const q of T) { const F = q.t === '*' ? q.a : [q], i = F.findIndex(y => y.t === 'f' && y.f === 'ln'); if (i >= 0 && F.every((y, k) => k === i || jeN(y))) iz.push(stepen(F[i].x, proizvod(F.filter((_, k) => k !== i)))); else os.push(q) } if (iz.length) return proizvod([...iz, os.length ? stepen(E, zbir(os)) : J]) }
    if (b.t === 'f' && b.f === 'abs' && jeC(e) && e.n % 2n === 0n) return stepen(b.x, e);
    if (b.t === '+' && jeN(e) && e.d !== 1n) { const [c, r] = sadrzalac(b); if (!je1(c) && c.n > 0n) return proizvod([stepen(c, e), { t: '^', b: r, e }]) }
    return { t: '^', b, e } }

  /* Zajednički brojni činilac zbira: 4x+8 → 4(x+2) */
  function sadrzalac(a) { if (a.t !== '+') return koef(a); let n = 0n, d = 1n; for (const q of a.a) { const [k] = koef(q); n = nzd(n, k.n); d = d * k.d / nzd(d, k.d) } const c = N(n || 1n, d); return [c, je1(c) ? a : zbir(a.a.map(q => proizvod([nD(J, c), q])))] }
  const minus = a => a.t === '+' ? zbir(a.a.map(q => proizvod([M1, q]))) : proizvod([M1, a]), razl = (a, b) => zbir([a, minus(b)]), kol = (a, b) => je0(b) ? stani('Deljenje nulom nije dozvoljeno.') : proizvod([a, stepen(b, M1)]), koren = (a, n = 2) => stepen(a, N(1, n));
  const vodeciMinus = a => { if (jeN(a)) return a.n < 0n; if (a.t === '*') return jeN(a.a[0]) && a.a[0].n < 0n; if (a.t === '+') { const s = a.a.filter(q => !jeN(q)); return s.length ? s.every(vodeciMinus) : false } return false };

  const TRIG = [['0', () => O, () => J], ['1/6', () => POLA, () => kol(koren(N(3)), D2)], ['1/4', () => kol(koren(D2), D2), () => kol(koren(D2), D2)], ['1/3', () => kol(koren(N(3)), D2), () => POLA], ['1/2', () => J, () => O]];
  const pii = a => { if (je0(a)) return O; const [k, r] = koef(a); return ist(r, PI) ? k : null };
  function trig(k) { // [sin, cos] ugla kπ za poznate uglove
    let q = N(((k.n % (2n * k.d)) + 2n * k.d) % (2n * k.d), k.d), ss = 1, sc = 1; if (nCmp(q, J) >= 0) { q = nA(q, M1); ss = -1; sc = -1 } if (nCmp(q, POLA) > 0) { q = nA(J, nM(q, M1)); sc = -sc }
    const r = TRIG.find(x => x[0] === (q.d === 1n ? String(q.n) : q.n + '/' + q.d)); return r && [proizvod([N(ss), r[1]()]), proizvod([N(sc), r[2]()])] }

  /* 1 ili −1 kad je zbir stalno istog znaka: ax²+bx+c sa D<0 ili zbir pozitivnih */
  function poz(x) { const p = q => jeN(q) ? Math.sign(br(q)) : q.t === '*' ? q.a.reduce((s, y) => s * p(y), 1) : q.t === '^' && (jeE(q.b) || jeN(q.b) && q.b.n > 0n || jeN(q.e) && q.e.d === 2n || q.t === '^' && jeC(q.e) && q.e.n % 2n === 0n) || q.t === 'f' && q.f === 'abs' ? 1 : 0; const S_ = x.a.map(p); if (S_.every(v => v > 0) && x.a.some(jeN)) return 1; if (S_.every(v => v < 0) && x.a.some(jeN)) return -1; const s = [...slova(x)]; if (s.length !== 1 || x.a.length > 3) return 0; const P = polinom(x, s[0]); if (rac(P) && P.length === 3) { const D = nA(nM(P[1], P[1]), nM(N(-4), nM(P[0], P[2]))); if (D.n < 0n) return P[2].n > 0n ? 1 : -1 } return 0 }
  function fun(f, x) {
    if (f === 'sqrt') return koren(x);
    if (f === 'abs') { if (jeN(x)) return x.n < 0n ? minus(x) : x; if (!slova(x).size) { const v = ev(x); if (isFinite(v)) return v < 0 ? minus(x) : x } if (x.t === '*') { const [k, r] = koef(x); if (!je1(k)) return proizvod([fun('abs', k), fun('abs', r)]) } if (x.t === 'f' && x.f === 'abs' || x.t === '^' && jeE(x.b) || x.t === '^' && jeC(x.e) && x.e.n % 2n === 0n) return x; if (x.t === '+') { const p = poz(x); if (p) return p > 0 ? x : minus(x) } if (vodeciMinus(x)) return fun('abs', minus(x)); return { t: 'f', f, x } }
    if (f === 'ln') { if (jeN(x)) { if (x.n <= 0n) stani('Logaritam postoji samo za pozitivne brojeve.'); if (je1(x)) return O; if (x.n === 1n) return minus(fun('ln', N(x.d))); if (x.d === 1n) for (let k = 60; k > 1; k--) { const r = BigInt(Math.round(Number(x.n) ** (1 / k))); if (r > 1n && r ** BigInt(k) === x.n) return proizvod([N(k), fun('ln', N(r))]) } } if (jeE(x)) return J; if (x.t === '^' && (jeE(x.b) || jeN(x.b) && x.b.n > 0n)) return proizvod([x.e, fun('ln', x.b)]); return { t: 'f', f, x } }
    if (f === 'sin' || f === 'cos' || f === 'tg' || f === 'ctg') {
      const k = pii(x), r = k && trig(k); if (r) { if (f === 'sin') return r[0]; if (f === 'cos') return r[1]; if (je0(f === 'tg' ? r[1] : r[0])) stani((f === 'tg' ? 'Tangens' : 'Kotangens') + ' tog ugla nije definisan.'); return f === 'tg' ? kol(r[0], r[1]) : kol(r[1], r[0]) }
      if (x.t === '+') { const i = x.a.findIndex(q => { const k = pii(q); return k && k.d === 1n }); if (i >= 0) { const kk = pii(x.a[i]), os = fun(f, zbir(x.a.filter((_, j) => j !== i))); return (f === 'sin' || f === 'cos') && kk.n % 2n ? minus(os) : os } }
      if (vodeciMinus(x)) { const r = fun(f, minus(x)); return f === 'cos' ? r : minus(r) }
      if (x.t === 'f' && x.f === 'a' + f) return x.x; return { t: 'f', f, x } }
    if (f === 'asin' || f === 'acos' || f === 'atg' || f === 'actg') {
      if (!slova(x).size) { const v = ev(x); if ((f === 'asin' || f === 'acos') && Math.abs(v) > 1 + 1e-12) stani('Arkus ' + (f === 'asin' ? 'sinus' : 'kosinus') + ' postoji samo za brojeve od −1 do 1.');
        const w = f === 'asin' ? Math.asin(v) : f === 'acos' ? Math.acos(v) : f === 'atg' ? Math.atan(v) : Math.PI / 2 - Math.atan(v), q = Math.round(w / Math.PI * 12); if (Math.abs(q / 12 * Math.PI - w) < 1e-13) { const r = proizvod([N(q, 12), PI]); try { if (Math.abs(ev(fun(f.slice(1), r)) - v) < 1e-13) return r } catch { /* nedefinisano */ } } }
      if ((f === 'asin' || f === 'atg') && vodeciMinus(x)) return minus(fun(f, minus(x))); return { t: 'f', f, x } }
    if (f === 'sh') return kol(razl(stepen(E, x), stepen(E, minus(x))), D2); if (f === 'ch') return kol(zbir([stepen(E, x), stepen(E, minus(x))]), D2); if (f === 'th') return kol(fun('sh', x), fun('ch', x));
    if (f === 'fakt') { if (jeC(x) && x.n >= 0n && x.n <= 300n) { let r = 1n; for (let i = 2n; i <= x.n; i++) r *= i; return N(r) } if (jeN(x)) stani('Faktorijel ovde radi samo za cele brojeve od 0 do 300.'); return { t: 'f', f, x } }
    return { t: 'f', f, x } }

  /* Brojčana vrednost; NaN kad izraz nije definisan u realnim brojevima. */
  function ev(a, o = {}) {
    switch (a.t) {
      case 'n': return br(a); case 'v': return a.v === 'π' ? Math.PI : a.v === 'e' ? Math.E : o[a.v] ?? NaN;
      case '+': { let s = 0; for (const q of a.a) s += ev(q, o); return s } case '*': { let s = 1; for (const q of a.a) s *= ev(q, o); return s }
      case '^': { const b = ev(a.b, o); if (jeN(a.e) && a.e.d !== 1n && b < 0) return a.e.d % 2n ? (a.e.n % 2n ? -1 : 1) * (-b) ** br(a.e) : NaN; const e = ev(a.e, o); return b === 0 && e < 0 ? NaN : b ** e }
      case 'f': { const x = ev(a.x, o); switch (a.f) { case 'sin': return Math.sin(x); case 'cos': return Math.cos(x); case 'tg': return Math.tan(x); case 'ctg': return 1 / Math.tan(x); case 'ln': return x > 0 ? Math.log(x) : NaN; case 'abs': return Math.abs(x); case 'asin': return Math.asin(x); case 'acos': return Math.acos(x); case 'atg': return Math.atan(x); case 'actg': return Math.PI / 2 - Math.atan(x); case 'fakt': { if (x < 0 || x > 170 || x % 1) return NaN; let r = 1; for (let i = 2; i <= x; i++) r *= i; return r } } } } return NaN }

  /* Zamena promenljive ili podizraza; x⁴ → u² kad je u = x². */
  function zameni(a, x, r) {
    const X = typeof x === 'string' ? V(x) : x, kx = key(X);
    const f = q => { if (key(q) === kx) return r; if (q.t === 'n' || q.t === 'v') return q; if (q.t === '+') return zbir(q.a.map(f)); if (q.t === '*') { if (X.t === '*') { const [k, s] = koef(q), [k2, s2] = koef(X); if (ist(s, s2)) return proizvod([nD(k, k2), r]) } return proizvod(q.a.map(f)) }
      if (q.t === '^') { if (X.t === '^' && ist(q.b, X.b)) { const inv = stepen(X.e, M1), m = proizvod([q.e, inv]); if (jeC(m)) return stepen(r, m); if (q.e.t === '+') { const z = q.e.a.map(y => [y, proizvod([y, inv])]); if (z.some(y => jeC(y[1]))) return proizvod(z.map(([y, m]) => jeC(m) ? stepen(r, m) : stepen(f(q.b), y))) } } return stepen(f(q.b), f(q.e)) } return fun(q.f, f(q.x)) }; return f(a) }

  const puta = (a, b) => { const A = a.t === '+' ? a.a : [a], B = b.t === '+' ? b.a : [b]; if (A.length * B.length > 4000) stani('Izraz je predugačak za računanje.'); return zbir(A.flatMap(x => B.map(y => proizvod([x, y])))) };
  function razvij(a) {
    if (a.t === 'n' || a.t === 'v') return a; if (a.t === 'f') return fun(a.f, razvij(a.x)); if (a.t === '+') return zbir(a.a.map(razvij));
    if (a.t === '^') { const b = razvij(a.b), e = razvij(a.e); if (jeC(e) && b.t === '+' && e.n > 1n && e.n <= 16n) { let r = b; for (let i = 1n; i < e.n; i++) r = puta(r, b); return r } return stepen(b, e) }
    let r = J; for (const q of a.a) r = puta(r, razvij(q)); return r }

  /* ================= zapis u LaTeX ================= */
  const FT = { sin: '\\sin', cos: '\\cos', tg: '\\operatorname{tg}', ctg: '\\operatorname{ctg}', ln: '\\ln', asin: '\\arcsin', acos: '\\arccos', atg: '\\operatorname{arctg}', actg: '\\operatorname{arcctg}' };
  const GRC = Object.fromEntries('alpha beta gamma delta varepsilon epsilon theta lambda mu nu xi rho sigma tau varphi phi chi psi omega eta zeta kappa Gamma Delta Theta Lambda Sigma Phi Psi Omega varrho vartheta'.split(' ').map(g => [g, 1]));
  const brTex = a => a.d === 1n ? String(a.n) : (a.n < 0n ? '-' : '') + '\\frac{' + (a.n < 0n ? -a.n : a.n) + '}{' + a.d + '}';
  const uz = (a, b) => a + (/\\[a-zA-Z]+$/.test(a) && /^[a-zA-Z]/.test(b) ? ' ' : '') + b, zag = s => '\\left(' + s + '\\right)';
  const red = a => { if (jeN(a)) return -1; if (a.t === 'v') return konst(a) ? -.5 : 1; if (a.t === '^') return jeN(a.e) ? jeN(a.b) ? -.4 : red(a.b) * br(a.e) : 60; if (a.t === 'f') return .3; if (a.t === '*') return a.a.reduce((s, q) => s + (jeN(q) ? 0 : Math.max(red(q), -.2)), 0); return Math.max(...a.a.map(red)) };
  function tex(a) {
    switch (a.t) {
      case 'n': return brTex(a); case 'v': return a.v === 'π' ? '\\pi' : a.v;
      case '+': return a.a.map((q, i) => [q, red(q), i]).sort((x, y) => y[1] - x[1] || vodeciMinus(x[0]) - vodeciMinus(y[0]) || x[2] - y[2]).sort((x, y) => a.a.length === 2 ? vodeciMinus(x[0]) - vodeciMinus(y[0]) : 0).map(([q], i) => { const s = tex(q); return i && s[0] !== '-' ? '+' + s : s }).join('');
      case '^': return stepTex(a.b, a.e);
      case 'f': return a.f === 'abs' ? '\\left|' + tex(a.x) + '\\right|' : a.x.t === 'f' && a.x.f === 'abs' ? FT[a.f] + tex(a.x) : a.f === 'fakt' ? (a.x.t === 'v' ? tex(a.x) : zag(tex(a.x))) + '!' : uz(FT[a.f], a.x.t === 'v' || jeC(a.x) && a.x.n >= 0n || a.x.t === '^' && a.x.b.t === 'v' && !konst(a.x.b) && jeC(a.x.e) && a.x.e.n > 0n || a.x.t === '*' && !vodeciMinus(a.x) && a.x.a.every(q => jeC(q) || q.t === 'v') ? tex(a.x) : zag(tex(a.x)));
      case '*': return proTex(a) } return '?' }
  function stepTex(b, e, bez) {
    if (jeN(e) && e.n < 0n || !jeN(e) && !jeE(b) && vodeciMinus(e)) return '\\frac{1}{' + tex(stepen(b, minus(e))) + '}';
    if (jeN(e) && e.d !== 1n && e.d < 20n) return '\\sqrt' + (e.d === 2n ? '' : '[' + e.d + ']') + '{' + tex(e.n === 1n ? b : { t: '^', b, e: N(e.n) }) + '}';
    if (b.t === 'f' && FT[b.f] && jeC(e) && e.n > 0n) { const s = tex(b), z = FT[b.f]; return z + '^{' + e.n + '}' + s.slice(z.length).trimStart() }
    const s = tex(b); return (b.t === 'v' || jeN(b) && b.d === 1n && b.n >= 0n || b.t === 'f' && b.f === 'abs' ? s : zag(s)) + '^{' + tex(e) + '}' }
  function proTex(a) {
    let [k, r] = koef(a); const F = r.t === '*' ? r.a : [r], g = [], d = []; for (const q of F) if (q.t === '^' && jeN(q.e) && q.e.n < 0n) d.push(stepen(q.b, nM(q.e, M1))); else if (q.t === '^' && !jeN(q.e) && vodeciMinus(q.e) && (!jeE(q.b) || F.some(y => y !== q && y.t === '^' && jeN(y.e) && y.e.n < 0n))) d.push(stepen(q.b, minus(q.e))); else g.push(q);
    const mi = k.n < 0n ? '-' : ''; k = N(mi ? -k.n : k.n, k.d); const L = d.findIndex(q => q.t === 'f' && q.f === 'ln' && jeC(q.x)), G = g.findIndex(q => q.t === 'f' && q.f === 'ln');
    if (L >= 0 && G >= 0) { const os = '\\log' + (d[L].x.n === 10n ? '' : '_{' + d[L].x.n + '}'), lg = uz(os, g[G].x.t === 'v' || jeC(g[G].x) ? tex(g[G].x) : zag(tex(g[G].x))), ost = proizvod([k, ...g.filter((_, i) => i !== G), ...d.filter((_, i) => i !== L).map(q => stepen(q, M1))]); return mi + (je1(ost) ? '' : (ost.t === '+' ? zag(tex(ost)) : tex(ost)) + '\\cdot ') + lg }
    const rang = q => q.t === '^' && jeN(q.b) ? 1 : q.t === 'v' ? (q.v === 'π' ? 2 : q.v === 'e' ? 2.5 : 3) : q.t === '^' && q.b.t === 'v' ? (jeN(q.e) && q.e.d === 1n ? 3 : 4) : q.t === '+' ? 5 : 6;
    const niz = (n, L, cel) => { const S = L.slice().sort((x, y) => rang(x) - rang(y) || (rang(x) === 5 ? velicina(x) - velicina(y) : 0) || po(x, y)); let s = n === 1n && S.length ? '' : String(n), pre = null; const sam = S.length === 1 && !s && !(mi && cel);
      for (const q of S) { const t = q.t === '+' && !sam ? zag(tex(q)) : tex(q); s += s && (/^\d/.test(t) || /\d$/.test(s) && /^\\frac/.test(t) || pre?.t === 'f' || pre?.t === '^' && pre.b.t === 'f') ? '\\cdot ' + t : (/\\[a-zA-Z]+$/.test(s) && /^[a-zA-Z]/.test(t) ? ' ' : '') + t; pre = q } return s };
    /* −(v₀ − v)/a pišemo kao (v − v₀)/a */
    if (mi && (k.n === 1n) && g.length === 1 && g[0].t === '+' && (d.length || k.d !== 1n)) { const m = minus(g[0]), z = m.t === '+' && g[0].a.some(vodeciMinus) ? tex(m) : '-'; if (z[0] !== '-') return '\\frac{' + z + '}{' + (d.length ? niz(k.d, d) : k.d) + '}' }
    if (!d.length && k.d === 1n) return mi + niz(k.n, g, 1); if (!d.length) return mi + '\\frac{' + niz(k.n, g) + '}{' + k.d + '}';
    return mi + '\\frac{' + niz(k.n, g) + '}{' + niz(k.d, d) + '}' }
  const dec = (v, m = 6) => { if (!isFinite(v)) return '?'; const a = Math.abs(v); const s = a && (a < 1e-4 || a >= 1e9) ? v.toExponential(4).replace(/\.?0+e/, 'e').replace(/e\+?(-?\d+)/, '\\cdot 10^{$1}') : String(+v.toFixed(a < 1 ? m + 2 : a > 1e4 ? 3 : m)); return s.replace('.', '{,}') };
  const decTacno = a => { let d = a.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n };
  const glavna = a => { const s = [...slova(a)]; return ['x', 'y', 'z', 't', 'n'].find(v => s.includes(v)) || s[0] || 'x' };

  /* ---- brojčane provere ---- */
  const TACKE = [0.37, 1.23, 2.71, -0.83, -1.9, 0.11, 3.3, 5.7, -4.1, 0.71, 11.3, -0.29];
  function jednaki(a, b, dod = {}) { // 1 = isto gde god je definisano, 0 = nije isto, null = nema gde da se proveri
    const s = [...new Set([...slova(a), ...slova(b)])].filter(v => !(v in dod)); let ok = 0;
    for (let i = 0; i < 40; i++) { const o = { ...dod }; s.forEach((v, j) => o[v] = i < 12 ? TACKE[(i + j * 5) % 12] : (((i * 7919 + j * 104729) % 997) / 97) * (i % 2 ? 1 : .15) + .013); const x = ev(a, o), y = ev(b, o); if (!isFinite(x) || !isFinite(y)) continue; if (Math.abs(x - y) > 1e-7 * (1 + Math.abs(x) + Math.abs(y))) return 0; ok++; if (!s.length) break } return ok ? 1 : null }
  function simpson(f, a, b) { const S3 = (a, b) => (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b)); let n = 0; const r = (a, b, s, e, d) => { const m = (a + b) / 2, l = S3(a, m), q = S3(m, b); if (++n > 60000) return NaN; return d > 40 || Math.abs(l + q - s) < 15 * e ? l + q + (l + q - s) / 15 : r(a, m, l, e / 2, d + 1) + r(m, b, q, e / 2, d + 1) }; let s = 0; for (let i = 0; i < 16; i++) { const p = a + (b - a) * i / 16, q = a + (b - a) * (i + 1) / 16; s += r(p, q, S3(p, q), 1e-11, 0) } return s }
