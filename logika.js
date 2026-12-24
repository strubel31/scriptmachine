/* Iskazna logika i Bulova algebra: čitanje izraza, tablica istinitosti, uprošćavanje sa koracima.
   Čvor: {t:'v',v} | {t:'k',k:0|1} | {t:'¬',a:[x]} | {t:'∧'|'∨'|'⊕'|'⇒'|'⇔'|'↑'|'↓',a:[x,y]} */
const Logika = (() => {
  'use strict';
  const ZNAK = { '\\land': '∧', '\\wedge': '∧', '∧': '∧', '\\lor': '∨', '\\vee': '∨', '∨': '∨', '\\oplus': '⊕', '⊕': '⊕', '\\veebar': '⊕', '\\Rightarrow': '⇒', '\\implies': '⇒', '\\Longrightarrow': '⇒', '\\rightarrow': '⇒', '\\to': '⇒', '⇒': '⇒',
    '\\Leftrightarrow': '⇔', '\\iff': '⇔', '\\Longleftrightarrow': '⇔', '\\leftrightarrow': '⇔', '\\equiv': '⇔', '⇔': '⇔', '\\uparrow': '↑', '\\barwedge': '↑', '\\downarrow': '↓', '\\neg': '¬', '\\lnot': '¬', '¬': '¬', '\\top': '1', '\\bot': '0' };
  const JAK = { '∧': 6, '↑': 6, '↓': 6, '⊕': 5, '∨': 4, '⇒': 3, '⇔': 2 }, MAX = 6;
  const V = v => ({ t: 'v', v }), K = k => ({ t: 'k', k: +!!k }), O = (t, ...a) => ({ t, a }), NE = x => O('¬', x);
  const znaci = s => s.replace(/\\(left|right|bigl?|bigr|Bigl?|Bigr)(?![a-zA-Z])/g, '').replace(/\\(quad|qquad|[,;:! ])/g, ' ').match(/\\[a-zA-Z]+|\\[{}]|\S/g) || [];

  /* bul: predmet u kome su +, · i A' logičke radnje. Inače se izraz prihvata samo ako u njemu ima ∧, ∨ ili ¬. */
  function citaj(s, bul) {
    const T = znaci(s); let i = 0; const ima = r => T.some(o => r.test(ZNAK[o] || '')), stani = () => { throw 0 };
    const NELOG = o => /^(\\(forall|exists|in|int|sum|lim|frac|sqrt|begin|cup|cap|subset|subseteq|le|ge|leq|geq|ne|neq|approx|sin|cos|tan|ln|log)|[<>,;|∀∃])$/.test(o);
    if (!T.length || !ima(/[∧∨¬]/) && !bul && !(ima(/[⇒⇔]/) && !T.includes('='))) return null;
    if (bul && !ima(/./) && !T.some(o => /^([+'*]|\\(cdot|overline|bar|prime|times))$/.test(o))) return null;
    const grupa = () => { if (T[i] !== '{') return T[i++]; const p = ++i; let d = 1; while (i < T.length && d) { if (T[i] === '{') d++; if (T[i] === '}') d--; i++ } return T.slice(p, i - 1).join('') };
    const zatvori = z => { if (T[i++] !== z) stani() };
    function osnovni() {
      const o = T[i++]; let x; if (!o) stani();
      if (ZNAK[o] === '¬') return NE(osnovni());
      if (o === '(') { x = red(0); zatvori(')') } else if (o === '[') { x = red(0); zatvori(']') } else if (o === '{') { x = red(0); zatvori('}') }
      else if (o === '\\overline' || o === '\\bar') { if (T[i] === '{') { i++; x = red(0); zatvori('}') } else x = osnovni(); x = NE(x) }
      else if (o === '0' || o === '1' || ZNAK[o] === '0' || ZNAK[o] === '1') x = K(+(ZNAK[o] || o));
      else if (/^[a-zA-ZΑ-ωа-яА-Яćčšžđ]$/.test(o) || /^\\(alpha|beta|gamma|varphi|phi|psi|chi)$/.test(o)) { let v = o; if (T[i] === '_') { i++; const g = grupa(); if (!/^[\w]+$/.test(g || '')) stani(); v += '_' + (g.length > 1 ? '{' + g + '}' : g) } x = V(v) }
      else stani();
      for (;;) { if (T[i] === "'" || T[i] === '\\prime') { i++; x = NE(x) } else if (T[i] === '^') { const p = i++, g = grupa(); if (/^(\\prime|')+$/.test(g || '')) for (const _ of g.match(/\\prime|'/g)) x = NE(x); else { i = p; stani() } } else return x }
    }
    const veznik = () => { const o = T[i]; if (o === undefined || /^[)\]}]$/.test(o)) return null; const z = ZNAK[o]; if (z && JAK[z]) return [z, 1]; if (o === '=') return ['⇔', 1, 1];
      if (bul && /^(\\cdot|\\times|\*)$/.test(o)) return ['∧', 1]; if (bul && o === '+') return ['∨', 1]; if (bul && (/^[a-zA-Z01([{]$/.test(o) || /^\\(overline|bar)$/.test(o) || z === '¬')) return ['∧', 0]; stani() };
    function red(m) { let L = osnovni(); for (;;) { const v = veznik(); if (!v || JAK[v[0]] < m) return L; i += v[1]; const R = red(JAK[v[0]] + (v[0] === '⇒' ? 0 : 1)); L = O(v[0], L, R); if (v[2]) L.j = 1 } }
    try { let ime = '', d = 0; const j = T.indexOf('='); /* Y = A·B + C: ime funkcije se izdvaja */
      if (j > 0 && T.indexOf('=', j + 1) < 0) { const L = T.slice(0, j).join(''), m = /^([a-zA-Z](?:_\{?\w+\}?)?)(?:\([a-zA-Z0-9_{},]*\))?$/.exec(L); if (m && T[j + 1] && !slova_(T.slice(j + 1)).includes(m[1].replace(/[{}]/g, ''))) { ime = L; i = j + 1 } }
      void d; if (T.slice(i).some(NELOG)) return null; const x = red(0); if (i < T.length) return null; const s_ = slova(x); if (!s_.length || s_.length > MAX || x.t === 'v') return null;
      return { x, ime, sl: s_, bul: bul && !ima(/[∧∨]/) } } catch (e) { if (e === 0) return null; throw e }
  }
  const slova_ = T => { const r = []; T.forEach((o, k) => { if (/^[a-zA-Z]$/.test(o)) r.push(T[k + 1] === '_' ? o + '_' + T[k + 2].replace('{', T[k + 3]) : o) }); return r };
  const slova = x => { const s = new Set(), h = q => q.t === 'v' ? s.add(q.v) : q.a?.forEach(h); h(x); return [...s].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) };
  const vr = (x, o) => { if (x.t === 'v') return o[x.v]; if (x.t === 'k') return x.k; const a = vr(x.a[0], o); if (x.t === '¬') return 1 - a; const b = vr(x.a[1], o);
    return { '∧': a & b, '∨': a | b, '⊕': a ^ b, '⇒': (1 - a) | b, '⇔': +(a === b), '↑': 1 - (a & b), '↓': 1 - (a | b) }[x.t] };
  const redovi = sl => Array.from({ length: 1 << sl.length }, (_, n) => Object.fromEntries(sl.map((v, j) => [v, n >> (sl.length - 1 - j) & 1])));
  const kljuc = x => x.t === 'v' ? x.v : x.t === 'k' ? '' + x.k : '(' + x.t + x.a.map(kljuc).join(' ') + ')', isti = (a, b) => kljuc(a) === kljuc(b);

  /* ---- zapis ---- */
  const TX = { '∧': '\\land ', '∨': '\\lor ', '⊕': '\\oplus ', '⇒': '\\Rightarrow ', '⇔': '\\Leftrightarrow ', '↑': '\\uparrow ', '↓': '\\downarrow ' };
  function tex(x, bul) {
    const z = q => '\\left(' + tex(q, bul) + '\\right)'; if (x.t === 'v') return x.v; if (x.t === 'k') return '' + x.k;
    if (x.t === '¬') { const q = x.a[0]; if (bul) return '\\overline{' + tex(q, bul) + '}'; return '\\neg ' + (q.a && q.t !== '¬' ? z(q) : tex(q, bul)) }
    const zn = x.j ? '=' : bul ? { ...TX, '∧': '\\cdot ', '∨': '+' }[x.t] : TX[x.t];
    const deo = (q, j) => { if (!q.a || q.t === '¬') return tex(q, bul); if (q.t === x.t && /[∧∨⊕]/.test(x.t)) return tex(q, bul); if (x.t === '⇔' && q.t !== '⇔') return tex(q, bul);
      if (bul ? JAK[q.t] > JAK[x.t] && !/[↑↓]/.test(q.t + x.t) : JAK[x.t] <= 3 && JAK[q.t] > 3) return tex(q, bul); void j; return z(q) };
    return deo(x.a[0], 0) + zn + deo(x.a[1], 1)
  }

  /* ---- tablica ---- */
  function tabela(kol, R, bul, ime) { return '\\begin{array}{' + kol.map((k, j) => (j && !kol[j - 1].a && k.a ? '|' : '') + 'c').join('') + '}' + [kol.map((k, j) => ime && j === kol.length - 1 ? ime : tex(k, bul)).join('&'), ...R.map(o => kol.map(k => vr(k, o)).join('&'))].join('\\\\') + '\\end{array}' }
  function podizrazi(x) { const r = []; const h = q => { q.a?.forEach(h); if (q.a && !r.some(p => isti(p, q))) r.push(q) }; h(x); return r }
  const IME = { '¬': ['Negacija', 'tačna je kad je iskaz netačan'], '∧': ['Konjunkcija (i)', 'tačna je samo kad su obe strane tačne'], '∨': ['Disjunkcija (ili)', 'netačna je samo kad su obe strane netačne'], '⊕': ['Isključivo ili', 'tačno je kad su strane različite'], '⇒': ['Implikacija', 'netačna je samo kad je leva strana 1, a desna 0'], '⇔': ['Ekvivalencija', 'tačna je kad su obe strane jednake'], '↑': ['Šeferova operacija (NI)', 'netačna je samo kad su obe strane tačne'], '↓': ['Pirsova operacija (NILI)', 'tačna je samo kad su obe strane netačne'] };
  function ocena(x, sl, bul) { const w = redovi(sl).map(o => vr(x, o)), n = w.filter(Boolean).length; return n === w.length ? x.t === '⇔' ? bul ? 'Jednakost važi za sve vrednosti.' : 'Tautologija: tačno za sve vrednosti, pa su strane ekvivalentne.' : bul ? 'Izraz je uvek 1.' : 'Tautologija: tačno za sve vrednosti.' : !n ? bul ? 'Izraz je uvek 0.' : 'Kontradikcija: netačno za sve vrednosti.'
    : (x.t === '⇔' ? bul ? 'Jednakost ne važi uvek, ' : 'Nije tautologija, ' : bul ? '' : 'Nije ni tautologija ni kontradikcija, ') + (bul && x.t !== '⇔' ? 'Vrednost 1 u ' : 'tačno u ') + n + ' od ' + w.length + ' redova.' + (x.t === '⇔' ? ' Ne važi za ' + tacka(protiv(x, sl)) + '.' : '') }
  function tablica(Z) {
    const { x, sl, bul } = Z, R = redovi(sl), P = podizrazi(x), v = sl.map(V), koraci = [{ o: `Za ${sl.length === 1 ? 'jedno slovo ima' : sl.length + ' slova ima'} ${R.length} ${R.length % 10 > 1 && R.length % 10 < 5 && R.length !== 12 ? 'reda' : 'redova'}. Vrednosti idu kao binarni brojevi od 0.`, t: tabela(v, R, bul) }];
    P.forEach(q => koraci.push({ o: IME[q.t][0] + ' ' + IME[q.t][1] + '.', t: tabela([...new Map([...q.a.filter(k => k.t !== 'k'), q].map(k => [kljuc(k), k])).values()], R, bul) }));
    /* na telefonu staje oko 26 znakova: duga tablica prikazuje samo slova i ceo izraz, a međukolone su u postupku */
    const sir = q => tex(q, bul).replace(/\\(left|right|overline)(?![a-z])/g, '').replace(/\\[a-zA-Z]+/g, '#').replace(/[{}\s]/g, '').length + 2, sve = [...v, ...P], ime = Z.ime.replace(/\(.*/, ''), kr = ime || (sir(x) > 16 ? sl.includes('F') ? 'f' : 'F' : '');
    const t = sve.reduce((s, q) => s + sir(q), 0) <= 26 && !ime ? tabela(sve, R, bul) : tabela([...v, x], R, bul, kr); return { koraci, rez: [t], oblici: [t], provereno: true, napomena: (kr && !ime && t.includes('&' + kr + '\\\\') ? 'Kolona $' + kr + '$ je ceo izraz, a međukolone su u postupku. ' : '') + ocena(x, sl, bul) }
  }

  /* ---- uprošćavanje: svaki korak je jedan zakon, a svaki se proverava tablicom ---- */
  const svuda = (x, f) => { let bilo = false; const h = q => { if (q.a) q = { t: q.t, a: q.a.map(h) }; const r = f(q); if (r) { bilo = true; return r } return q }; const r = h(x); return bilo ? r : null };
  const spolja = (x, f) => { let bilo = false; const h = q => { const r = f(q); if (r) { bilo = true; q = r } return q.a ? { t: q.t, a: q.a.map(h) } : q }; const r = h(x); return bilo ? r : null };
  const PRAV = [
    ['Ekvivalencija su dve implikacije.', q => q.t === '⇔' && !q.a.some(z => z.t === 'k') && O('∧', O('⇒', q.a[0], q.a[1]), O('⇒', q.a[1], q.a[0]))],
    ['Isključivo ili zapišemo preko i, ili i ne.', q => q.t === '⊕' && O('∨', O('∧', q.a[0], NE(q.a[1])), O('∧', NE(q.a[0]), q.a[1]))],
    ['Implikaciju menjamo: p ⇒ q je isto što i ¬p ∨ q.', q => q.t === '⇒' && O('∨', NE(q.a[0]), q.a[1])],
    ['NI i NILI su negacija od i, odnosno ili.', q => q.t === '↑' ? NE(O('∧', ...q.a)) : q.t === '↓' && NE(O('∨', ...q.a))]
  ];
  const neg = x => { /* De Morgan do slova */ const h = (q, n) => q.t === '¬' ? h(q.a[0], !n) : q.t === '∧' || q.t === '∨' ? O(n ? q.t === '∧' ? '∨' : '∧' : q.t, h(q.a[0], n), h(q.a[1], n)) : q.t === 'k' ? K(n ? 1 - q.k : q.k) : n ? NE(q) : q; return h(x, false) };
  /* zbir proizvoda: kocka je Map slovo → 0|1 */
  const kocke = x => { if (x.t === 'k') return x.k ? [new Map()] : []; if (x.t === 'v') return [new Map([[x.v, 1]])]; if (x.t === '¬') return [new Map([[x.a[0].v, 0]])]; const [A, B] = x.a.map(kocke); if (x.t === '∨') return [...A, ...B];
    const r = []; for (const a of A) for (const b of B) { const c = new Map(a); let ok = true; for (const [v, z] of b) { if (c.has(v) && c.get(v) !== z) { ok = false; break } c.set(v, z) } if (ok) r.push(c) } return jedne(r) };
  const kk = c => [...c].map(([v, z]) => v + z).sort().join(','), jedne = C => [...new Map(C.map(c => [kk(c), c])).values()], sadrzi = (a, b) => [...b].every(([v, z]) => a.get(v) === z);
  const lanac = (t, L, p) => L.length ? L.reduce((a, b) => O(t, a, b)) : K(p);
  const red_ = C => C.map(c => [...c].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })));
  const izK = C => lanac('∨', red_(C).map(c => lanac('∧', c.map(([v, z]) => z ? V(v) : NE(V(v))), 1)), 0);
  const pokriva = (C, o) => C.some(c => [...c].every(([v, z]) => o[v] === z)), cena = C => C.length * 100 + C.reduce((s, c) => s + c.size, 0);
  /* najkraći zapis: svi prosti implikanti pa najmanji pokrivač */
  function najkraci(x, sl) {
    const J = redovi(sl).filter(o => vr(x, o)); if (!J.length) return []; if (J.length === 1 << sl.length) return [new Map()];
    let S = J.map(o => new Map(sl.map(v => [v, o[v]]))), P = []; while (S.length) { const uz = new Set(), N = []; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j]; if (a.size !== b.size) continue; let r = null, n = 0; for (const [v, z] of a) if (!b.has(v)) { n = 9; break } else if (b.get(v) !== z) { r = v; n++ } if (n === 1) { uz.add(i); uz.add(j); const c = new Map(a); c.delete(r); N.push(c) } } P.push(...S.filter((_, i) => !uz.has(i))); S = jedne(N) }
    P = jedne(P); const T = P.map(c => J.reduce((m, o, i) => pokriva([c], o) ? m | 1n << BigInt(i) : m, 0n)), SVE = (1n << BigInt(J.length)) - 1n; let naj = null, nc = Infinity, br = 0;
    const h = (m, iz, c) => { if (++br > 60000 || c >= nc) return; if (m === SVE) { naj = iz; nc = c; return } let mi = -1, mb = 99; for (let i = 0; i < J.length; i++) if (!(m >> BigInt(i) & 1n)) { const n = T.filter(t => t >> BigInt(i) & 1n).length; if (n < mb) { mb = n; mi = i } } P.map((p, j) => [p, j]).filter(([, j]) => T[j] >> BigInt(mi) & 1n).sort((a, b) => a[0].size - b[0].size).forEach(([p, j]) => h(m | T[j], [...iz, p], c + 100 + p.size)) };
    h(0n, [], 0); return naj }
  function uprosti(Z) {
    const { sl, bul } = Z, lev = Z.ime ? Z.ime + '=' : '', koraci = [], R = redovi(sl), cilj = R.map(o => vr(Z.x, o)).join(''); let x = Z.x;
    const dodaj = (o, y) => { if (!y || isti(x, y)) return; if (R.map(q => vr(y, q)).join('') !== cilj) throw new Error('korak menja vrednost: ' + o); if (tex(y, bul) !== tex(x, bul)) koraci.push({ o, t: lev + tex(y, bul) }); x = y };
    const konst = () => dodaj('Sklonimo 0 i 1, ponovljena slova i dvostruku negaciju.', cisto(x)); konst();
    for (const [o, f] of PRAV) for (let k = 0; k < 8; k++) { const y = spolja(x, f); if (!y) break; dodaj(o, y); konst() }
    if (x.a) { const y = neg(x); dodaj('De Morganovi zakoni: negacija ulazi u zagradu, i postaje ili, a ili postaje i.', y); konst();
      let C = kocke(neg(x)); if (C.length > 400) C = jedne(C); if (!isti(neg(x), izK(C))) dodaj('Množimo zagrade (distributivnost). Članovi u kojima su slovo i njegova negacija su 0, pa otpadaju.', C.length > 12 ? izK(C = najkraci(x, sl)) : izK(C));
      for (let k = 0; k < 60; k++) { const n = korak(C, R); if (!n) break; C = n[1]; dodaj(n[0], izK(C)) }
      const M = najkraci(Z.x, sl); if (cena(M) < cena(C)) dodaj('Isti izraz može kraće, po Karnoovoj mapi.', izK(M)) }
    /* kad je polazni oblik bio kraći (na primer (a∨b)∧c), pokaži oba */
    const duz = q => q.a ? (q.t === '¬' && !q.a[0].a ? 0 : 1) + q.a.reduce((s, z) => s + duz(z), 0) : 1; const p = cisto(Z.x), vraca = p.a && duz(p) < duz(x) && !/[⇒⇔⊕↑↓]/.test(kljuc(p));
    const kr = vraca ? p : x, pre = tex(Z.x, bul), po = tex(kr, bul), t = pre === po ? lev + po : lev + pre + (bul ? '=' : '\\Leftrightarrow ') + (bul || kr.t !== '⇔' ? po : '\\left(' + po + '\\right)');
    if (pre === po && !vraca) koraci.length = 0; if (vraca) { koraci.length = 0; if (pre !== po) koraci.push({ o: 'Sklonimo 0 i 1, ponovljena slova i dvostruku negaciju.', t: lev + po }) }
    if (!koraci.length) koraci.push({ o: 'Izraz je već u najkraćem obliku koji umem da nađem.', t: lev + po });
    return { koraci, rez: [t], oblici: [t], provereno: true, napomena: pre === po ? 'Već je uprošćeno.' : kr.t === 'k' ? ocena(Z.x, sl, bul) : '' }
  }
  /* 0 i 1, x∧x, x∨¬x, ¬¬x, apsorpcija jednakih strana */
  function cisto(x) { for (let k = 0; k < 40; k++) { const y = svuda(x, q => { if (!q.a) return null; const [a, b] = q.a; if (q.t === '¬') return a.t === '¬' ? a.a[0] : a.t === 'k' ? K(1 - a.k) : null; const ka = a.t === 'k', kb = b.t === 'k', su = isti(NE(a), b) || isti(a, NE(b)), je = isti(a, b);
    switch (q.t) { case '∧': return ka ? a.k ? b : K(0) : kb ? b.k ? a : K(0) : je ? a : su ? K(0) : null; case '∨': return ka ? a.k ? K(1) : b : kb ? b.k ? K(1) : a : je ? a : su ? K(1) : null;
      case '⊕': return ka ? a.k ? NE(b) : b : kb ? b.k ? NE(a) : a : je ? K(0) : su ? K(1) : null; case '⇒': return ka ? a.k ? b : K(1) : kb ? b.k ? K(1) : NE(a) : je ? K(1) : null; case '⇔': return ka ? a.k ? b : NE(b) : kb ? b.k ? a : NE(a) : je ? K(1) : su ? K(0) : null; case '↑': return je || kb && b.k ? NE(a) : ka && a.k ? NE(b) : ka || kb || su ? K(1) : null; case '↓': return je || kb && !b.k ? NE(a) : ka && !a.k ? NE(b) : ka || kb || su ? K(0) : null } return null }); if (!y) return x; x = y } return x }
  function korak(C, R) {
    if (C.length > 1 && C.some(c => !c.size)) return ['Ili sa 1 je uvek 1.', [new Map()]];
    const A = C.filter((c, i) => !C.some((d, j) => i !== j && sadrzi(c, d) && (d.size < c.size || j < i))); if (A.length < C.length) return ['Apsorpcija: p ∨ (p ∧ q) je isto što i p.', A];
    for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = C[i], b = C[j]; if (a.size !== b.size) continue; const r = [...a].filter(([v, z]) => b.get(v) !== z); if (r.length === 1 && b.has(r[0][0])) { const c = new Map(a); c.delete(r[0][0]); return [c.size ? 'Izdvojimo zajedničko, a p ∨ ¬p je 1.' : 'Slovo ili njegova negacija je uvek 1.', jedne(C.flatMap((q, k) => k === i ? [c] : k === j ? [] : [q]))] } }
    for (let i = 0; i < C.length; i++) for (const [v, z] of C[i]) { const c = new Map(C[i]); c.delete(v); if (C.some((d, j) => j !== i && d.has(v) && d.get(v) !== z && [...d].every(([u, w]) => u === v || c.get(u) === w))) return ['Važi p ∨ (¬p ∧ q) = p ∨ q, pa jedno slovo otpada.', C.map((q, k) => k === i ? c : q)] }
    for (let i = C.length - 1; i >= 0; i--) { const D = C.filter((_, j) => j !== i); if (D.length && R.every(o => !pokriva([C[i]], o) || pokriva(D, o))) return ['Jedan član je višak: kad god je on 1, i neki drugi član je 1 (konsenzus).', D] }
    return null }

  /* jednakost ili ekvivalencija koja važi: svaka strana se uprosti do istog izraza */
  const protiv = (x, sl) => redovi(sl).find(o => !vr(x, o)), tacka = o => Object.entries(o).map(([v, k]) => '$' + v + '=' + k + '$').join(', ');
  function dokaz(Z) {
    const { x, sl, bul } = Z, S = x.a.map(q => q.t === 'v' || q.t === 'k' ? { K: [], kr: tex(q, bul) } : (u => ({ K: u.koraci, kr: u.koraci.at(-1).t }))(uprosti({ x: q, sl: slova(q), bul, ime: '' }))), vazi = !protiv(x, sl), t = tex(x, bul), koraci = [], eq = bul || x.j ? '=' : '\\Leftrightarrow ';
    S.forEach((s, j) => s.K.forEach((k, n) => { const pre = n ? s.K[n - 1].t : tex(x.a[j], bul); if (k.t !== pre) koraci.push({ o: (n ? '' : j ? 'Desna strana. ' : 'Leva strana. ') + k.o, t: pre + eq + k.t }) }));
    if (vazi) (S[0].kr !== S[1].kr || !koraci.length) && koraci.push({ o: S[0].kr === S[1].kr ? 'Obe strane su isti izraz, pa jednakost važi uvek.' : 'Obe strane imaju istu tablicu istinitosti, pa jednakost važi uvek.', t: S[0].kr + eq + S[1].kr });
    else koraci.push({ o: 'Strane nisu iste. Dovoljan je jedan primer u kome se razlikuju.', t: Object.entries(protiv(x, sl)).map(([v, k]) => v + '=' + k).join(',\\ ') });
    return { koraci, rez: [t], oblici: [t], provereno: true, napomena: ocena(x, sl, bul) } }

  /* ---- savršeni oblici ---- */
  function savrsen(Z, dis) {
    const { x, sl, bul } = Z, R = redovi(sl), J = R.filter(o => vr(x, o) === (dis ? 1 : 0)), lev = Z.ime ? Z.ime + '=' : ''; if (!J.length) { const t = lev + (dis ? '0' : '1'); return { koraci: [{ o: dis ? 'Nijedan red tablice nije 1.' : 'Nijedan red tablice nije 0.', t }], rez: [t], oblici: [t], provereno: true } }
    const cl = J.map(o => lanac(dis ? '∧' : '∨', sl.map(v => o[v] === (dis ? 1 : 0) ? V(v) : NE(V(v))), 1)), t = lev + cl.map(c => c.a && c.t !== '¬' && !(dis && bul) && cl.length > 1 ? '\\left(' + tex(c, bul) + '\\right)' : tex(c, bul)).join(dis ? bul ? '+' : '\\lor ' : bul ? '\\cdot ' : '\\land ');
    return { koraci: [{ o: `Iz tablice uzmemo redove u kojima je izraz ${dis ? 1 : 0}.`, t: tabela([...sl.map(V), x], R, bul) }, { o: dis ? 'Svaki takav red je jedan član. Slovo koje je u tom redu 0 dobija negaciju.' : 'Svaki takav red je jedna zagrada. Slovo koje je u tom redu 1 dobija negaciju.', t }], rez: [t], oblici: [t], provereno: true } }

  /* radnje za panel Reši, ili null ako zapis nije logički */
  function radnje(t, bul) { const Z = citaj(t, bul); if (!Z) return null; const T = tablica(Z), A = [{ id: 'log-tablica', ime: 'Tablica istinitosti', t, q: T }], jed = Z.x.t === '⇔' && (Z.x.j || !protiv(Z.x, Z.sl)); const u = jed ? { id: 'log-dokaz', ime: 'Dokaži', t, q: dokaz(Z) } : { id: 'log-uprosti', ime: 'Uprosti', t, q: uprosti(Z) }; bul ? A.unshift(u) : A.push(u);
    if (Z.x.t !== '⇔') A.push({ id: 'log-sdnf', ime: bul ? 'Zbir proizvoda' : 'Savršena DNF', t, q: savrsen(Z, true) }, { id: 'log-sknf', ime: bul ? 'Proizvod zbirova' : 'Savršena KNF', t, q: savrsen(Z, false) }); return A }
  return { citaj, radnje, tex, vr, slova, redovi, tablica, uprosti, savrsen, najkraci };
})();
if (typeof module !== 'undefined') module.exports = Logika;
