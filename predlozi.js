/* Predlozi za sledeći deo jednačine, učeni iz same beleške. Radi bez interneta.
   daj({pre, ceo, gore, ostale, predmet, tast}) vraća [{t: šta se ubacuje, b: koliko znakova iza kursora se menja, v: vrsta}].
   pre = zapis do kursora, gore = jednačine iznad (poslednja je najbliža), ostale = iz drugih beležaka istog predmeta, tast = znakovi koji su već na tastaturi. */
const Predlozi = (() => {
  const G = 'alpha|beta|gamma|delta|varepsilon|epsilon|zeta|eta|theta|lambda|mu|nu|xi|pi|rho|sigma|tau|varphi|phi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Sigma|Phi|Psi|Omega';
  const IND = '(?:_(?:\\{[^{}]*\\}|\\w))?', ATOM = new RegExp(`\\\\(?:dot|ddot|vec|hat|overline|underline)\\{\\\\?[A-Za-z]+\\}${IND}|\\\\mathbb\\{\\w\\}|\\\\operatorname\\{(?:\\\\mathrm\\{)?\\w+\\}?\\}|\\\\(?:mathrm|text)\\{[^{}]*\\}|(?:\\\\(?:${G})(?![a-zA-Z])|[A-Za-z])${IND}(?:\\^\\{\\\\prime\\}|\\^\\\\prime|')?(?:\\\\left\\((?:[a-z]|\\d)\\\\right\\)|\\((?:[a-z]|\\d)\\))?|\\\\[a-zA-Z]+|\\d+(?:\\{,\\}\\d+)?|[^\\s]`, 'g');
  const atomi = t => String(t).replace(/\\begin\{(\w+)\}[\s\S]*?\\end\{\1\}/g, ' § ').replace(/\\placeholder\{[^{}]*\}/g, ' ').match(ATOM) || [];
  const FN = /^\\(sin|cos|tan|ln|log|arcsin|arccos|arctan|exp|det|operatorname\{.*)$/, ZNAK = /^\\(infty|Rightarrow|Leftrightarrow|to|in|partial|forall|exists|land|lor|lnot|oplus|odot|cup|cap|subset|subseteq|nabla|parallel|angle|approx|ne|le|ge|times|circ)$/;
  const imen = a => /^(\\(dot|ddot|vec|hat|overline|underline)\{|\\mathbb)/.test(a) || new RegExp(`^(\\\\(${G})(?![a-zA-Z])|[A-Za-z])`).test(a);
  const norm = a => a.replace(/_(\w)$/, '_{$1}');
  /* šta posle čega: brojanje parova, bliži redovi vrede više */
  function model(gore, ostale) { const U = new Map(), P = new Map(), dod = (M, k, w) => M.set(k, (M.get(k) || 0) + w), red = (t, w) => { let p = '^'; for (const x of atomi(t)) { const a = norm(x); dod(U, a, w); dod(P, p + '\u0000' + a, w); p = a } }; gore.forEach((t, i) => red(t, 1 / (1 + (gore.length - 1 - i) / 8))); ostale.slice(-60).forEach(t => red(t, .12)); return { U, P } }
  let kes = null; const dajModel = (g, o) => { const k = g.join('\u0001') + '\u0002' + o.length; if (kes?.k !== k) kes = { k, m: model(g, o) }; return kes.m };
  const POC = { mat: ['\\sin ', '\\cos ', '\\ln ', '\\lim_{x\\to#?}', '\\int ', 'e^{#?}', '\\sum_{#?}^{#?}', '\\left|#?\\right|', '\\infty '], fiz: ['\\vec{#?}', '\\Delta ', '\\omega ', '\\frac{d#?}{dt}', '\\alpha ', '\\sin ', '\\cos ', '\\int '], ele: ['V_{#?}', 'I_{#?}', 'R_{#?}', '\\omega ', '\\frac{1}{#?}', 'P_{#?}'], log: ['\\lnot ', '\\overline{#?}', '\\left(#?\\right)', '\\forall ', '\\exists ', '\\sum_{#?}^{#?}', '\\log_{2}'] };
  const IZA = { mat: ['\\Rightarrow ', '\\to ', '\\in ', '\\le ', '\\ne ', '^{\\prime}'], fiz: ['\\Rightarrow ', '\\cdot 10^{#?}', '^{\\circ}', '\\approx '], ele: ['\\Rightarrow ', '\\parallel ', '\\cdot 10^{#?}', '\\approx '], log: ['\\land ', '\\lor ', '\\Rightarrow ', '\\Leftrightarrow ', '\\oplus ', '\\in '] };
  const vrsta = p => /elektro/i.test(p) ? 'ele' : /fizi/i.test(p) ? 'fiz' : /račun|racun|algorit|program/i.test(p) ? 'log' : 'mat';
  function daj({ pre = '', ceo = pre, gore = [], ostale = [], predmet = '', tast = '' }) {
    const V = vrsta(predmet), out = [], ima = new Set(), dod = (t, b = 0, v = '') => { const k = t.trim(); if (!k || ima.has(k)) return; ima.add(k); out.push({ t, b, v }) }, A = atomi(pre).map(norm), z = A.at(-1) || '^', { U, P } = dajModel(gore, ostale), cist = pre.trim();
    if (!ceo.trim()) { const g = gore.at(-1); if (g) { dod(g, 0, 'prepis'); const L = g.split('=')[0]; if (L !== g && L.trim() && L.length < 40) dod(L.trim() + '=', 0, 'leva') } }
    /* dovršavanje: V postaje V_{D1} */
    const slovo = /^([A-Za-z]|\\(?:[a-z]+))$/i.test(z) && imen(z); if (slovo) for (const [a] of [...U].filter(([a]) => a !== z && a.startsWith(z) && /^[_^('\\]/.test(a.slice(z.length)) && imen(a)).sort((x, y) => y[1] - x[1]).slice(0, 4)) dod(a, 1, 'ime');
    /* granice i nastavci koji slede iz zapisa */
    if (/\\to\s*$/.test(cist)) ['\\infty ', '0', '0^{+}', '0^{-}', '-\\infty ', '1'].forEach(t => dod(t)); if (/\\in\s*$/.test(cist)) ['\\mathbb{R}', '\\mathbb{N}', '\\mathbb{Z}', '\\mathbb{Q}'].forEach(t => dod(t)); if (/\\(forall|exists)\s*\\?\w+(_\{?\w+\}?)?$/.test(cist)) ['\\in \\mathbb{R}', '\\in \\mathbb{N}', '\\in '].forEach(t => dod(t));
    const k = cist.lastIndexOf('\\int'); if (k >= 0) { const r = cist.slice(k + 4).replace(/^_(\{[^{}]*\}|\\?\w+)(\^(\{[^{}]*\}|\\?\w+))?/, ''); if (/[a-z0-9})]$/i.test(r) && !/d(\\?[a-z]+)/.test(r.replace(/\\[a-z]*d[a-z]*/g, ''))) { const v = (/\b[xtuyzvr]\b/.exec(r.replace(/\\[a-z]+/g, ' ')) || ['x'])[0]; dod('\\,d' + v, 0, 'dx') } }
    const operand = /[\w})!\]]$|\\(infty|pi|alpha|beta|omega|theta|lambda|varphi)\s*$/.test(cist) && !/\\(sin|cos|tan|ln|log|to|in|int|sum|lim|cdot|le|ge|ne|Rightarrow|land|lor|forall|exists|lnot|approx)\s*$/.test(cist) && !/\\operatorname\{\w+\}$/.test(cist) && !/\\(lim|int|sum|prod|iint|oint)\s*(_(\{[^{}]*\}|\\?\w+))?\s*(\^(\{[^{}]*\}|\\?\w+))?\s*$/.test(cist);
    if (V === 'ele' && /\d$/.test(cist)) ['k\\Omega ', 'mA', 'V', '\\Omega ', 'µF', 'mH'].forEach(t => dod(t, 0, 'jed')); if (V === 'fiz' && /\d$/.test(cist)) ['m/s', 'm', 's', 'kg', 'N', 'J'].forEach(t => dod(t, 0, 'jed'));
    /* iz beleške: šta je ranije stajalo posle istog znaka */
    const vredi = a => (imen(a) || FN.test(a) || ZNAK.test(a)) && !(a.length === 1 && tast.includes(a)) && !/^\\mathrm/.test(a), kan = [...U].filter(([a]) => vredi(a) && a !== z).map(([a, w]) => [a, w * .35 + (P.get(z + '\u0000' + a) || 0) * 3, P.get(z + '\u0000' + a) || 0]).filter(([a, , p]) => p || !operand || /^\d/.test(z) && !ZNAK.test(a)).sort((x, y) => y[1] - x[1]);
    const raz = a => /\\[a-zA-Z]+$/.test(a) ? a + ' ' : a; kan.slice(0, 6).forEach(([a]) => dod(raz(a), 0, 'ucen'));
    (operand ? IZA : POC)[V].forEach(t => dod(t)); return out.slice(0, 12) }
  return { daj, atomi }
})();
if (typeof module !== 'undefined') module.exports = Predlozi;
