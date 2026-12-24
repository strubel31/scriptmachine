
  /* ================= čitanje LaTeX-a ================= */
  const FJE = { sin: 'sin', cos: 'cos', tan: 'tg', tg: 'tg', cot: 'ctg', ctg: 'ctg', cotg: 'ctg', ln: 'ln', arcsin: 'asin', arccos: 'acos', arctan: 'atg', arctg: 'atg', asin: 'asin', acos: 'acos', atan: 'atg', atg: 'atg', arcsen: 'asin', arccot: 'actg', arcctg: 'actg', sinh: 'sh', cosh: 'ch', tanh: 'th', sh: 'sh', ch: 'ch', th: 'th' };
  const REL = { '=': '=', '<': '<', '>': '>', '\\lt': '<', '\\gt': '>', '\\le': '≤', '\\leq': '≤', '\\leqslant': '≤', '\\ge': '≥', '\\geq': '≥', '\\geqslant': '≥', '\\ne': '≠', '\\neq': '≠', '\\approx': '≈', '\\Rightarrow': '⇒', '\\implies': '⇒', '\\Leftrightarrow': '⇔', '\\iff': '⇔' };
  const RT = { '≤': '\\le ', '≥': '\\ge ', '<': '<', '>': '>', '≠': '\\ne ', '=': '=', '≈': '\\approx ' };
  function znaci(s) {
    /* \left| i \right| znaju koja je crta otvorena, pa |2|x|−1| ne može da se pročita pogrešno */
    if (/\\left\s*\|/.test(s) && s.split(/\\left\s*\|/).length === s.split(/\\right\s*\|/).length) s = s.replace(/\\left\s*\|/g, '\u0004').replace(/\\right\s*\|/g, '\u0005');
    /* 1.000.000, 1.234,5 i 10 000: tačka i razmak između grupa od po tri cifre samo razdvajaju hiljade */
    s = s.replace(/(^|[^\d.,])([1-9]\d{0,2}(?:\.\d{3}){2,}|[1-9]\d{0,2}(?:\.\d{3})+(?=\{?,\}?\d))(?![\d.])/g, (m, p, b) => p + b.replace(/\./g, '')).replace(/(^|[^\d.,}])([1-9]\d{0,2}(?:(?:\\[,:; ]|~)\d{3})+)(?!\d)/g, (m, p, b) => p + b.replace(/\\[,:; ]|~/g, '')).replace(/(^|[^\d.}])\.(?=\d)/g, '$10.');
    s = s.replace(/\\(?:displaystyle|textstyle|limits|nolimits|left|right|[bB]igg?[lr]?|quad|qquad)(?![a-zA-Z])/g, ' ').replace(/(^|[^\\])((?:\\\\)*)\\[;,!: ]/g, '$1$2 ').replace(/(^|[^\\])((?:\\\\)*)\\[;,!: ]/g, '$1$2 ').replace(/~/g, ' ')
      .replace(/\\operatorname\*?\s*\{\s*\\(?:mathrm|text|mathit|rm)\s*\{([^{}]*)\}\s*\}/g, '\\operatorname{$1}')
      .replace(/\\(?:mathrm|operatorname|text|mathit|rm)\s*\{\s*([a-zA-Z]+)\s*\}/g, (m, w) => FJE[w] ? '\\' + w + ' ' : w === 'd' ? 'd' : w === 'e' ? 'e' : w === 'log' ? '\\log ' : w === 'det' ? '\\det ' : '\u0002' + w + '\u0003')
      .replace(/\\differentialD(?![a-zA-Z])/g, 'd').replace(/\\exponentialE(?![a-zA-Z])/g, 'e').replace(/\\imaginary[IJ](?![a-zA-Z])/g, 'i').replace(/\\[dt]frac(?![a-zA-Z])/g, '\\frac').replace(/\\(?:lvert|rvert|vert|mid)(?![a-zA-Z])/g, '|').replace(/\\lbrack(?![a-zA-Z])/g, '[').replace(/\\rbrack(?![a-zA-Z])/g, ']').replace(/\\lparen(?![a-zA-Z])/g, '(').replace(/\\rparen(?![a-zA-Z])/g, ')').replace(/\\lbrace(?![a-zA-Z])/g, '\\{').replace(/\\rbrace(?![a-zA-Z])/g, '\\}')
      .replace(/−/g, '-').replace(/π/g, '\\pi ').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\{,\}/g, ',').replace(/…|⋯/g, '\\cdots ').replace(/\.\.\./g, '\\cdots ');
    if (/\\placeholder/.test(s)) stani('Popuni prazno polje u jednačini.');
    return s.match(/\u0002[a-zA-Z]+\u0003|\\begin\s*\{\w+\*?\}|\\end\s*\{\w+\*?\}|\\[a-zA-Z]+|\\[^a-zA-Z]|\d+(?:[.,]\d+)?|\S/g) || [] }

  /* Niz oznaka → sirovo stablo. Sirovo stablo čuva redosled i zagrade, da postupak liči na ono što je napisano. */
  function citaj(ulaz, uInt = 0) {
    const T = ulaz.slice(); let i = 0, dub = uInt, difer = null, uAps = false;
    const pk = (k = 0) => T[i + k], uzmi = x => pk() === x && (i++, true), treba = x => uzmi(x) || stani(x === '}' || x === '{' ? 'Jednačina nije cela.' : 'Nedostaje „' + x + '“.');
    const jeSl = o => o !== undefined && (/^[a-zA-Z\u0002]/.test(o) || o[0] === '\\' && !!GRC[o.slice(1)]);
    const zatv = { '(': ')', '[': ']', '\\{': '\\}' }, dif = () => dub && pk() === 'd' && jeSl(pk(1));
    const blok = () => { const o = pk(); if (o === undefined) stani('Jednačina nije cela.');
      if (o !== '{') { if (/^\d/.test(o) && o.length > 1) { T[i] = o.slice(1); return { t: 'n', v: N(o[0]) } } if (/^\d$/.test(o)) { i++; return { t: 'n', v: N(o) } } if (jeSl(o) || o[0] === '\\') return osnova(); return stani('Ne umem da pročitam „' + o + '“.') }
      i++; if (uzmi('}')) stani('Popuni prazno polje u jednačini.'); const sa = uAps; uAps = false; const x = zbirR(); uAps = sa; treba('}'); return x };
    const sirov = () => { treba('{'); const p = i; let d = 1; while (d) { if (pk() === undefined) stani('Jednačina nije cela.'); if (pk() === '{') d++; if (pk() === '}') d--; i++ } return T.slice(p, i - 1) };
    const slovo = () => { const o = T[i++]; { let k = i; while (/^('|\\prime)$/.test(T[k] || '')) k++; const d = T[k + 1]; if (/^[a-zA-Z]$/.test(o) && o !== 'e' && T[k] === '(' && (T[k + 2] === ')' && d !== o && (/^[a-zA-Z]$/.test(d) || /^[fghF]$/.test(o) && /^\d/.test(d)) || o === 'f')) stani('Ne znam šta je ' + o + '(' + (T[k + 2] === ')' ? d : 'x') + '). Napiši iznad ' + o + '(x)=…, pa ću to koristiti.') } let v = o; if (o[0] === '\u0002') { v = '\\mathrm{' + o.slice(1, -1) + '}'; if (o.length > 3 && (pk() === '(' || pk() === '{')) stani('Ne poznajem funkciju „' + o.slice(1, -1) + '“.') } if (pk() === '_') { i++; const s = pk() === '{' ? sirov().join('') : T[i++]; if (s === undefined) stani('Jednačina nije cela.'); v += '_{' + s + '}' } return { t: 'v', v } };
    const pocF = () => { const o = pk(); return o !== undefined && !dif() && (/^\d/.test(o) || jeSl(o) || o in zatv || o === '{' || o === '|' && !uAps || o === '\u0004' || /^\\begin/.test(o) || o[0] === '\\' && (!!FJE[o.slice(1)] || /^\\(frac|sqrt|pi|log|lg|int|sum|lim|det|infty|boxed|exp|binom|overline|cancel)$/.test(o))) };

    function osnova() {
      const o = pk(); if (o === undefined) stani('Jednačina nije cela.');
      if (/^\d/.test(o)) { i++; const [a, b] = o.split(/[.,]/); return b === undefined ? { t: 'n', v: N(a) } : { t: 'n', v: N(a + b, 10n ** BigInt(b.length)), dec: o.replace('.', ',') } }
      if (o in zatv) { i++; const sa = uAps; uAps = false; const x = zbirR(); uAps = sa; if (!uzmi(zatv[o])) stani('Nedostaje zatvorena zagrada.'); return { t: 'z', x } }
      if (o === '|' || o === '\u0004') { i++; const sa = uAps; uAps = o === '|'; const x = zbirR(); uAps = sa; if (!uzmi(o === '|' ? '|' : '\u0005')) stani('Nedostaje „|“.'); if (imaTip(x, 'mat') && (() => { try { return M(x).t === 'm' } catch (e) { if (e instanceof Greska) return true; throw e } })()) return { t: 'det', x }; return { t: 'f', f: 'abs', x } }
      if (o === '{') return blok();
      const mf_ = /^\u0002(rang|rank|rg|tr|trag)\u0003$/i.exec(o); if (mf_) { i++; return { t: 'mf', f: /^t/i.test(mf_[1]) ? 'tr' : 'rang', x: faktor() } }
      if (jeSl(o)) return slovo(); const w = o.slice(1);
      if (w === 'pi') { i++; return { t: 'v', v: 'π' } } if (w === 'infty') { i++; return { t: 'inf' } }
      if (w === 'frac') return razlomak();
      if (w === 'binom') { i++; const a = blok(), b = blok(); return { t: 'bin', a, b } }
      if (w === 'sqrt') { i++; let n = 2; if (pk() === '[') { i++; const q = []; while (pk() !== ']') { if (pk() === undefined) stani('Jednačina nije cela.'); q.push(T[i++]) } i++; n = q.join('').replace(/[{}]/g, ''); if (/^[a-zA-Z]$/.test(n)) return { t: '^', b: blok(), e: { t: '/', a: { t: 'n', v: J }, b: { t: 'v', v: n } } }; if (!/^\d+$/.test(n) || +n < 2 || +n > 50) stani('Red korena mora da bude ceo broj od 2 do 50.'); n = +n } return { t: 'sqrt', n, x: blok() } }
      if (/^[lc]?dots[bcm]?$/.test(w)) { i++; return { t: 'tac' } }
      if (w === 'boxed') { i++; return blok() } if (w === 'overline') stani('Nadvučeni izraz ne umem da računam.'); if (w === 'cancel') stani('Precrtani deo ne umem da računam.');
      if (w === 'exp') { i++; return { t: '^', b: { t: 'v', v: 'e' }, e: argF() } }
      if (w === 'log' || w === 'lg' || FJE[w]) { i++; let f = FJE[w], st = null, os = null; for (;;) { if (pk() === '^' && !st) { i++; st = stepB() } else if (w === 'log' && pk() === '_' && !os) { i++; os = blok() } else break }
        if (st && st.t === 'neg' && st.x.t === 'n' && je1(st.x.v)) { if (!/^(sin|cos|tg|ctg)$/.test(f || '')) stani('Ne umem da pročitam inverznu funkciju.'); f = 'a' + f; st = null }
        const x = argF(), r = w === 'log' || w === 'lg' ? { t: 'log', b: os || { t: 'n', v: N(10) }, x } : { t: 'f', f, x }; return st ? { t: '^', b: r, e: st } : r }
      if (w === 'int') return integralR(); if (w === 'sum') return sumaR(); if (w === 'lim') return limesR(); if (w === 'det') { i++; return { t: 'det', x: faktor() } }
      const Mb = /^\\begin\s*\{(\w+)\*?\}/.exec(o); if (Mb) return matricaR(Mb[1]);
      if (w === 'pm' || w === 'mp') stani('Znak ± ne umem da računam. Napiši posebno sa + i sa −.');
      if (w === 'text') stani('Ovo je tekst, nema šta da se izračuna.');
      return stani('Ne umem da računam sa „' + o.replace(/^\\/, '') + '“.') }

    function razlomak() {
      i++; const p = i;
      if (pk() === '{') { const u = sirov(), n = u.length;
        if (dub && n >= 2 && u[n - 2] === 'd' && jeSl(u[n - 1])) { const im = blok(); difer = u[n - 1]; return { t: '/', a: n === 2 ? { t: 'n', v: J } : citaj(u.slice(0, n - 2)), b: im } }
        const q = i, v = pk() === '{' ? sirov() : null; const red_ = u[0] === 'd' && v?.[0] === 'd' ? (n === 1 ? 1 : u[1] === '^' ? +(u[2] === '{' ? u[3] : u[2]) : 0) : null;
        if (red_ !== null) { if (!red_ || red_ > 6 || n > (u[2] === '{' ? 5 : 3) || !jeSl(v[1])) stani('Za izvod napiši d/dx ispred izraza u zagradi.'); return { t: 'D', x: v[1], n: red_, f: proizR() } } void q; i = p }
      const a = blok(), b = blok(); return { t: '/', a, b } }
    function integralR() {
      i++; let a = null, b = null; while (pk() === '_' || pk() === '^') { const g = T[i++], x = stepB(); if (g === '_') a = x; else b = x } if (!a !== !b) stani('Integral ima samo jednu granicu.');
      dub++; const sd = difer; difer = null; const f = dif() ? { t: 'n', v: J } : zbirR(); let x = difer; if (dif()) { i++; if (x) stani('Integral ima dva diferencijala.'); x = slovo().v } dub--; difer = sd; if (!x) stani('U integralu nedostaje dx na kraju.'); return { t: 'int', f, x, a, b } }
    /* lim √(n+1) − √n bez zagrada: dok se promenljiva pojavljuje u sabircima, i oni su pod limesom, odnosno sumom */
    function teloR(v) { const L = [proizR()]; for (;;) { if (pk() !== '+' && pk() !== '-') break; const p = i, H = [], du = dub; let kr = -1; try { while (pk() === '+' || pk() === '-') { const m = T[i++] === '-', x = proizR(); H.push(m ? { t: 'neg', x } : x); if (slovaS(x).includes(v)) kr = H.length } } catch (e) { if (!(e instanceof Greska)) throw e; H.length = 0; kr = -1 } i = p; dub = du; if (kr < 1) break; for (let k = 0; k < kr; k++) { const m = T[i++] === '-', x = proizR(); L.push(m ? { t: 'neg', x } : x) } break } return L.length === 1 ? L[0] : { t: '+', a: L } }
    function sumaR() { i++; let a = null, b = null, v = null; while (pk() === '_' || pk() === '^') { const g = T[i++]; if (g === '^') b = stepB(); else { const u = pk() === '{' ? sirov() : [T[i++]]; if (u.indexOf('=') !== 1 || !/^[a-zA-Z]$/.test(u[0])) stani('Ispod sume napiši odakle kreće, na primer k=1.'); v = u[0]; a = citaj(u.slice(2)) } } if (!v || !b) stani('Sumi nedostaju granice.'); return { t: 'sum', v, a, b, f: teloR(v) } }
    function limesR() { i++; if (!uzmi('_') || pk() !== '{') stani('Ispod limesa napiši čemu x teži.'); const u = sirov(), e = u.findIndex(q => q === '\\to' || q === '\\rightarrow'); if (e < 1) stani('Ispod limesa napiši čemu x teži.'); const xv = citaj(u.slice(0, e)); if (xv.t !== 'v') stani('Ispod limesa napiši čemu x teži.');
      let r = u.slice(e + 1), str = 0; const L = r.length; if (r[L - 2] === '^' && /^[+-]$/.test(r[L - 1])) { str = r[L - 1] === '+' ? 1 : -1; r = r.slice(0, -2) } else if (r[L - 4] === '^' && r[L - 3] === '{' && /^[+-]$/.test(r[L - 2])) { str = r[L - 2] === '+' ? 1 : -1; r = r.slice(0, -4) } if (r[0] === '+') r = r.slice(1); return { t: 'lim', x: xv.v, a: citaj(r), str, f: teloR(xv.v) } }
    function matricaR(ime) {
      if (ime === 'cases') stani('Sistem mora da stoji sam u jednačini.'); if (!/matrix$|^array$/.test(ime)) stani('Ne umem da pročitam taj zapis.'); i++; const R = [[[]]]; let d = 0; if (ime === 'array' && pk() === '{') sirov();
      for (;;) { const q = T[i++]; if (q === undefined) stani('Matrica nije cela.'); if (/^\\begin/.test(q)) d++; if (/^\\end/.test(q) && !d--) break; if (!d && q === '&') R.at(-1).push([]); else if (!d && (q === '\\\\' || q === '\\cr')) R.push([[]]); else R.at(-1).at(-1).push(q) }
      while (R.length && R.at(-1).every(c => !c.length)) R.pop(); if (!R.length) stani('Popuni sva polja u matrici.'); const m = { t: 'mat', r: R.map(r => r.map(c => c.length ? citaj(c) : stani('Popuni sva polja u matrici.'))) }; if (new Set(m.r.map(r => r.length)).size !== 1) stani('Svi redovi matrice moraju da imaju isti broj polja.'); return ime === 'vmatrix' ? { t: 'det', x: m } : m }

    const stepB = () => { if (pk() === '-' || pk() === '+') stani('Jednačina nije cela.'); return blok() };
    /* sin(x)² čitamo kao (sin x)²; kvadrat ugla se piše sin(x²) */
    /* sin 2x → sin(2x), ali sin x cos x → sin x · cos x, i sin(x)·y → sin(x)·y */
    /* sin x eˣ, ln x · x² i sin 2x √x: kad se ista promenljiva pojavi ponovo, to je već sledeći činilac */
    const uNizu = a => new Set(a.filter(o => /^[a-zA-Z]$/.test(o) && o !== 'd'));
    function noviC(L) { const sl = new Set(L.flatMap(slovaS)); if (!sl.size) return false; const p = i; let n; try { faktor(); n = uNizu(T.slice(p, i)) } catch (e) { if (!(e instanceof Greska)) throw e; n = new Set() } i = p; return T[p] === 'e' && T[p + 1] === '^' || [...sl].some(v => n.has(v)) }
    function argF() { if (pk() === '(' || pk() === '|' || pk() === '\u0004' || pk() === '[' || pk() === '{') { let x = osnova(); if (pk() === '^' && (pk(1) === '\\circ' || pk(2) === '\\circ')) x = stepR(x); return x.t === 'z' ? x.x : x } const L = [faktor()]; while (pocF() && !FJE[pk().slice(1)] && !/^\\(log|lg|int|sum|lim|begin|det|exp)/.test(pk()) && pk() !== '(' && pk() !== '|' && pk() !== '\u0004' && pk() !== '[' && !noviC(L)) L.push(faktor()); return L.length === 1 ? L[0] : { t: '*', a: L } }
    function stepR(x) {
      for (;;) { if (pk() === '^') { i++; const v = pk() === '{' ? T[i + 2] === '}' ? pk(1) : '' : pk();
          if (v === '\\circ' || v === 'T' && x.t !== 'n' && (x.t === 'mat' || x.t === 'z' || x.t === 'v' && /^[A-Z]$/.test(x.v)) || v === '\\top') { i += pk() === '{' ? 3 : 1; x = { t: v === '\\circ' ? 'step' : 'T', x }; continue }
          if (pk() === '\\prime' || pk() === '{' && pk(1) === '\\prime') { const n = pk() === '{' ? sirov().length : (i++, 1); x = izvodP(x, n); continue }
          const e = stepB(); if (pk() === '_' && x.t === 'v' && !/_/.test(x.v)) { i++; x = { t: 'v', v: x.v + '_{' + (pk() === '{' ? sirov().join('') : T[i++]) + '}' } } x = { t: '^', b: x, e } }
        else if (pk() === '!') { i++; x = { t: 'f', f: 'fakt', x } } else if (pk() === "'") { let n = 0; while (uzmi("'")) n++; x = izvodP(x, n) } else if (pk() === '\\%') { i++; x = { t: '/', a: x, b: { t: 'n', v: N(100) } } } else return x } }
    const izvodP = (x, n) => x.t === 'v' ? stani('Za izvod upiši celu funkciju u zagradi, na primer (x²+1)′.') : { t: 'D', x: null, n, f: x };
    function faktor() { if (pk() === '-') { i++; return { t: 'neg', x: faktor() } } if (pk() === '+') { i++; return faktor() } return stepR(osnova()) }
    function proizR() { if (pk() === '-') { i++; return { t: 'neg', x: proizR() } } let L = [faktor()];
      for (;;) { const o = pk(); if (o === '\\cdot' || o === '\\times' || o === '*' || o === '\\ast') { i++; L.push(faktor()) } else if (o === '/' || o === '\\div' || o === ':') { i++; const b = faktor(); L = [{ t: '/', a: L.length === 1 ? L[0] : { t: '*', a: L }, b }] } else if (pocF()) { if (/^\d/.test(o) && /^\d/.test(T[i - 1])) stani('Dva broja stoje jedan do drugog bez znaka.'); L.push(faktor()) } else break } return L.length === 1 ? L[0] : { t: '*', a: L } }
    function zbirR() { const L = []; if (pk() === '+') i++; L.push(proizR()); for (;;) { const o = pk(); if (o === '+') { i++; L.push(proizR()) } else if (o === '-') { i++; L.push({ t: 'neg', x: proizR() }) } else if (o === '\\pm' || o === '\\mp') stani('Znak ± ne umem da računam. Napiši posebno sa + i sa −.'); else break } if (L.some(q => q.t === 'tac')) return izTacaka(L); return L.length === 1 ? L[0] : { t: '+', a: L } }

    if (!T.length) stani('Jednačina je prazna.'); const r = zbirR(); if (i < T.length) { const o = T[i]; stani(o === ')' || o === '}' ? 'Zagrada je viška.' : o === ',' || o === ';' ? 'Zarez između izraza ne umem da računam.' : 'Ne umem da pročitam „' + o.replace(/^\\/, '') + '“.') } return r }

  const obilazak = (r, f) => { if (!r || typeof r !== 'object') return false; if (Array.isArray(r)) return r.some(q => obilazak(q, f)); if (r.t === undefined) return false; if (f(r)) return true; if (r.t === 'n' || r.t === 'v' || r.t === 'k') return false; return Object.values(r).some(q => q && typeof q === 'object' && obilazak(q, f)) };
  const imaTip = (r, ...t) => obilazak(r, q => t.includes(q.t));
  const imaMat = r => r && typeof r === 'object' && (Array.isArray(r) ? r.some(imaMat) : r.t === 'mat' || !['det', 'mf', 'n', 'v', 'k'].includes(r.t) && r.t !== undefined && Object.values(r).some(imaMat));
  const goli = r => r.t === 'z' ? goli(r.x) : r;
  const granica = r => { r = goli(r); return r.t === 'inf' ? BSK : r.t === 'neg' && goli(r.x).t === 'inf' ? MBSK : null };

  /* sirovo stablo → sređen izraz (samo brojevi i slova, ne matrice) */
  function S(r) {
    switch (r.t) {
      case 'n': return r.v; case "k": return r.v; case 'v': return V(r.v); case 'z': return S(r.x); case '+': return zbir(r.a.map(S)); case '*': return proizvod(r.a.map(S)); case 'neg': return minus(S(r.x)); case '/': return kol(S(r.a), S(r.b));
      case '^': return stepen(S(r.b), S(r.e)); case 'sqrt': return koren(S(r.x), r.n); case 'f': return fun(r.f, S(r.x)); case 'step': return proizvod([S(r.x), N(1, 180), PI]);
      case 'log': { const b = S(r.b), x = S(r.x); if (jeN(b) && (b.n <= 0n || je1(b))) stani('Osnova logaritma mora da bude pozitivna i različita od 1.'); return kol(fun('ln', x), fun('ln', b)) }
      case 'bin': { const a = S(r.a), b = S(r.b); if (jeC(b) && b.n >= 0n && b.n < 7n && slova(a).size) { let p = J; for (let k = 0n; k < b.n; k++) p = proizvod([p, kol(razl(a, N(k)), N(k + 1n))]); return p } if (!jeC(a) || !jeC(b) || b.n < 0n || b.n > 500n) stani('Binomni koeficijent računam samo za cele brojeve do 500.'); let s = J; for (let k = 0n; k < b.n; k++) s = nM(s, N(a.n - k, k + 1n)); return s }
      case 'D': { const f = S(r.f), x = r.x || glavna(f); let g = f; for (let k = 0; k < r.n; k++) g = sredi(izvod(g, x)); return g }
      case 'int': { const f = S(r.f), g = integral(f, r.x); if (!g) stani('Taj integral ne umem da rešim tačno.'); if (jednaki(izvod(g, r.x), f) === 0) stani('Integral nije prošao proveru.'); if (!r.a) return g; if (granica(r.a) || granica(r.b)) stani('Nesvojstveni integral rešavam samo kad stoji sam.'); return odredjeni(f, g, r.x, S(r.a), S(r.b)) }
      case 'lim': { const L = limes(S(r.f), r.x, granica(r.a) || S(r.a), r.str); if (!L || L.bs || L.nema) stani('Taj limes nije konačan broj.'); return L }
      case 'sum': return suma(r).v || stani('Taj zbir ne umem da izrazim.');
      case 'det': { const m = M(r.x); if (m.t !== 'm') stani('Determinanta postoji samo za matricu.'); return det(m.r) }
      case 'mf': { const m = M(r.x); if (m.t !== 'm') stani((r.f === 'tr' ? 'Trag' : 'Rang') + ' postoji samo za matricu.'); return r.f === 'tr' ? trag(m.r) : N(rang(m.r)[0]) }
      case 'inf': return stani('Sa beskonačno se ne računa kao sa brojem. Koristi limes.'); case 'mat': case 'T': return stani('Matrica ne može da stoji na tom mestu.') } return stani('Taj zapis ne umem da računam.') }
