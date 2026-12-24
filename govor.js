/* Izgovorene (ili ukucane) srpske reči → LaTeX i izmene postojeće jednačine. Radi bez interneta.
   Govor.jednacina(tekst) → {tex, nepoznato:[…]};  Govor.izmena(tex, naredba) → {tex}|{radnja}|{greska} */
const Govor = (() => {
  const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'đ', е: 'e', ж: 'ž', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'ć', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'č', џ: 'dž', ш: 'š' };
  const latinica = t => t.replace(/[а-џ]/gi, c => { const l = CYR[c.toLowerCase()]; return !l ? c : c === c.toLowerCase() ? l : l[0].toUpperCase() + l.slice(1) });
  const cirilica = t => { const m = Object.fromEntries(Object.entries(CYR).map(([a, b]) => [b, a])); return t.replace(/lj|nj|dž|[a-zđžćčš]/gi, x => { const c = m[x.toLowerCase()]; return !c ? x : x[0] === x[0].toLowerCase() ? c : c.toUpperCase() }) };
  const ogoli = t => latinica(t).toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* ---- reči ---- */
  const mapa = s => Object.fromEntries(s.trim().split(/\s*\|\s*/).flatMap(x => { const [k, v] = x.split('='); return k.trim().split(/\s+/).map(w => [w, v.trim()]) }));
  const SLOVA = mapa('iks=x|ipsilon igrek=y|zet ze=z|be=b|ce=c|de=d|ef=f|ge=g|ha=h|jot=j|ka=k|el=l|em=m|en=n|pe=p|ku=q|er=r|es=s|te=t|ve=v');
  const GRCKA = mapa('alfa alfe alfi alpha=\\alpha|beta bete beti=\\beta|gama game gamma=\\gamma|delta delte=\\delta|epsilon=\\varepsilon|teta tete theta=\\theta|lambda lambde=\\lambda|mi=\\mu|ksi=\\xi|pi=\\pi|ro=\\rho|sigma sigme=\\sigma|tau=\\tau|fi=\\varphi|hi=\\chi|psi=\\psi|omega omege=\\omega|eta ete=\\eta|zeta=\\zeta|ni=\\nu');
  const VELIKA = { '\\gamma': '\\Gamma', '\\delta': '\\Delta', '\\theta': '\\Theta', '\\lambda': '\\Lambda', '\\sigma': '\\Sigma', '\\varphi': '\\Phi', '\\psi': '\\Psi', '\\omega': '\\Omega', '\\pi': '\\Pi' };
  const FUNK = mapa('sinus sinusa sin=\\sin|kosinus kosinusa cosinus cos kos=\\cos|tangens tangensa tan tg=\\operatorname{tg}|kotangens kotangensa cotangens ctg=\\operatorname{ctg}|arkussinus arcsin=\\arcsin|arkuskosinus arccos=\\arccos|arkustangens arctg=\\operatorname{arctg}|ln=\\ln|log logaritam logaritma=\\log|determinanta det=\\det|maksimum=\\max|minimum=\\min');
  const JED = mapa('nula nule nuli nulu=0|jedan jedna jedno jednog jednu jedinica jedinici jedinicu=1|dva dve dvije dvojka=2|tri trojka=3|cetiri cetvorka=4|pet petica=5|sest sestica=6|sedam sedmica=7|osam osmica=8|devet devetka=9|deset=10|jedanaest=11|dvanaest=12|trinaest=13|cetrnaest=14|petnaest=15|sesnaest=16|sedamnaest=17|osamnaest=18|devetnaest=19');
  const DES = mapa('dvadeset=20|trideset=30|cetrdeset=40|pedeset=50|sezdeset=60|sedamdeset=70|osamdeset=80|devedeset=90');
  const STO = mapa('sto stotinu=100|dvesta dvjesta=200|trista=300|cetiristo=400|petsto=500|seststo sesto=600|sedamsto=700|osamsto=800|devetsto=900');
  const RED = mapa('prvi prvu prva=1|drugi drugu druga=2|treci trecu treca=3|cetvrti cetvrtu cetvrta=4|peti petu peta=5|sesti sestu sesta=6|sedmi sedmu sedma=7|osmi osmu osma=8|deveti devetu deveta=9|deseti desetu deseta=10|nti ntu=n');
  const DEO = mapa('polovina polovine polovinu=2|trecina trecine trecinu=3|cetvrtina cetvrtine cetvrtinu=4|petina petine petinu=5|sestina sestine=6|sedmina sedmine=7|osmina osmine osminu=8|devetina devetine=9|desetina desetine desetinu=10');
  /* Višečlani izrazi se prvo svedu na jednu oznaku. */
  const IZRAZI = [
    ['veci ili jednak\\w*( od)?|vece ili jednako( od)?|veca ili jednaka( od)?|>=|≥', '\\ge'], ['manji ili jednak\\w*( od)?|manje ili jednako( od)?|manja ili jednaka( od)?|<=|≤', '\\le'],
    ['(nije jednako|razlicit\\w* od|razlicit\\w*|!=|≠)', '\\ne'], ['priblizno( jednako)?|≈', '\\approx'], ['(je )?(jednak\\w*)( je| sa)?|iznosi|=', '='], ['ve[cć][ieau] od|vece( nego)?|vec[ieau] nego|>', '>'], ['manj[ieau] od|manje( nego)?|<', '<'],
    ['ako i samo ako|ekvivalentno( je)?( sa)?|⇔', '\\Leftrightarrow'], ['(iz toga )?sledi( da)?( je)?|povlaci|⇒', '\\Rightarrow'], ['tezi( ka| u| prema)?|→', '\\to'],
    ['ne pripada|∉', '\\notin'], ['pripada|∈', '\\in'], ['za svak[oiu]\\w*|∀', '\\forall'], ['ne postoji', '\\nexists'], ['postoji|∃', '\\exists'], ['unija|∪', '\\cup'], ['presek|∩', '\\cap'], ['podskup( od)?', '\\subset'], ['prazan skup', '\\varnothing'],
    ['(skup\\w* )?prirodnih( brojeva)?|prirodni\\w* broj\\w*', '\\mathbb{N}'], ['(skup\\w* )?celih( brojeva)?|celi\\w* broj\\w*', '\\mathbb{Z}'], ['(skup\\w* )?racionalnih( brojeva)?', '\\mathbb{Q}'], ['(skup\\w* )?realnih( brojeva)?|realni\\w* broj\\w*', '\\mathbb{R}'], ['(skup\\w* )?kompleksnih( brojeva)?', '\\mathbb{C}'],
    ['plus minus|±', '\\pm'], ['(po)?mnozeno( sa| s)?|puta|krat|×|·|\\*', '\\cdot'], ['(sve|celo|cijelo)( to| ovo| zajedno| skupa)? (kroz|(po)?d(i?j)?eljeno( sa| s| na)?)|(to|ovo)( sve)? (kroz|(po)?d(i?j)?eljeno( sa| s| na)?)', 'SVEKROZ'], ['(po)?d(i?j)?eljeno( sa| s| na)?|kroz|razlomljeno( sa)?|razlomacka( crta)?|/', 'KROZ'], ['plus|\\+', '+'], ['minus|−|–|-', '-'],
    ['u krugu plus|\\+ u krugu|⊕', '\\oplus'], ['tacka u krugu|⊙', '\\odot'], ['kruzic|∘', '\\circ'], ['beskonacno\\w*|∞', '\\infty'], ['stepeni|stepena(?! )|°', 'STEPENI'],
    ['arkus sinus|ark sinus', 'arkussinus'], ['arkus kosinus|ark kosinus', 'arkuskosinus'], ['arkus tangens|ark tangens', 'arkustangens'], ['prirodni logaritam|logaritam prirodni|el en', 'ln'],
    ['na kvadrat|kvadrat|na drugu|kvadriran\\w*|²', 'NA 2'], ['na kub|kub|na trecu|³', 'NA 3'], ['transponovan[oa]|na te', 'TRANSP'], ['inverzn[oa]', 'INV'], ['na minus prv[ui]( stepen)?', 'INV'],
    ['na stepen|stepen|na|\\^', 'NA'], ['(sa |u )?(donjim? )?indeks(om|u)?|_', 'IND'],
    ['(otvor\\w*|otvorena|leva|nova) zagrada|(otvori|u) zagrad[ui]|\\(', '('], ['(zatvor\\w*|desna|kraj) zagrad[aeu]|zagrada (se )?zatvor\\w*|\\)', ')'],
    ['po modulu|apsolutna? vr(ij)?ednost( od)?|apsolutno( od)?|modu[ol]\\w*( od)?', 'APS'], ['(pod )?(kvadratn\\w+ )?kor(i?j)?en\\w*|√', 'KOREN'], ['razlomak', 'RAZLOMAK'], ['(kraj|zatvori|izadji iz)( iz)? ?(korena|razlomka|integrala|limesa|sume|stepena|indeksa|brojioca|imenioca|apsolutne|matrice|determinante)', 'KRAJ'], ['kraj', 'KRAJ'],
    ['odredjeni integral|integral|∫', 'INTEGRAL'], ['suma|∑', 'SUMA'], ['limes|limesa|lim', 'LIMES'], ['prvi izvod|izvod', 'IZVOD'], ['drugi izvod', 'IZVOD2'], ['faktorijel|!', 'FAKT'], ['vektor|vektora', 'VEKTOR'], ['dve tacke|duplo tacka', 'DDOT'], ['tacka', 'DOT'], ['drugo prim|sekundum', 'PRIM2'], ['prim', 'PRIM'], ['nadvuceno|konjugovano|komplement', 'NADV'],
    ['matrica|matricu', 'MATRICA'], ['novi red', 'NOVIRED'], ['veliko|veliki', 'VELIKO'], ['malo|mali', 'MALO'], ['zarez|cel[aiu]h?|cijel[aiu]h?|,', ','], ['procen(a)?t\\w*|posto|%', '\\%'], ['parcijalno|∂', '\\partial'], ['paralelno( sa)?', '\\parallel'], ['normalno na', '\\perp'], ['logicko i', '\\land'], ['logicko ili|ili', '\\lor'], ['negacija|nije', '\\neg']
  ].map(([r, v]) => [new RegExp('^(?:' + r + ')(?![a-z0-9])'), v]);
  const TIHO = new Set(['je', 'da', 'pa', 'to', 'ovo', 'od', 'iz', 'po', 'do', 'kad', 'kada', 'gde', 'sa', 'za', 'skup', 'skupu', 'skupa', 'ovaj', 'znaci', 'hajde', 'ajde', 'napisi', 'pisi', 'molim', 'bre', 'brate', 'eto', 'evo', 'sve', 'onda']);

  function norm(tekst) {
    let s = ' ' + tekst.replace(/([A-Z])(?![\p{L}\d])/gu, (m, c, i, a) => /[\p{L}\d]/u.test(a[i - 1] || '') ? m : ' veliko ' + c + ' ');
    s = ogoli(s).replace(/plus-minus/g, 'plus minus').replace(/(\d)[.,](\d)/g, '$1D$2').replace(/(\d)\s*:\s*(\d)/g, '$1 kroz $2').replace(/\b(n)[- ]?(tu|ti|tom)\b/g, 'nti').replace(/([a-z])([\d²³])/g, '$1 $2').replace(/(\d)([a-ce-z])/g, '$1 $2').replace(/[.?;:]+(\s|$)/g, ' ').replace(/([-+=<>()\/*^_,!²³°√∫∑∞±·×−–≤≥≠≈⇒⇔→∈∉∀∃∪∩⊕⊙∘∂])/g, ' $1 ').replace(/< +=/g, '<=').replace(/> +=/g, '>=').replace(/! +=/g, '!=').replace(/\s+/g, ' ').trim();
    return s }
  function reci(tekst) { // → lista oznaka {t:'num'|'var'|'fn'|'op', v, w: izvorna reč}
    let s = norm(tekst); const duz = s.length;
    const out = []; let poz = 0;
    while (s) {
      let m; const p = duz - s.length, k0 = out.length; if (k0) for (let k = k0 - 1; k >= 0 && out[k].p === undefined; k--) out[k].p = poz; poz = p;
      if (m = /^\d+(D\d+)?/i.exec(s)) { out.push({ t: 'num', v: m[0].replace(/d/i, '{,}'), w: m[0].replace(/d/i, ',') }); s = s.slice(m[0].length).trim(); continue }
      let hit = null; for (const [re, v] of IZRAZI) if ((m = re.exec(s)) && m[0] && (!hit || m[0].trim().length > hit[0].length)) hit = [m[0].trim(), v, m[0].length];
      if (hit) { for (const v of hit[1].split(' ')) out.push(/^\d$/.test(v) ? { t: 'num', v, w: '' } : FUNK[v] ? { t: 'fn', v: FUNK[v], w: hit[0] } : { t: 'op', v, w: hit[0] }); s = s.slice(hit[2]).trim(); continue }
      m = /^\S+/.exec(s); const w = m[0]; s = s.slice(w.length).trim();
      if (FUNK[w]) out.push({ t: 'fn', v: FUNK[w], w });
      else if (w in JED) out.push({ t: 'num', v: JED[w], w, r: 'j' }); else if (w in DES) out.push({ t: 'num', v: DES[w], w, r: 'd' }); else if (w in STO) out.push({ t: 'num', v: STO[w], w, r: 's' });
      else if (w === 'hiljadu' || w === 'hiljada' || w === 'hiljade') out.push({ t: 'num', v: '1000', w, r: 'h' });
      else if (w === 'pola' || w === 'po-la') out.push({ t: 'tex', v: '\\frac{1}{2}', w });
      else if (w in DEO) out.push({ t: 'deo', v: DEO[w], w }); else if (w in RED) out.push({ t: 'red', v: RED[w], w });
      else if (GRCKA[w]) out.push({ t: 'var', v: GRCKA[w], w }); else if (SLOVA[w]) out.push({ t: 'var', v: SLOVA[w], w });
      else if (/^[a-z]$/.test(w)) out.push({ t: 'var', v: w, w });
      else if (/^d[a-z]$/.test(w) && !TIHO.has(w)) out.push({ t: 'var', v: 'd', w }, { t: 'var', v: w[1], w: '' });
      else out.push({ t: TIHO.has(w) ? 'tiho' : '?', v: w, w });
    }
    for (const o of out) o.p ??= poz;
    /* Složeni brojevi: dvesta dvadeset (i) pet; dva zarez pet. */
    const z = []; const isR = (o, r) => o?.t === 'num' && o.r && r.includes(o.r);
    for (let i = 0; i < out.length; i++) {
      const a = out[i];
      if (a.t === 'num' && a.r) {
        let v = 0, k = i, last = 5; const ord = { h: 4, s: 3, d: 2, j: 1 };
        if (isR(a, 'j') && isR(out[k + 1], 'h')) { v = +a.v * 1000; k += 2; last = 4 }
        while (isR(out[k], 'hsdj') && ord[out[k].r] < last) { if (last === 2 && +out[k].v > 9) break; v += +out[k].v; last = ord[out[k].r]; k++; if (last > 1 && out[k]?.w === 'i' && isR(out[k + 1], 'j')) k++ }
        z.push({ t: 'num', v: String(v), p: a.p, w: out.slice(i, k).map(o => o.w).join(' ') }); i = k - 1;
      } else z.push(a);
    }
    for (let i = 1; i < z.length - 1; i++) if (z[i].v === ',' && /^(zarez|c(i?je|e)l)/.test(z[i].w) && z[i - 1].t === 'num' && z[i + 1].t === 'num' && !z[i - 1].v.includes(',') && !z.some(o => o.v === 'MATRICA' || o.v === '\\det')) { z.splice(i - 1, 3, { t: 'num', v: z[i - 1].v + '{,}' + z[i + 1].v, w: 'broj', p: z[i - 1].p }); i-- }
    return z;
  }

  const ATOMOP = new Set(['(', 'APS', 'KOREN', 'RAZLOMAK', 'INTEGRAL', 'SUMA', 'LIMES', 'IZVOD', 'IZVOD2', 'VEKTOR', 'VELIKO', 'MALO', 'MATRICA', '\\infty', '\\varnothing', '\\partial', '\\mathbb{N}', '\\mathbb{Z}', '\\mathbb{Q}', '\\mathbb{R}', '\\mathbb{C}']);
  const SEP = new Set(['=', '<', '>', '\\le', '\\ge', '\\ne', '\\approx', '\\Rightarrow', '\\Leftrightarrow', '\\to', '\\in', '\\notin', '\\forall', '\\exists', '\\nexists', '\\cup', '\\cap', '\\subset', '\\oplus', '\\odot', '\\circ', '\\parallel', '\\perp', '\\land', '\\lor', '\\neg', ',']);

  function jednacina(tekst) {
    const T = reci(tekst), nepoznato = []; let i = 0, bezInd = 0;
    /* Sama reč „zagrada“: otvara posle operatora, zatvara posle člana. */
    let dub = 0; T.forEach((o, k) => { if (/^zagrad[aeu]$/.test(o.v)) { const p = T[k - 1], clan = p && (p.t === 'num' || p.t === 'var' || p.t === 'deo' || p.v === ')' || p.v === 'FAKT' || p.v === 'PRIM'); o.t = 'op'; o.v = dub && clan ? ')' : '(' } if (o.v === '(') dub++; if (o.v === ')') dub-- });
    const pk = (k = 0) => T[i + k], je = (...v) => pk() && v.includes(pk().v) && pk().t !== 'num', uzmi = (...v) => je(...v) && (i++, true);
    const rec = (...w) => pk()?.t === 'tiho' && w.includes(pk().v) && (i++, true);
    const gr = x => { const m = /^\\left\((.*)\\right\)$/.exec(x); if (!m) return x; let d = 0; for (const t of x.match(/\\left\(|\\right\)|[^]/g).slice(0, -1)) { if (t === '\\left(') d++; if (t === '\\right)' && !--d) return x } return m[1] };
    const spoj = (a, b) => a + (/\\[a-zA-Z]+$/.test(a) && /^[a-zA-Z]/.test(b) ? ' ' : '') + b;
    const pocetak = o => o && (['num', 'var', 'fn', 'deo', 'tex'].includes(o.t) || o.t === 'op' && ATOMOP.has(o.v));
    const imaKraj = () => { let d = 0; for (let k = i; k < T.length; k++) { const v = T[k].v; if (['KOREN', 'RAZLOMAK', 'INTEGRAL', 'SUMA', 'LIMES', 'MATRICA'].includes(v)) d++; if (v === 'KRAJ') { if (!d) return true; d-- } if (v === '=' && !d) return false } return false };
    /* Argument: do „kraj“ ako postoji; posle „od/iz“ i prosti sabirci (sinus od alfa plus beta). */
    function arg(siri, m = true) {
      if (imaKraj()) { const x = izraz(); uzmi('KRAJ'); return gr(x) }
      if (je('(')) { const x = clan(); return gr(x) }
      let x = proizvod(m);
      if (siri) while (je('+', '-') && pk(1) && ['num', 'var'].includes(pk(1).t)) { const o = pk().v; i++; x = spoj(x + o, proizvod(m)) }
      return x }
    function fn() {
      let f = pk().v, st = ''; i++;
      if (uzmi('NA')) st = '^{' + stepen() + '}'; else if (uzmi('INV')) st = '^{-1}';
      if (f === '\\log') { if (pk()?.v === 'osnove' || pk()?.v === 'osnovom' || pk()?.v === 'osnovi') { i++; f += '_{' + atom() + '}' } else if (pk()?.v === 'za' && /^osnov/.test(pk(1)?.v || '')) { i += 2; f += '_{' + atom() + '}' } else if (uzmi('IND')) f += '_{' + atom() + '}' }
      if (f === '\\det' && matricaSledi()) return mat('vmatrix');
      const od = rec('od', 'iz'), par = je('('); if (!pocetak(pk()) && !je('-')) return f + st;
      if (od && !par) { const a = arg(true, 'fn'); if (f === '\\log' && pk()?.v === 'po' && /^osnov/.test(pk(1)?.v || '')) { i += 2; f += '_{' + atom() + '}' } return f + st + (/[+\-]/.test(a.slice(1)) || a[0] === '-' ? '\\left(' + a + '\\right)' : (/^[a-zA-Z0-9]/.test(a) && /[a-z]$/.test(f + st) ? ' ' : '') + a) }
      const a = par ? clan() : proizvod('fn'); if (f === '\\log' && pk()?.v === 'po' && /^osnov/.test(pk(1)?.v || '')) { i += 2; f += '_{' + atom() + '}' } return f + st + (/^[a-zA-Z0-9]/.test(a) && /[a-zA-Z]$/.test(f + st) ? ' ' : '') + a }
    function matricaSledi() { let k = i; while (T[k] && T[k].v !== 'KRAJ') { if (T[k].v === ',' || T[k].v === 'NOVIRED') return true; if (T[k].v === '=') return false; k++ } return false }
    function mat(env) {
      const rows = [[]]; let cur = '';
      const flush = () => { if (cur) rows.at(-1).push(cur); cur = '' };
      while (pk() && !je('KRAJ', '=')) { if (uzmi(',')) flush(); else if (uzmi('NOVIRED')) { flush(); rows.push([]) } else { const p = i, x = zbir(); if (i === p) { i++; continue } if (cur) flush(); cur = x } }
      flush(); uzmi('KRAJ'); const n = Math.max(...rows.map(r => r.length)); return `\\begin{${env}}` + rows.filter(r => r.length).map(r => [...r, ...Array(n - r.length).fill('\\placeholder{}')].join(' & ')).join('\\\\ ') + `\\end{${env}}` }
    function stepen() { // posle „na“
      if (T[i - 1]?.w === '^' && pk()?.t === 'num') return T[i++].v; /* ukucano x^2 y: stepen je samo 2 */
      const o = pk(); if (o?.t === 'red') { i++; if (pk()?.v === 'NA' && pk().w === 'stepen') i++; return o.v }
      if (uzmi('-')) { const r = pk(); if (r?.t === 'red') { i++; return '-' + r.v } return '-' + atom() }
      return je('(') ? gr(clan()) : pocetak(o) ? osnova() + (pk()?.t === 'var' && T[i - 1].t === 'num' && T[i - 1].w ? atom() : '') : '\\placeholder{}' }
    function osnova() {
      const o = pk(); i++;
      if (o.t === 'num') { if (pk()?.t === 'deo') { const d = pk().v; i++; return `\\frac{${o.v}}{${d}}` } return o.v }
      if (o.t === 'tex') return o.v; if (o.t === 'deo') return `\\frac{1}{${o.v}}`;
      if (o.t === 'fn') { i--; return fn() }
      if (o.t === 'var') { if (pk()?.v === 'od' && pk(1) && (pocetak(pk(1))) && /^[a-zA-Z]$/.test(o.v)) { i++; const a = arg(true); return o.v + '\\left(' + gr(a) + '\\right)' } return o.v }
      switch (o.v) {
        case '(': { const x = izraz(); uzmi(')'); return '\\left(' + x + '\\right)' }
        case 'VELIKO': { const a = pk(); if (a?.t !== 'var') return ''; i++; return VELIKA[a.v] || (a.v[0] === '\\' ? a.v : a.v.toUpperCase()) }
        case 'MALO': return pk()?.t === 'var' ? osnova() : '';
        case 'APS': return '\\left|' + arg(true) + '\\right|';
        case 'VEKTOR': return '\\vec{' + (pocetak(pk()) ? osnova() : '\\placeholder{}') + '}';
        case 'KOREN': { let n = ''; const p = T[i - 2]; if (p?.t === 'red' && p.used) n = '[' + p.v + ']'; rec('iz', 'od'); return '\\sqrt' + n + '{' + (pocetak(pk()) || je('-') ? arg(true) : '\\placeholder{}') + '}' }
        case 'RAZLOMAK': { const a = zbirDo('KROZ'); uzmi('KROZ', 'SVEKROZ'); const b = pocetak(pk()) || je('-') ? arg(false) : '\\placeholder{}'; return `\\frac{${gr(a) || '\\placeholder{}'}}{${b}}` }
        case 'MATRICA': return mat('pmatrix');
        case 'INTEGRAL': { let g = ''; if (pk()?.v === 'od') { let k = i, im = false; for (; k < T.length && T[k].v !== '='; k++) if (T[k].v === 'do') { im = true; break } i++; if (im) { const a = zbir(); rec('do'); const b = granica(); g = `_{${a}}^{${b}}` } } rec('od'); uzmi('('); const j = i; for (let k = i; k < T.length; k++) if (T[k].t === 'var' && T[k].v === 'd' && T[k + 1]?.t === 'var') { T[k] = { t: 'dx', v: '\\,d' + (T[k + 1].v[0] === '\\' ? T[k + 1].v : T[k + 1].v), w: '' }; T.splice(k + 1, 1); break }
          i = j; let x = zbir(); if (/[^\\]?[+]|.-/.test(x) && pk()?.t === 'dx' && /^(?:[^{}]|\{[^{}]*\})*[+-]/.test(x.slice(1))) x = '\\left(' + gr(x) + '\\right)'; if (uzmi(')')); if (pk()?.t === 'dx') { x += pk().v; i++ } uzmi('KRAJ'); return '\\int' + g + (g || /^[\\(]/.test(x) ? '' : ' ') + x }
        case 'SUMA': { let g = ''; if (rec('po')) { const v = prom(); rec('od'); const a = atom(); rec('do'); g = `_{${v}=${a}}^{${granica()}}` } else if (rec('od', 'za')) { const v = prom(); uzmi('='); rec('od'); const a = atom(); rec('do'); g = `_{${v}=${a}}^{${granica()}}` } rec('od'); return '\\sum' + g + (g ? '' : ' ') + (pocetak(pk()) || je('-') ? proizvod() : '') }
        case 'LIMES': { rec('kad', 'kada', 'za'); let g = ''; if (T.slice(i, i + 3).some(o => o.v === '\\to')) { const v = prom(); uzmi('\\to'); g = `_{${v}\\to ${uzmi('-') ? '-' : ''}${granica()}}`.replace('\\to \\', '\\to\\') } rec('od'); return '\\lim' + g + (g ? '' : ' ') + (pocetak(pk()) || je('-') ? proizvod() : '') }
        case 'IZVOD': case 'IZVOD2': { const n = o.v === 'IZVOD2' ? '^{2}' : ''; rec('od'); const a = pocetak(pk()) ? atom() : ''; const v = rec('po') ? prom() : 'x'; return /^[a-zA-Z]$/.test(a) || !a ? `\\frac{d${n}${a}}{d${v}${n}}` : `\\frac{d${n}}{d${v}${n}}\\left(${gr(a)}\\right)` }
      }
      return o.v }
    function imenilac() { let b = atom(); if (T[i - 1].t === 'num') while (pk()?.t === 'var' || je('KOREN')) b = spoj(b, atom()); return b }
    function prom() { const o = pk(); if (o?.t === 'var') { i++; return o.v } return atom() }
    function granica() { bezInd = 1; let x = atom(); bezInd = 0; if (je('+', '-') && pk(1)?.t === 'num') { x += pk().v; i++; x += atom() } return x }
    function atom() { // osnova sa indeksom, stepenom, prim…
      if (!pocetak(pk())) { if (pk()?.t === 'red' && pk(1)?.v === 'KOREN') { pk().used = 1; i++ } else return '\\placeholder{}' }
      const prvi = pk(); let x = osnova();
      if (!bezInd && (prvi.t === 'var' && !/^(\\pi|e|d)$/.test(prvi.v) || prvi.v === 'VELIKO') && T[i - 1].t === 'var' && pk()?.t === 'num' && /^\d\d?$/.test(pk().v) && pk().w) { let n = ''; while (pk()?.t === 'num' && /^\d$/.test(pk().v) && n.length < 2) { n += pk().v; i++ } if (!n) { n = pk().v; i++ } x += '_{' + n + '}' }
      for (;;) {
        if (uzmi('IND')) x += '_{' + (je('(') ? gr(clan()) : pocetak(pk()) ? osnova() : '\\placeholder{}') + '}';
        else if (je('NA') && !(pk().w === 'na' && !pk(1))) { i++; x += '^{' + stepen() + '}' }
        else if (uzmi('INV')) x += '^{-1}'; else if (uzmi('TRANSP')) x += '^{T}'; else if (uzmi('FAKT')) x += '!'; else if (je('PRIM', 'PRIM2')) { x += uzmi('PRIM') ? "'" : (i++, "''"); if (pk()?.v === 'od' && pocetak(pk(1)) && /^[a-zA-Z]'/.test(x)) { i++; x += '\\left(' + gr(arg(true)) + '\\right)' } } else if (uzmi('\\%')) x += '\\%'; else if (uzmi('STEPENI')) x += '^{\\circ}';
        else if (uzmi('DDOT')) x = `\\ddot{${x}}`; else if (je('DOT') && /^[a-zA-Z\\]/.test(x)) { i++; x = `\\dot{${x}}` } else if (uzmi('NADV')) x = `\\overline{${x}}`;
        else return x } }
    const clan = atom;
    function preskoci() { while (pk()) { const o = pk(); if (o.t === '?') { nepoznato.push(o.w); i++ } else if (o.t === 'red' && pk(1)?.v !== 'KOREN') { nepoznato.push(o.w); i++ } else return } }
    function proizvod(uFunkciji) {
      let znak = ''; while (je('-', '+', '\\pm')) { znak += pk().v; i++ } preskoci();
      let x = '', deo = atom();
      for (;;) {
        preskoci(); const o = pk();
        if (je('KROZ') && !(uFunkciji === 'fn' && pk(1)?.t !== 'num')) { i++; const n = gr(deo); let d = ''; if (je('-')) { d = '-'; i++ } let b = pocetak(pk()) || pk()?.t === 'red' ? imenilac() : '\\placeholder{}'; deo = `\\frac{${n}}{${d}${gr(b)}}`; continue }
        if (je('\\cdot') && !(uFunkciji && pk(1)?.t === 'fn')) { i++; x = spoj(spoj(x, deo), '\\cdot'); const m = je('-'); if (m) { i++; deo = '\\left(-' + atom() + '\\right)' } else deo = atom(); continue }
        if (o && (pocetak(o) || o.t === 'red' && pk(1)?.v === 'KOREN') && !(uFunkciji && (o.t === 'fn' || ['INTEGRAL', 'SUMA', 'LIMES'].includes(o.v)))) {
          const p = T[i - 1]; if (o.t === 'num' && p.t === 'num') { x = spoj(spoj(x, deo), '\\cdot'); deo = atom(); continue }
          const n = atom(), lepi = /^\d/.test(n) || !/^([a-zA-Z0-9]|\\[a-zA-Z]+)(_.*)?$/.test(deo) || !/^([a-zA-Z]|\\(alpha|beta|gamma|pi|omega|varphi|theta|lambda))/.test(n); x = spoj(x, deo); deo = n; void lepi; continue }
        break }
      return znak + spoj(x, deo) }
    function zbir() { let x = proizvod(); preskoci(); while (je('+', '-', '\\pm')) { const o = pk().v; i++; preskoci(); x = spoj(x + o, pocetak(pk()) || pk()?.t === 'red' ? proizvod() : '') } return x }
    function zbirDo(kraj) { const k = T.findIndex((o, n) => n >= i && o.v === kraj); if (k < 0) return zbir(); const rest = T.splice(k), x = izraz(); T.push(...rest); return x }
    function izraz() {
      let x = '', strana = '';
      for (;;) {
        preskoci(); const o = pk(); if (!o) break;
        if (o.v === ')' || o.v === 'KRAJ') break;
        if (o.v === 'SVEKROZ') { i++; strana = `\\frac{${gr(strana)}}{${pocetak(pk()) ? gr(imaKraj() ? arg(false) : imenilac()) : '\\placeholder{}'}}`; continue }
        if (o.t === 'op' && SEP.has(o.v)) { x = spoj(spoj(x, strana), o.v); strana = ''; i++; continue }
        if (o.t === 'tiho') { if (o.v === 'je' && strana && pk(1) && (pk(1).t === 'num' || pk(1).t === 'var' || pk(1).v === '-')) { x = spoj(x, strana) + '='; strana = '' } i++; continue }
        if (['+', '-', '\\pm'].includes(o.v) && strana) { i++; strana = spoj(strana + o.v, pocetak(pk()) || pk()?.t === 'red' ? proizvod() : ''); continue }
        const p = i, y = zbir(); if (i === p) { if (o.w) nepoznato.push(o.w); i++; continue } strana = spoj(strana, y) }
      return spoj(x, strana) }
    let tex = ''; while (pk()) { const p = i; tex = spoj(tex, izraz()); if (je(')', 'KRAJ')) i++; else if (i === p) i++ }
    return { tex: tex.replace(/(\\placeholder\{\})+$/, m => tex === m ? '' : m).trim(), nepoznato };
  }

  /* ---- izmene ---- */
  function kanon(t) { // jednak zapis za poređenje: \frac12 = \frac{1}{2}, x^2 = x^{2}
    const L = t.replace(/\\left(?=[(\[])|\\right(?=[)\]])/g, '').replace(/(?<!\\)\\[,;: !]/g, '').replace(/\{,\}/g, 'D').match(/\\(?:left|right)\s*(?:\\[{}]|.)|\\[a-zA-Z]+|\\.|\d+(?:D\d+)?|[^\s]/g) || [];
    const out = []; let i = 0;
    const arg = () => { if (L[i] === '{') { let d = 0; do { if (L[i] === '{') d++; if (L[i] === '}') d--; one(); } while (d && i < L.length) } else if (L[i] !== undefined) { if (/^\d\d/.test(L[i])) { out.push('{', L[i][0], '}'); L[i] = L[i].slice(1) } else { out.push('{'); one(); out.push('}') } } };
    const one = () => { const x = L[i++]; out.push(x); if (x === '^' || x === '_') arg(); else if (x === '\\frac' || x === '\\dfrac') { arg(); arg() } else if (x === '\\sqrt') { if (L[i] === '[') while (L[i] !== undefined && out.at(-1) !== ']') one(); arg() } else if (['\\vec', '\\dot', '\\ddot', '\\overline', '\\boxed', '\\cancel', '\\hat', '\\mathbb', '\\operatorname'].includes(x)) arg() };
    while (i < L.length) one();
    return out.join('\u0000').replace(/\\operatorname\u0000\{\u0000\\mathrm\u0000\{\u0000((?:[a-z]\u0000)+)\}\u0000\}/g, '\\operatorname\u0000{\u0000$1}').split('\u0000').filter(Boolean) }
  function pisi(T) { let s = '', d = 0, ok = true; for (const x of T) { if (x === '(') d++; if (x === ')' && --d < 0) ok = false } ok = ok && !d;
    for (const x of T) { const y = x === '(' && ok ? '\\left(' : x === ')' && ok ? '\\right)' : x.replace(/D(?=\d)/, '{,}'); s += (/\\[a-zA-Z]+$/.test(s) && /^[a-zA-Z]/.test(y) ? ' ' : '') + y } return s }
  const nadji = (T, P) => { const r = []; for (let i = 0; P.length && i + P.length <= T.length; i++) if (P.every((p, k) => T[i + k] === p)) { r.push(i); i += P.length - 1 } return r };
  const nizak = P => { let d = 0; return P.some((x, i) => { if (/^[({\[]$|^\\left/.test(x)) d++; if (/^[)}\]]$|^\\right/.test(x)) d--; return i > 0 && !d && /^([+\-=<>]|\\pm|\\le|\\ge)$/.test(x) }) || P[0] === '-' };
  function umetni(T, i, n, B) { const p = T[i - 1], q = T[i + n], slob = /^([({\[=<>&,]|\\left.|\\(le|ge|ne|Rightarrow|to|\\))$/, z = nizak(B) && ((p && !slob.test(p) && (p !== '+' || B[0] === '-')) || (q && !/^([)}\]=<>+\-&,]|\\right.|\\(le|ge|ne|Rightarrow|\\|cdot(?!.)))$/.test(q)) || q === '\\cdot'), brojevi = /\d$/.test(p || '') && /^\d/.test(B[0] || '') || /\d$/.test(B.at(-1) || '') && /^\d/.test(q || '');
    return [...T.slice(0, i), ...(z || brojevi ? ['(', ...B, ')'] : B), ...T.slice(i + n)] }
  const RB = { prvo: 0, prvi: 0, prvu: 0, drugo: 1, drugi: 1, drugu: 1, trece: 2, treci: 2, trecu: 2, cetvrto: 3, cetvrti: 3, poslednje: -1, poslednji: -1, zadnje: -1, zadnji: -1 };
  function sredi(T) { // posle brisanja: višak operatora i prazne zagrade
    let s; do { s = T.length; for (let i = 0; i < T.length; i++) { const a = T[i], b = T[i + 1], op = x => /^([+\-]|\\cdot|\\pm)$/.test(x || '');
      if (op(a) && (b === undefined || /^([)}=<>+]|\\cdot|\\right.|\\(le|ge|ne))$/.test(b))) { T.splice(i, 1); break }
      if ((a === '+' || a === '\\cdot') && (i === 0 || /^([({=<>]|\\left.|\\(le|ge|ne))$/.test(T[i - 1]))) { T.splice(i, 1); break }
      if (a === '(' && b === ')') { T.splice(i, 2); break }
      if (a === '{' && b === '}') { if (T[i - 1] === '^' || T[i - 1] === '_') T.splice(i - 1, 3); else T.splice(i + 1, 0, '\\placeholder', '{', '}'), i += 4; break } } } while (T.length < s); return T }
  function radnja(n) { const t = ogoli(n).replace(/[.,!?]+$/, '').trim(); return /^(ponisti|vrati( nazad)?|vrati izmenu|undo)$/.test(t) ? 'ponisti' : /^(ponovi|vrati ponisteno)$/.test(t) ? 'ponovi' : /^(novi red|predji u novi red)$/.test(t) ? 'novired' : null }
  /* Razlaže naredbu. dajA: pretvara izgovoreni deo u ono što se traži (LaTeX ili običan tekst). */
  function naredba(n) {
    const cist = latinica(n).replace(/[.!?]+\s*$/, '').trim(), t = cist.replace(/^(?:(?:e|pa|a|i|sad|sada|onda|hajde|ajde|daj|molim te|možeš li|mozes li|može li|hoću|hocu|želim|zelim|treba|da|mi|samo|ovaj|znači|znaci|ma)[ ,]+)+(?=\S)/i, ''), o = t.toLowerCase().normalize('NFC'); let m;
    const deo = (i, j) => t.slice(i, j).trim(), zam = (a, b, vise) => ({ v: 'zameni', a: a.replace(/[ ,]+$/, ''), b: b.trim(), ...vise });
    if (m = /^ne\s+(.+?)[, ]+(?:nego|već|vec|no)\s+(.+)$/i.exec(t)) return zam(m[1], m[2], { zadnji: 1 });
    if (m = /^umj?esto\s+(.+?)[, ]+(?:(?:stavi|napiši|napisi|upiši|upisi|ide|treba|neka|da|bude|hoću|hocu)\s+)+(.+)$/i.exec(t)) return zam(m[1], m[2]);
    if (m = /^(?:stavi|napiši|napisi|upiši|upisi)\s+(.+?)\s+umj?esto\s+(.+)$/i.exec(t)) return zam(m[2], m[1]);
    if (m = /^(?:(?:stavi|napiši|napisi)\s+)?(?:sve|celo|cijelo|to|ovo)(?:\s+(?:sve|ovo|to|zajedno|skupa|izraz))?\s+(?:(?:stavi|ide|staviš|je)\s+)?(pod\s+(?:.+\s+)?kor(?:i?j)?en\w*|u\s+zagrad\w*|u\s+okvir\w*|(?:na|kroz|puta|podeljeno|podijeljeno|deljeno)\s+.+)$/i.exec(t)) return { v: 'omotaj', kako: m[1].toLowerCase().replace(/\s+/g, ' ') };
    if (m = /^(.+?)\s+(?:promeni|promijeni|zameni|zamijeni|prebaci)[šs]?\s+(?:u|sa|na)\s+(.+)$/i.exec(t)) return zam(m[1], m[2], { meko: 1 });
    if (m = /^(.+?)\s+umj?esto\s+(.+)$/i.exec(t) || /^(.+?)[, ]+a\s+ne\s+(.+)$/i.exec(t)) return zam(m[2], m[1], { meko: 1 });
    if (m = /^(zameni|zamijeni|zamijeni|promeni|promijeni|prepravi|ispravi)(?:š|s|te|ti)?\s+(svuda\s+|sve\s+|svako\s+)?/.exec(o)) { const p = m[0].length; let best = null; for (const s of o.slice(p).matchAll(/\s(sa|s|u|na)\s/g)) { const r = { a: deo(p, p + s.index), b: deo(p + s.index + s[0].length), veza: s[1] }; if (r.veza === 'na' && /^(kvadrat|kub|stepen|\S+(i|u)$)/.test(r.b.toLowerCase())) continue; if (!best || s[1] === 'sa' && best.veza !== 'sa') best = r } return best && { v: 'zameni', sve: !!m[2] || /\bsvuda$/.test(o), a: best.a, b: best.b.replace(/\s+svuda$/i, '') } }
    if (m = /^(?:obriši|obrisi|izbriši|izbrisi|ukloni|skini|briši|brisi|obrišeš|obrises|izbrišeš|izbrises)(?:te|ti)?(?:\s+|$)/.exec(o)) { let a = deo(m[0].length); const s = /^(svuda|svako)\s+/i.exec(a); if (s) a = a.slice(s[0].length); if (/^sve$/i.test(a)) return { v: 'isprazni' }; if (/^(poslednj\w*|zadnj\w*)( član| broj| deo| reč| simbol)?$/i.test(a) || !a) return { v: 'zadnje' }; return { v: 'obrisi', a, sve: !!s } }
    if (m = /^(?:dodaj|dodaš|dodas|ubaci|ubaciš|upiši|upisi|stavi|staviš|dopiši|dopisi)\s+/.exec(o)) { const r = deo(m[0].length), l = r.toLowerCase(); let k;
      if (k = /^(sve|celu? jednačinu|to|ovo)?\s*(u okvir|u zagradu|u zagrade|pod koren)$/.exec(l)) return { v: 'omotaj', kako: k[2] }; if (k = /^(sve |to |ovo )(na .+)$/.exec(l)) return { v: 'omotaj', kako: k[2] };
      if (k = /^(.*?)\s+(na početak|na pocetak|na kraj)$/.exec(l) || /^(na početak|na pocetak|na kraj)\s+(.*)$/.exec(l)) { const nap = /poč|poc/.test(l.slice(0, 11) === k[1] ? k[1] : k[2]) || /poč|poc/.test(k[1].startsWith('na ') ? k[1] : k[2]); return { v: 'dodaj', gde: nap ? 'pocetak' : 'kraj', a: k[1].startsWith('na ') && /^(na po|na kraj)/.test(k[1]) ? r.slice(k[1].length).trim() : r.slice(0, k[1].length).trim() } }
      if (k = /^(.*?)\s+(iza|posle|nakon|ispred|pre|prije)\s+(.*)$/.exec(l)) return { v: 'dodaj', gde: /^(ispred|pre|prije)$/.test(k[2]) ? 'pre' : 'posle', a: r.slice(0, k[1].length).trim(), b: r.slice(l.length - k[3].length).trim() };
      if (k = /^(iza|posle|nakon|ispred|pre|prije)\s+(\S+)\s+(.*)$/.exec(l)) return { v: 'dodaj', gde: /^(ispred|pre|prije)$/.test(k[1]) ? 'pre' : 'posle', a: r.slice(l.length - k[3].length).trim(), b: r.slice(k[1].length).trim().slice(0, k[2].length) };
      return { v: 'dodaj', gde: 'kraj', a: r } }
    if (/^uokviri/.test(o)) return { v: 'omotaj', kako: 'u okvir' };
    if (m = /^(pomnoži|pomnozi|podeli|podijeli)\s+(sve\s+|obe strane\s+|to\s+)?(sa\s+)?/.exec(o)) return { v: /^pod/.test(m[1]) ? 'podeli' : 'pomnozi', a: deo(m[0].length) };
    return null }
  const redni = a => { const m = /^(\S+)\s+(?=\S)/.exec(a), k = m && ogoli(m[1]); return m && k in RB && !/^\s*koren/i.test(a.slice(m[0].length)) ? [RB[k], a.slice(m[0].length)] : [null, a] };
  function izmena(tex, tekst) {
    const n = naredba(tekst); if (!n) return { greska: 'Počni sa: zameni, obriši, dodaj, podeli, pomnoži, uokviri ili poništi.' };
    let T = kanon(tex); const OP = /^(na [a-z]|kvadrat|kub|(plus|minus|puta|jednako|manje|vece)$)/, U = s => { if (OP.test(ogoli(s))) { const r = jednacina('x ' + s); if (!r.nepoznato.length && r.tex) return kanon(r.tex).slice(1) } const r = jednacina(s); if (r.nepoznato.length || !r.tex) throw 'Nisam razumeo: „' + (r.nepoznato.join(' ') || s) + '“.'; return kanon(r.tex) };
    const biraj = (a, sve) => { const [k, s] = redni(a), P = U(s), h = nadji(T, P); if (!h.length) throw 'U jednačini nema: „' + s + '“.'; if (sve) return [h, P]; const x = k === null ? h[0] : h.at(k < 0 ? k : 0 + k); if (x === undefined || k >= h.length) throw 'Nema toliko pojavljivanja: „' + s + '“.'; return [[x], P] };
    const strane = f => { const r = [[]]; let d = 0; for (const x of T) { if (/^[({\[]$|^\\left/.test(x)) d++; if (/^[)}\]]$|^\\right/.test(x)) d--; if (!d && /^([=<>]|\\(le|ge|ne|approx))$/.test(x)) r.push(x, []); else r.at(-1).push(x) } return r.flatMap(x => Array.isArray(x) ? f(x) : [x]) };
    try {
      if (n.v === 'zameni') { const [h, P] = biraj(n.zadnji ? 'poslednje ' + n.a : n.a, n.sve), B = U(n.b); const z = /^([+\-=<>^]|\\cdot|\\[lg]e)$/, po = z.test(P[0]), b = po && !z.test(B[0]) && P.length > 1 && P[0] !== '^' ? [P[0], ...B] : B; for (const i of h.reverse()) T = po || z.test(B[0]) && B[0] !== '-' ? [...T.slice(0, i), ...b, ...T.slice(i + P.length)] : umetni(T, i, P.length, b) }
      else if (n.v === 'obrisi') { const [h, P] = biraj(n.a, n.sve); for (const i of h.reverse()) T.splice(i, P.length); T = sredi(T) }
      else if (n.v === 'isprazni') T = [];
      else if (n.v === 'zadnje') { /* poslednji sabirak ili desna strana */ let d = 0, k = T.length - 1; for (; k > 0; k--) { if (/^[)}\]]$|^\\right/.test(T[k])) d++; if (/^[({\[]$|^\\left/.test(T[k])) d--; if (!d && /^([+\-=<>]|\\(le|ge|pm|cdot))$/.test(T[k])) break } T = T.slice(0, k) }
      else if (n.v === 'dodaj') { let r = n.a; const B = /^(plus|minus|puta|jednako|kroz|podeljeno|na )\b/i.test(r) || /^(plus|minus|puta|jednako|kroz)/i.test(ogoli(r)) ? null : U(r);
        if (n.gde === 'kraj') { if (B) T.push(...((/\d$/.test(T.at(-1) || '') && /^\d/.test(B[0])) ? ['\\cdot'] : []), ...B); else { const o = ogoli(r); if (/^(na |kroz|podeljeno)/.test(o)) { const R = U('x ' + r); if (/^na /.test(o)) T.push(...R.slice(1)); else { const i = R.indexOf('x'); T = [...R.slice(0, i), ...T, ...R.slice(i + 1)] } } else T.push(...(/^(plus|minus|puta|jednako)$/.test(o) ? U(r) : U('x ' + r).slice(1))) } }
        else if (n.gde === 'pocetak') T = [...(B || U(r)), ...T];
        else { const [h, P] = biraj(n.b), at = n.gde === 'pre' ? h[0] : h[0] + P.length; T.splice(at, 0, ...(B || U('x ' + r).slice(1))) } }
      else if (n.v === 'omotaj') { if (/^u okvir/.test(n.kako)) T = T[0] === '\\boxed' ? T : ['\\boxed', '{', ...T, '}'];
        else { /* „sve“ je desna strana, ako jednakost postoji */ let d = 0, k = T.length - 1; for (; k >= 0; k--) { if (/^[)}\]]$|^\\right/.test(T[k])) d++; if (/^[({\[]$|^\\left/.test(T[k])) d--; if (!d && /^([=<>]|\\(le|ge|ne|approx|Rightarrow))$/.test(T[k])) break } const L = T.slice(0, k + 1), D = T.slice(k + 1);
          const q = razumi('x x ' + 'sve ' + n.kako.replace(/^pod koren$/, 'pod korenom')); if (q.nepoznato.length) throw 'Nisam razumeo: „' + q.nepoznato.join(' ') + '“.'; const K = kanon(q.tex), at = K.findIndex((x, i) => x === 'x' && K[i + 1] === 'x'); T = [...L, ...K.slice(0, at), ...D, ...K.slice(at + 2)] } }
      else { const A = U(n.a), z = x => nizak(x) ? ['(', ...x, ')'] : x; T = strane(x => n.v === 'podeli' ? ['\\frac', '{', ...x, '}', '{', ...A, '}'] : [...z(x), '\\cdot', ...z(A)]) }
      return { tex: pisi(T) };
    } catch (e) { if (typeof e === 'string') return { greska: e }; throw e } }
  function izmenaTeksta(s, tekst) {
    const n = naredba(tekst); if (!n) return { greska: 'Počni sa: zameni, obriši, dodaj ili poništi.' };
    const o = x => latinica(x).toLowerCase(), cir = /[а-џ]/i.test(s), kao = x => cir ? cirilica(x) : x, S = o(s); /* o menja dužinu samo za љ, њ, џ */
    const map = []; let L = ''; for (let i = 0; i < s.length; i++) for (const c of o(s[i])) { map.push(i); L += c } map.push(s.length); void S;
    const nadjiT = a => { const [k, x] = redni(a), q = o(x), r = []; for (let i = L.indexOf(q); i >= 0; i = L.indexOf(q, i + 1)) if (!/[\p{L}\d]/u.test(L[i - 1] || '') && !/[\p{L}\d]/u.test(L[i + q.length] || '')) r.push([map[i], map[i + q.length]]); return [r, k, x] };
    const jedan = a => { const [r, k, x] = nadjiT(n.zadnji && a === n.a ? 'poslednje ' + a : a), h = k === null ? r[0] : r.at(k); return h || { greska: 'U tekstu nema: „' + x + '“.' } }, cist = x => x.replace(/ {2,}/g, ' ').replace(/ ([.,;:!?])/g, '$1');
    if (n.v === 'isprazni') return { tex: '' }; if (n.v === 'zadnje') return { tex: s.replace(/\s*\S+\s*$/, '') };
    if (n.v === 'zameni' || n.v === 'obrisi') { const b = n.v === 'zameni' ? kao(n.b) : ''; if (n.sve) { const [r, , x] = nadjiT(n.a); if (!r.length) return { greska: 'U tekstu nema: „' + x + '“.' }; let t = s; for (const [a, z] of r.reverse()) t = t.slice(0, a) + b + t.slice(z); return { tex: cist(t) } } const h = jedan(n.a); return h.greska ? h : { tex: cist(s.slice(0, h[0]) + b + s.slice(h[1])) } }
    if (n.v === 'dodaj') { const a = kao(n.a); if (n.gde === 'kraj') return { tex: cist(s + (s && !/\s$/.test(s) ? ' ' : '') + a) }; if (n.gde === 'pocetak') return { tex: a + ' ' + s }; const h = jedan(n.b); return h.greska ? h : { tex: cist(n.gde === 'pre' ? s.slice(0, h[0]) + a + ' ' + s.slice(h[0]) : s.slice(0, h[1]) + ' ' + a + s.slice(h[1])) } }
    return { greska: 'To radi samo u jednačini.' } }

  /* Slobodan govor: ispravke u hodu i „sve ovo pod korenom“ prvo se prepišu u obične reči, pa ih čita jednacina(). */
  const ODN = '(?:(?:je )?jednak\\w*(?: je| sa)?|iznosi|=|<=|>=|<|>|manje(?: od)?|vece(?: od)?)', OPER = '(?:plus|minus|puta|krat|kroz|(?:po)?d(?:i?j)?eljeno(?: sa| s| na)?|(?:po)?mnozeno(?: sa)?|od|iz|do|\\(|zagrada|[-+*/·]|' + ODN + ')', NAR = '(?:na(?: [^ ]+)?|kvadrat|kub|\\^|indeks)';
  const GLAGOL = /(?:^| )(?:zameni|zamijeni|promeni|promijeni|prepravi|obrisi|izbrisi|ukloni|dodaj|uokviri|podeli|podijeli|pomnozi) /;
  const ISPR = /(?:^| )(?:, )?(?:a )?ne (?:, )?(?!pripada|postoji|jednako)((?:(?! ne | sve ).)+?) (?:, )?(?:nego|vec|no) (.+)$/;
  const PARDON = /(?:^| )(?:, )?(?:pardon|ispravka|greska|izvini\w*|izvinjavam se|hocu reci|hteo sam reci|htela sam reci|mislim|odnosno|to jest|tj|ne(?: , ne| ne)*(?: , nego| nego)?)(?: ,)? (?!pripada|postoji|jednako)(.+)$/;
  const SVE = /(?:^| )(?:, )?(?:(?:pa|i|onda|a) )*(?:stavi\w* )?(?:(?:sve|celo|cijelo|citavo|ceo izraz|cijeli izraz)(?: (?:ovo|to|zajedno|skupa|izraz))?|(?:to|ovo)(?: sve| zajedno)?) (?:(?:stavi\w*|ide|je) )?(pod (?:(\w+) )?(?:kvadratn\w+ )?kor(?:i?j)?en\w*|u zagrad\w*|na(?= )|kvadrat|kub|puta|krat|pomnozeno(?: sa| s)?)(?= |$)/;
  const isto = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  function razumi(t) { const lo = logika(t, true); if (lo && !t.slice(0, lo.od).trim() && !/[\p{L}\d]/u.test(t.slice(lo.do))) return { tex: lo.tex, nepoznato: [], ...(lo.pretp ? { pretp: lo.pretp } : {}) };
    let n = norm(t), m, spor = []; const zatvori = x => { const d = (x.match(/\(/g) || []).length - (x.match(/\)/g) || []).length; return x + ' )'.repeat(Math.max(0, d)) }, cist = x => x.replace(/[ ,]+$/, '').trim();
    if ((m = GLAGOL.exec(n)) && m.index > 0) { const l = razumi(n.slice(0, m.index)), e = l.tex && izmena(l.tex, n.slice(m.index).trim()); return !e || e.greska ? { tex: l.tex, nepoznato: [...l.nepoznato, n.slice(m.index).trim()] } : { tex: e.tex, nepoznato: l.nepoznato } }
    for (let k = 0; k < 20; k++) {
      const h = [ISPR, PARDON, SVE].map(x => x.exec(n)).map((x, i) => x && [x.index, i, x]).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; if (!h) break;
      m = h[2]; let P = cist(n.slice(0, m.index)); if (!P) { if (h[1] === 2) break; n = h[1] ? m[1] : m[2]; continue }
      if (h[1] === 0) { const C = m[2], w = P.split(' '), B = kanon(jednacina(m[1]).tex); let a = -1, z = 0;
        if (B.length) for (let e = w.length; e > 0 && a < 0; e--) for (let q = 1; q <= Math.min(e, 14); q++) { const x = w.slice(e - q, e); if (/^(kroz|na|sa|od|iz|puta|\/|\^|jednako|=)$/.test(x[0]) || q > 1 && /^(\w+zarez|od|iz|,)$/.test(x[0])) continue; const j = jednacina(x.join(' ')); if (!j.nepoznato.length && isto(kanon(j.tex), B) && !(/^(polovin|trecin|cetvrtin)/.test(x[0]) && /^(jed|dv|tri|\d)/.test(w[e - q - 1] || ''))) { a = e - q; z = e; break } }
        if (a < 0) { spor.push(m[1]); n = zadnji(P, C) }
        else if (z === w.length) n = [...w.slice(0, a), C].join(' ');
        else { const x = /^(.+?)((?: (?:plus|minus|\+|-|jednako|=|, |sve |to |ovo |pa ).*)?)$/.exec(C), cd = /(^| )(plus|minus|\+|-)( |$)/.test(m[1]) ? [0, C, ''] : x; n = [...w.slice(0, a), cd[1], ...w.slice(z)].join(' ') + cd[2] } }
      else if (h[1] === 1) n = zadnji(P, m[1]);
      else { const o = [...P.matchAll(new RegExp('(?:^| )' + ODN + '(?= |$)', 'g'))].at(-1), at = o ? o.index + o[0].length : 0, L = P.slice(0, at), D = zatvori(P.slice(at).trim()), R = n.slice(m.index + m[0].length), g = m[1];
        n = (L + ' ' + (/^pod/.test(g) ? (m[2] && !/^kvadratn/.test(m[2]) ? m[2].replace(/(em|im|om)$/, 'i') + ' ' : '') + 'koren iz ( ' + D + ' )' : /^u zag/.test(g) ? '( ' + D + ' )' : '( ' + D + ' ) ' + g) + R).trim() } }
    const j = jednacina(n); return { tex: j.tex, nepoznato: [...j.nepoznato, ...spor] } }
  /* Bez onoga „šta“ ispravlja: menja se poslednji činilac, odnosno sve od poslednjeg znaka kad i ispravka počinje znakom. */
  function zadnji(P, C) {
    const kl = new RegExp('^' + NAR + '(?= |$)').test(C) ? NAR : new RegExp('^' + OPER + '(?= |$)').test(C) && !/^(od|iz|do|\(|zagrada)/.test(C) ? OPER : null;
    const o = [...P.matchAll(new RegExp('(?:^| )' + (kl || '(?:' + OPER + '|na|indeks)') + '(?= |$)', 'g'))].at(-1);
    return (o ? P.slice(0, kl ? o.index : o.index + o[0].length) + ' ' : '') + C }

  /* Sam nalazi jednačine u rečenici. Vraća [tekst, tex, tekst…]. */
  const REL = new Set(['=', '<', '>', '\\le', '\\ge', '\\ne', '\\approx', '\\to', '\\in', '\\notin', '\\Rightarrow', '\\Leftrightarrow']), BIN = new Set([...REL, '+', '-', '\\pm', '\\cdot', 'KROZ', 'SVEKROZ', '\\cup', '\\cap', '\\oplus', '\\odot', '\\circ', '\\subset', '\\parallel', '\\perp', '\\land']);
  function razdvoji(t, mala) {
    const sm = x => mala ? x.replace(/(veliko |veliki |veliка )?(?<![\p{L}\d])(\p{Lu})(?![\p{L}\d])/giu, (m, v, c) => v ? m : c.toLowerCase()) : x;
    const W = [...t.matchAll(/\S+/g)].map(m => ({ a: m.index, z: m.index + m[0].length, n: norm(sm(m[0])), kraj: /[.;:?!]$/.test(m[0]) })).filter(w => w.n); if (!W.length) return { s: [t], nepoznato: [] };
    let q = 0; for (const w of W) { w.p = q; q += w.n.length + 1 } const N = W.map(w => w.n).join(' '), rec = p => { let k = 0; while (k + 1 < W.length && W[k + 1].p <= p) k++; return k };
    const T = reci(N), oper = o => o && (['num', 'var', 'deo', 'tex', 'fn'].includes(o.t) || o.t === 'op' && ['(', 'KOREN', 'INTEGRAL', 'SUMA', 'LIMES', 'IZVOD', 'IZVOD2', 'VEKTOR', 'VELIKO', 'APS', 'RAZLOMAK', '\\infty', '\\varnothing', '\\mathbb{R}', '\\mathbb{N}', '\\mathbb{Z}', '\\mathbb{Q}', '\\mathbb{C}', 'MATRICA'].includes(o.v)), zav = o => o && (oper(o) && o.t !== 'fn' || [')', 'FAKT', 'PRIM', 'PRIM2', 'DOT', 'DDOT', 'TRANSP', 'INV', 'NADV', 'STEPENI', 'KRAJ', '\\%'].includes(o.v));
    const lepak = o => /^(?:, )?(?:a )?(?:ne (?:(?!nego|vec|pripada|postoji).){1,40} (?:nego|vec) |(?:pardon|ispravka) |(?:(?:pa|i|onda|a) )*(?:stavi\w* )?(?:sve|celo|to|ovo)(?: (?:ovo|to|sve|zajedno|skupa))? (?:pod kor|na |u zagrad|puta |kvadrat|kub))/.exec(N.slice(o.p));
    const runs = []; let cur = null, ziv = 0; const zatv = () => { if (cur?.length) runs.push(cur); cur = null };
    for (let k = 0; k < T.length; k++) { const o = T[k], pr = T[k - 1], sl = T[k + 1];
      if (cur) { const l = o.p >= ziv && lepak(o); if (l) ziv = o.p + l[0].length }
      if (o.p < ziv) { cur.push(o); continue }
      if (cur && pr && W[rec(pr.p)].kraj && rec(o.p) > rec(pr.p)) zatv();
      const vez = o.t === 'tiho' && cur && (/^(od|iz)$/.test(o.v) && (pr.t === 'fn' || pr.t === 'red' || /^(KOREN|INTEGRAL|SUMA|IZVOD2?|APS|PRIM|NA|INV)$/.test(pr.v) || pr.t === 'num' && !pr.w || pr.t === 'var' && T[k + 2] && sl && oper(sl) && (T[k + 2].v === '=' || !T[k + 2])) || /^(kad|kada|za|do|po|od)$/.test(o.v) && cur.some(x => /^(INTEGRAL|SUMA|LIMES|IZVOD2?)$/.test(x.v)) || /^skup/.test(o.v));
      const redni = o.t === 'red' && (pr?.v === 'NA' || pr?.v === '-' || sl?.v === 'KOREN');
      const spoj = o.t === 'var' && /^[iau]$/.test(o.w) && cur?.some(x => REL.has(x.v)) && zav(pr) && oper(sl) && (REL.has(T[k + 2]?.v) || T[k + 2]?.v === 'od' && REL.has(T[k + 4]?.v) || sl.v === 'VELIKO' && REL.has(T[k + 3]?.v));
      const zarez = o.v === ',' && !cur?.some(x => x.v === 'MATRICA' && !cur.some(y => y.v === 'KRAJ')) || o.v === '\\lor' || o.v === '\\neg' || o.v === 'NOVIRED' && !cur?.some(x => x.v === 'MATRICA');
      if (o.t === '?' || o.t === 'tiho' && !vez || o.t === 'red' && !redni || spoj || zarez) { zatv(); continue }
      (cur ??= []).push(o) }
    zatv();
    const s = ['']; let at = 0; const nep = [];
    for (let R of runs) {
      const i0 = T.indexOf(R[0]), i1 = T.indexOf(R.at(-1)); let a = 0, z = R.length;
      const slab = o => o.t === 'var' && /^[iauosk]$/.test(o.w);
      while (z > 1 && !zav(R[z - 1]) && R[z - 1].t !== 'dx') z--;
      while (z - a > 1 && slab(R[z - 1]) && R[z - 2].v !== 'VELIKO' && zav(R[z - 2]) && (T[i1 + 1] || R[z]) && (R[z - 1].w !== 'a' ? !(R[z - 2].t === 'var' && T[i1 + 1]?.v === 'gde') : R[z - 2].t === 'num')) z--;
      while (z - a > 1 && (BIN.has(R[a].v) && R[a].v !== '-' || /^(NA|KRAJ|FAKT|PRIM|PRIM2|DOT|DDOT|IND|\)|STEPENI)$/.test(R[a].v))) a++;
      if (z - a > 1 && slab(R[a]) && oper(R[a + 1]) && (T[i0 + a - 1] ? R[a].w !== 'a' || T[i0 + a - 1].t === '?' && !R.some(o => o.w === 'b') || T[i0 + a - 1].v === ',' : /^[iu]$/.test(R[a].w))) a++;
      R = R.slice(a, z);
      const dokaz = R.some((o, k) => BIN.has(o.v) && (k > 0 && zav(R[k - 1]) || (k === 0 && o.v === '-' && R[1]?.t === 'num')) && (oper(R[k + 1]) || R[k + 1]?.v === '-') || o.v === 'NA' && k > 0 && zav(R[k - 1]) && (R[k + 1]?.t === 'red' || oper(R[k + 1]) || R[k + 1]?.v === '-') || /^(FAKT|INV|TRANSP|DDOT)$/.test(o.v) && zav(R[k - 1]) || o.t === 'fn' && R[k + 1] && oper(R[/^(od|iz)$/.test(R[k + 1].v) ? k + 2 : k + 1]) || o.v === 'KOREN' && R[k + 1] && oper(R[/^(od|iz)$/.test(R[k + 1].v) ? k + 2 : k + 1]) || o.v === 'INTEGRAL' && R.some(x => x.v === 'd') || o.v === 'SUMA' && R.some(x => x.v === 'do') || o.v === 'LIMES' && R.some(x => x.v === '\\to') || o.v === 'RAZLOMAK' && R.some(x => x.v === 'KROZ') || o.v === 'MATRICA' && R.some(x => x.v === ','));
      if (!dokaz) continue;
      const p = rec(R[0].p), nx = T[T.indexOf(R.at(-1)) + 1]; let k = nx ? rec(nx.p - 1) : W.length - 1; if (nx && rec(nx.p) === k && k > p && nx.v !== ',') k--;
      const raw = t.slice(W[p].a, W[k].z), rep = /[.,;:?!]+$/.exec(raw)?.[0] || '', j = razumi(sm(raw.slice(0, raw.length - rep.length))); if (!j.tex) continue;
      nep.push(...j.nepoznato); s[s.length - 1] += t.slice(at, W[p].a); s.push(j.tex, rep); at = W[k].z }
    s[s.length - 1] += t.slice(at); return { s, nepoznato: nep } }

  /* Diktirani tekst: „jednačina … kraj jednačine“ postaje jednačina u redu. Vraća redove [tekst, tex, tekst…]. */
  /* ---- logički iskazi: „za svako x1, x2 iz veliko X postoji y iz veliko Y tako da se x1 slika u y“ → (∀x₁,x₂∈X)(∃y∈Y) x₁↦y ----
     Vraća {od, do, tex} za prvi iskaz u tekstu, ili null. Ono što ne razume ostaje tekst. */
  const SKUP = { realn: 'R', realan: 'R', prirodn: 'N', prirodan: 'N', celi: 'Z', ceo: 'Z', cijeli: 'Z', racional: 'Q', kompleks: 'C' }, BR_ = { nula: 0, jedan: 1, dva: 2, tri: 3, cetiri: 4, pet: 5, nule: 0 };
  function logika(t, mala) {
    const T = [...t.matchAll(/[\p{L}]+\d*|\d+(?:[.,]\d+)?|[₀-₉]+|[^\s]/gu)].map(m => ({ n: ogoli(m[0]).replace(/^([a-z]+)[₀-₉]+$/, '$1'), r: m[0], a: m.index, b: m.index + m[0].length })), N_ = T.length;
    let pretp = null, i = 0; const w = (k = 0) => T[i + k]?.n || '', je = (re, k = 0) => re.test(w(k)), uz = re => je(re) && !!++i;
    const slovo = (k, sk) => { const x = T[k]; if (!x) return null; let m = /^([a-z])(\d*)$/.exec(x.n); if (m) return { s: m[1], d: m[2], g: x.r[0] !== x.r[0].toLowerCase() }; const v = SLOVA[x.n] || GRCKA[x.n]; return v && (x.n.length > 2 || sk && !/^(se|te|je)$/.test(x.n) || /^(en|em|ef|ge|ka|ha)$/.test(x.n)) ? { s: v, d: '', g: false } : null };
    const indeks = d => { if (d) return '_{' + d + '}'; if (T[i]?.a === T[i - 1]?.b && /^[₀-₉]+$/.test(T[i].r)) return '_{' + [...T[i++].r].map(c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('') + '}'; if (w() === '_' && /^\d+$/.test(w(1))) { i += 2; return '_{' + T[i - 1].n + '}' } if (w() in BR_ || /^\d$/.test(w()) && !/^[-+*/^=<>]/.test(w(1))) return '_{' + (BR_[w()] ?? w()) + '}' + (i++, ''); return '' };
    const prom = () => { const p = i, V = uz(/^velik\w*$/) || (uz(/^malo$/), false), q = slovo(i); if (!q) { i = p; return null } i++; const d = indeks(q.d); return (V || q.g && !mala && !d ? q.s.length === 1 ? q.s.toUpperCase() : q.s : q.s) + d };
    const skup = () => { const p = i; uz(/^skup\w*$/); uz(/^svih$/); const k = Object.keys(SKUP).find(k => w().startsWith(k)); if (k) { i++; uz(/^broj\w*$/); return '\\mathbb{' + SKUP[k] + '}' } uz(/^velik\w*$/); const q = slovo(i, true); if (!q || q.s.length > 1) { i = p; return null } i++; const S = q.s.toUpperCase(), d = indeks(q.d); return (/^[RNZQ]$/.test(S) && !d ? '\\mathbb{' + S + '}' : S) + d };
    const PRIP = /^(iz|∈|pripada|pripadaju|od)$/;
    const uSkup = () => { const p = i; uz(/^koj\w$/); const ne = uz(/^ne$/) || w() === '∉'; if (w() === '∉') i++; else if (je(/^je$/) && je(/^(iz|element)/, 1)) { i += 2 } else if (!uz(PRIP) && !(je(/^element\w*$/) && ++i) && !(je(/^u$/) && je(/^(skup|velik)/, 1) && ++i)) { i = p; return null } uz(/^skup\w*$/); const s = skup(); if (!s) { i = p; return null } return (ne ? '\\notin ' : '\\in ') + s };
    const poredi = () => { const p = i; uz(/^je$/); let o = null; const m = { '>': '>', '<': '<', '≥': '\\ge ', '≤': '\\le ', '≠': '\\ne ' }; if (m[w()]) { o = m[w()]; i++; if (/[<>]/.test(o) && uz(/^=$/)) o = o === '<' ? '\\le ' : '\\ge ' } else if (je(/^vec[ei]$|^veci?$/) || je(/^manj[ei]$/) || je(/^razlicit\w*$/)) { o = je(/^v/) ? '>' : je(/^m/) ? '<' : '\\ne '; i++; if (uz(/^ili$/)) { uz(/^jednak\w*$/); o = o === '>' ? '\\ge ' : '\\le ' } uz(/^od$/) } if (!o) { i = p; return null } let v = null; if (/^\d/.test(w())) v = T[i++].r.replace(/[.,]/, '{,}'); else if (w() in BR_) v = String(BR_[T[i++].n]); else v = prom(); if (v === null) { i = p; return null } return o + v };
    const jeKv = () => je(/^(∀|∃|postoj[ie]|svak\w*)$/) || je(/^za$/) && je(/^svak/, 1) || je(/^ne$/) && je(/^postoj/, 1);
    /* Prepoznavanje govora ume da proguta slovo („postoji iz R“). Tada se predlaže slovo koje se u iskazu koristi, a nijedan kvantor ga nije uveo. */
    const FALI = '\u0002', slova = x => [...new Set(x.replace(/\\(?:mathbb|operatorname|mathrm)\{[^}]*\}/g, ' ').match(/\\(?:alpha|beta|gamma|delta|varepsilon|epsilon|lambda|mu|varphi|omega)(?![a-z])|(?<![\\a-zA-Z])[a-zA-Z](?:_\{\w+\})?/g) || [])];
    const dopuni = (Q, telo) => { const vez = Q.flatMap(q => q.V), sve = slova(telo), k = [...sve, 'x', 'y', 'n', 'm', 'a'].filter((v, j, L) => !vez.includes(v) && L.indexOf(v) === j), s = k[0]; let n = 0; return { x: Q.map(q => q.x).join('').replaceAll(FALI, () => k[n++] || 'z'), pretp: { s, siguran: sve.includes(s), jos: k.slice(1, 5) } } };
    function kvant() { const p = i; let q; if (uz(/^∀$/) || je(/^za$/) && je(/^svak/, 1) && (i += 2) || uz(/^svak\w*$/)) q = '\\forall '; else { const ne = uz(/^ne$/); if (!uz(/^(∃|postoj[ie])$/)) { i = p; return null } q = ne ? '\\nexists ' : '\\exists '; if (!ne && (uz(/^!$/) || uz(/^jedinstven\w*$/) || je(/^(tacno|samo)$/) && je(/^jed/, 1) && (i += 2))) q = '\\exists!\\,'; else if (je(/^bar/) && je(/^jed/, 1)) i += 2; else if (je(/^jed\w+$|^nek\w+$/) && slovo(i + 1)) i++ }
      let S = null; const k = Object.keys(SKUP).find(k => w().startsWith(k)); if (k && je(/^broj/, 1)) { S = '\\in \\mathbb{' + SKUP[k] + '}'; i += 2 } else uz(/^(broj\w*|element\w*|par\w*)$/); const V = []; for (;;) { const z = i; if (V.length) { const zar = uz(/^,$/); uz(/^i$/); if (/^(i|u|a|o|s|k)$/.test(w()) && !zar) { i = z; break } } const v = prom(); if (!v || V.length && je(/^(se|je|=|<|>|slika|\+|-|\^|od)$/)) { i = z; break } V.push(v) } const fali = !V.length; if (fali) V.push(FALI);
      const jak = i, c = S || uSkup() || poredi() || ''; if (fali && !c) { i = p; return null } return { x: '\\left(' + q + V.join(',') + c + '\\right)', c: !!c, sve: q[1] === 'f', jak, V, fali } }
    const VEZA = /^(,|:|tako|takv\w*|takav|da|vaz[ie]|za|koj\w*|je|tad[a]?)$/;
    const kraj_ = () => i >= N_ || je(/^[.;]$/), GR = /^(i|ili|onda|tada|sledi|implicira|povlaci|akko|ako|∧|∨|⇒|⇔|,|\.|;|tako|takv\w*|postoji|to|odatle|slijedi|implicir\w*|povlac\w*)$/;
    function atom() { const p = i, ne = je(/^(nije|ne)$/) && (je(/^(tacno|vazi)$/, 1) && (i += 2) && (uz(/^da$/), true) || je(/^ne$/) && !je(/^(postoji|pripada)/, 1) && !!++i) || uz(/^[¬]$/); if (ne) { const a = atom(); if (!a) { i = p; return null } return { x: '\\neg\\left(' + a.x + '\\right)', j: 3 } }
      if (jeKv()) { const a = lanac(); if (a) return { x: a, j: 1 }; i = p; return null } uz(/^je$/);
      const f = uz(/^funkcija$/), z = i; { const se = uz(/^se$/), a = prom(); if (a) { if (se || je(/^se$/) && ++i) { if (uz(/^(pre)?slik\w*$/) && uz(/^(u|na)$/)) { const b = prom(); if (b) return { x: a + '\\mapsto ' + b, j: 3, m: 1 } } } else if (uz(/^(pre)?slika\w*$/) || f && je(/^(iz|:)$/) && ++i) { const A = skup(); if (A && uz(/^(u|na)$/)) { const B = skup(); if (B) return { x: a + '\\colon ' + A + '\\to ' + B, j: 3, m: 1 } } } } i = z }
      { const a = prom(); if (a) { const V = [a]; while (je(/^,$/) || je(/^i$/)) { const s = i; i++; const b = prom(); if (!b || !je(/^(,|i|iz|pripad\w*|∈|su)$/)) { i = s; break } V.push(b) } uz(/^su$/); const c = uSkup(); if (c) return { x: V.join(',') + c, j: 3 } } i = z }
      { const A = skup(); if (A && uz(/^je$/) && uz(/^podskup\w*$/)) { uz(/^od$/); const B = skup(); if (B) return { x: A + '\\subseteq ' + B, j: 3 } } i = z }
      let k = i, d = 0; while (k < N_ && !(GR.test(T[k].n) && !(T[k].n === ',' && d)) && !(/^(iz|od)$/.test(T[k].n) && /^(toga?|ovoga?)$/.test(T[k + 1]?.n)) && !(T[k].n === 'za' && /^svak/.test(T[k + 1]?.n))) { if (T[k].r === '(') d++; if (T[k].r === ')') d--; k++ } if (k === i) { i = p; return null } const q = jednacina(t.slice(T[i].a, T[k - 1].b).replace(/(?<!\p{L})\p{Lu}(?=\d)/gu, c => c.toLowerCase())); if (q.nepoznato.length || !/[=<>]|\\(le|ge|ne|in|notin|approx|subset|subseteq|to)(?![a-z])/.test(q.tex) || /placeholder/.test(q.tex)) { i = p; return null } i = k; return { x: q.tex, j: 2 } }
    const zg = (a, j) => a.j < j ? '\\left(' + a.x + '\\right)' : a.x;
    const niz = (pod, re, op, j) => { let a = pod(); if (!a) return null; const L = [a]; for (;;) { const p = i; if (uz(/^,$/) && !je(re)) { i = p; break } if (!uz(re)) { i = p; break } uz(/^da$/); const b = pod(); if (!b) { i = p; break } L.push(b) } return L.length === 1 ? a : { x: L.map(q => zg(q, j + .5)).join(op), j, m: L.some(q => q.m) } };
    const kon = () => niz(atom, /^(i|∧)$/, '\\land ', 1.5), dis = () => niz(kon, /^(ili|∨)$/, '\\lor ', 1.2);
    /* „to implicira da je“, „onda sledi“, „iz toga sledi da“: veznici se u govoru gomilaju, a znače jedno ⇒. Bez „ako“ na početku mora da se čuje sledi, implicira ili povlači. */
    const posledica = jako => { const p = i; let n = 0, s = false; uz(/^,$/); for (;;) { if (je(/^(iz|od)$/) && je(/^(tog|toga|ovog|ovoga)$/, 1)) { i += 2; continue } if (uz(/^(sledi|slijedi|implicir\w*|povlac\w*|⇒)$/)) { s = true; n++; continue } if (uz(/^(to|onda|tad|tada|odatle|znaci)$/)) { n++; continue } break } if (!n || jako && !s) { i = p; return false } while (uz(/^(da|vazi|je|,|:)$/)); return true };
    function impl() { const p = i; if (uz(/^ako$/)) { const a = dis(); if (a) { const z = i; if (posledica() || uz(/^,$/)) { const b = dis(); if (b) return { x: zg(a, 1.6) + '\\Rightarrow ' + zg(b, 1.6), j: .9, ako: 1 } } i = z } i = p; return null } const a = dis(); if (!a) return null; const q = i; if (posledica(true)) { const b = dis(); if (b) return { x: zg(a, 1.6) + '\\Rightarrow ' + zg(b, 1.6), j: .9 } } i = q; return a }
    function izraz() { const a = impl(); if (!a) return null; const p = i; uz(/^,$/); if (je(/^ako$/) && je(/^i$/, 1) && je(/^samo$/, 2) && je(/^ako$/, 3) && (i += 4) || uz(/^(akko|⇔|ekvivalentno)$/)) { const b = impl(); if (b) return { x: zg(a, 1.1) + '\\Leftrightarrow ' + zg(b, 1.1), j: .5 } } i = p; return a }
    function lanac() { /* kvantori, pa telo iskaza */ const Q = []; let c = false, sve = false, k = i; for (;;) { const p = i; if (Q.length) { while (uz(VEZA) && !jeKv()); uz(/^i$/); if (!jeKv()) { i = k; break } } const q = kvant(); if (!q) { i = Q.length ? k : p; break } Q.push(q); c ||= q.c; sve ||= q.sve; k = i } if (!Q.length) return null;
      let veza = false; while (!kraj_() && !(je(/^za$/) && je(/^svak/, 1)) && uz(VEZA)) veza = true; const a = izraz(); const D = Q.some(q => q.fali) ? dopuni(Q, a ? a.x : '') : { x: Q.map(q => q.x).join('') }; if (D.pretp) pretp = D.pretp; if (a) return D.x + '\\;' + (a.j < 1 ? zg(a, 1) : a.x); i = k; return c ? D.x : null }
    for (let s = 0; s < N_; s++) { i = s; pretp = null; if (je(/^ako$/) && !je(/^i$/, 1)) { const a = izraz(); if (a && a.ako) return { od: T[s].a, do: T[i - 1].b, tex: a.x, ...(pretp ? { pretp } : {}) }; continue } if (jeKv()) { const x = lanac(); if (x) return { od: T[s].a, do: T[i - 1].b, tex: x, ...(pretp ? { pretp } : {}) }; continue } i = s; if (slovo(s) || /^(funkcija|velik\w*|se)$/.test(w())) { const a = izraz(); if (a && a.m) return { od: T[s].a, do: T[i - 1].b, tex: a.x } } }
    return null }
  function tekst(t, pismo, sam, mala) {
    const lat = latinica(t), uredi = x => { x = x.replace(/\s*\b(zarez)\b/gi, ',').replace(/\s*\bupitnik\b/gi, '?').replace(/\s*\buzvičnik\b/gi, '!').replace(/\s*\bdvotačka\b/gi, ':').replace(/\s+tačka(?=\s*$)/i, '.').replace(/ {2,}/g, ' '); return pismo === 'cir' ? cirilica(x) : x };
    const redovi = [], nepoznato = []; let pretp = null;
    for (const r of lat.replace(/(matric\w*\s(?:(?!\bkraj\b).)*\bkraj)/gi, m => m.replace(/novi red/gi, 'novi\u0001red')).split(/\s*\bnovi red\b\s*|\n/i).map(x => x.replace(/\u0001/g, ' '))) { const s = ['']; let k = r; const jos = x => { if (!sam) { s[s.length - 1] += uredi(x); return } const lo = logika(x, mala); if (lo) { jos(x.slice(0, lo.od)); pretp ||= lo.pretp || null; s.push(lo.tex, ''); jos(x.slice(lo.do)); return } const q = razdvoji(x, mala); nepoznato.push(...q.nepoznato); q.s.forEach((v, i) => i % 2 ? s.push(v, '') : s[s.length - 1] += uredi(v)) };
      for (;;) { const m = /(^|\s)(jednačina|jednačinu|formula)\s+(?=\S)/i.exec(k); if (!m) { jos(k); break }
        jos(k.slice(0, m.index)); if (k.slice(0, m.index)) s[s.length - 1] += ' '; k = k.slice(m.index + m[0].length); const e = /\s*\b(kraj (jednačine|formule)|nastavi tekst)\b/i.exec(k), j = razumi(e ? k.slice(0, e.index) : k); pretp ||= j.pretp || null; nepoznato.push(...j.nepoznato); s.push(j.tex, ''); if (!e) break; k = k.slice(e.index + e[0].length) }
      redovi.push({ s }) }
    return { redovi, nepoznato, pretp } }
  /* upisuje slovo na mesto gde ga govor nije uhvatio: „postoji iz R“ → „postoji x iz R“ */
  const dopisiSlovo = (t, s) => { const n = { '\\varepsilon': 'epsilon' }[s] || s.replace(/^\\/, '').replace(/_\{(\w+)\}/, '$1'), re = /((?:^|\s)(?:postoj[ie]|za svak\p{L}*|svak\p{L}*)(?:\s+(?:bar\s+)?jed\p{L}+|\s+nek\p{L}+)?)(?=\s+(?:iz|pripad\p{L}*|je\s+iz|ve[cćč]\p{L}*|manj\p{L}*|razli\p{L}*|[<>≥≤∈])(?:\s|$))/iu, L = re.test(t) ? t : latinica(t); return L.replace(re, '$1 ' + n) };
  /* ---- komande nad celom beleškom ---- */
  const prosto = t => t.toLowerCase().replace(/[čćšžđ]/g, c => ({ č: 'c', ć: 'c', š: 's', ž: 'z', đ: 'd' })[c]); /* ista dužina kao ulaz */
  const BRISI = '(?:(?:iz|o)?bris(?:i|es|ati)|ukloni|skloni|skini|makni|ocisti|pocisti|isprazni)(?:s|te|ti|mo)?', MENJAJ = '(?:zam(?:e|ije)ni|prom(?:e|ije)ni|prepravi|ispravi|uokviri|pod(?:e|ije)li|pomnozi)(?:s|te|ti)?', PISI = '(?:dodaj|ubaci|dopisi|napisi|upisi|zapisi|pisi|ukucaj|stavi)(?:s|te|ti)?';
  const UVOD = /^(?:(?:e|pa|a|i|sad|sada|onda|hajde|ajde|daj|molim te|mozes li|moze li|hocu|zelim|treba|da|mi|samo|ovaj|znaci|ma|ne ne)[ ,]+)+(?=\S)/;
  const POC = new RegExp('^(?:(' + BRISI + ')|(' + MENJAJ + ')|(' + PISI + '))(?=[ ,:]|$)');
  function komande(t) {
    let L = latinica(t).replace(/\s+/g, ' ').replace(/[ .!?,]+$/, '').trim(), F = prosto(L); const u = UVOD.exec(F); if (u && POC.test(F.slice(u[0].length))) { L = L.slice(u[0].length); F = F.slice(u[0].length) }
    if (!POC.test(F)) return null;
    const rez = [0], sve = new RegExp('[ ,]+((?:(?:i|pa|a|onda|zatim|posle toga|sad|sada|ovaj)[ ,]+)*)(' + BRISI + '|' + MENJAJ + '|' + PISI + ')(?=[ ,:]|$)', 'g'), kraj = [];
    for (const m of F.matchAll(sve)) { const pre = F.slice(rez.at(-1), m.index), bio = POC.exec(pre), ja = POC.exec(m[2]); if (!(m[1] || ja[1] || bio?.[1])) continue; kraj.push(m.index); rez.push(m.index + m[0].length - m[2].length) }
    const out = rez.map((a, i) => { const x = L.slice(a, kraj[i] ?? L.length).replace(/[ ,]+$/, ''), m = POC.exec(prosto(x)); return { t: x, v: m[1] ? 'brisi' : m[2] ? 'menjaj' : 'pisi', cisti: /^(ocisti|pocisti|isprazni)/.test(m[0]), a: x.slice(m[0].length).replace(/^[ ,:]+/, '').replace(/^(?:mi|nam|molim te|odmah|sad|sada)(?: |$)/i, '') } });
    const puni = out.filter(c => c.a || c.cisti || /^uokvir/i.test(c.t)); return puni.length ? puni : out.slice(0, 1) }
  const RBR = { prv: 1, drug: 2, trec: 3, cetvrt: 4, pet: 5, sest: 6, sedm: 7, osm: 8, poslednj: -1, zadnj: -1 }, rbr = x => { const m = x && /^(prv|drug|trec|cetvrt|pet|sest|sedm|osm|poslednj|zadnj)/.exec(x); return m ? RBR[m[1]] : /^\d+$/.test(x || '') ? +x : 0 };
  const koliko = x => +x || { dva: 2, dve: 2, dvije: 2, tri: 3, cetiri: 4, pet: 5 }[x] || 0;
  function predmet(a, cisti) { // šta se briše
    const f = prosto(a).replace(/[ ,]+(?:sa ekrana|na ekranu|iz beleske|u belesci|odavde|sa stranice|odmah|molim te)$/, ''), CEO = '(?:ceo|celi|cijeli|citav|celu|cijelu|citavu|celo|cijelo|ovaj|ovu|taj|tu)', O = '(prv\\w|drug\\w|trec\\w|cetvrt\\w|pet\\w|sest\\w|sedm\\w|osm\\w|poslednj\\w|zadnj\\w)'; let m;
    if (!f) return cisti ? { sta: 'sve' } : { sta: 'zadnje' };
    if (new RegExp('^(?:bas |ama bas )?(?:sve(?: ovo| to| zajedno| redove| sa ekrana| sto .*| odavde| ispocetka)?|(?:' + CEO + ' )?(?:ekran|papir|list|dokument|belesku|stranicu|stranu|zapis|sadrzaj))$').test(f)) return { sta: 'sve' };
    if (/^(?:sve|obe) (?:jednacine|formule)$/.test(f)) return { sta: 'sveJed' };
    if (/^(?:sav|ceo|cijeli|celi) tekst$/.test(f)) return { sta: 'savTekst' };
    if (m = new RegExp('^(?:' + CEO + ' )?(?:' + O + ' )?(?:' + CEO + ' )?(jednacin\\w|formul\\w|izraz|tekst|red|liniju|recenicu|rec|r?ijec)(?: broj (\\S+))?$').exec(f)) { const n = rbr(m[1]) || +m[3] || koliko(m[3]) || 0; return { sta: /^(jed|for|izr)/.test(m[2]) ? 'jed' : m[2] === 'tekst' ? 'tekst' : /^(red|lin)/.test(m[2]) ? 'red' : /^recen/.test(m[2]) ? 'recenica' : 'rec', n, k: 1 } }
    if (m = /^(poslednj\w|zadnj\w|prv\w) (\S+) (reda|redova|reci|rijeci)$/.exec(f)) if (koliko(m[2])) return { sta: /^red/.test(m[3]) ? 'red' : 'rec', n: rbr(m[1]), k: koliko(m[2]) };
    if (/^(?:ovo|to|ovo sto .*|to sto .*|(?:ovaj|taj) deo|ovo zadnje|to zadnje|ovo poslednje|to poslednje)$/.test(f)) return { sta: 'ovo' };
    if (/^(?:poslednj\w|zadnj\w)(?: clan| broj| deo| simbol| slovo)?$/.test(f)) return { sta: 'zadnje' };
    return { sta: 'trazi', a } }
  const kopija = L => L.map(l => ({ ...l, s: [...l.s] }));
  /* Umeće redove [{s}] na mesto [i, j, pozicija]; vraća mesto iza umetnutog. */
  function umetniRedove(L, [i, j, pos], redovi) {
    const s = L[i].s, k = j % 2 ? j + 1 : j, cur = s[k], at = j % 2 ? 0 : Math.min(pos, cur.length), R = redovi.map(l => [...l.s]), pre = cur.slice(0, at), rest = [cur.slice(at), ...s.slice(k + 1)];
    R[0][0] = (pre || (k ? ' ' : '')) + (pre && !/\s$/.test(pre) && !/^[,.;:!?]/.test(R[0][0]) ? ' ' : '') + R[0][0]; if (k && !pre && /^ [,.;:!?]/.test(R[0][0])) R[0][0] = R[0][0].slice(1);
    R[0] = [...s.slice(0, k), ...R[0]]; const z = R.at(-1), c = z.length - 1, p = z[c].length; z[c] += (rest[0] && !/^[\s,.;:!?]/.test(rest[0]) && z[c] ? ' ' : '') + rest[0]; z.push(...rest.slice(1));
    L.splice(i, 1, ...R.map(s => ({ s }))); return [i + R.length - 1, c, p] }
  const blizu = (L, [a, b]) => L.flatMap((l, i) => l.s.map((v, j) => [i, j, v])).filter(x => x[2].trim()).sort((x, y) => Math.abs(x[0] - a) - Math.abs(y[0] - a) || (x[0] === y[0] ? Math.abs(x[1] - b) - Math.abs(y[1] - b) || x[1] - y[1] : x[0] - y[0]));
  function nadjiIzmenu(L, at, t) { // izmena se prvo traži kod kursora, pa u najbližim delovima
    const n = naredba(t), all = blizu(L, at); if (!n) return { greska: izmena('', t).greska }; if (!all.length) return { greska: 'Beleška je prazna, nema šta da se menja.' };
    const siroko = n.v === 'zameni' || n.v === 'obrisi' && n.a || n.b, samoJed = /^(omotaj|podeli|pomnozi)$/.test(n.v) || n.v === 'dodaj' && /^(plus|minus|puta|krat|jednako|kroz|podeljeno|podijeljeno|na (kvadrat|kub|\S+$)|[-+=*\/])/.test(prosto(n.a)); let prva = null;
    for (const [i, j, v] of siroko ? all : samoJed ? all.filter(x => x[1] % 2).slice(0, 1) : all.slice(0, 1)) { const q = j % 2 ? izmena(v, t) : izmenaTeksta(v, t); if (!q.greska) return { ...q, i, j, old: v }; if (!prva || /^U /.test(q.greska)) prva = q }
    return !prva ? { greska: 'U belešci nema jednačine.' } : siroko && n.v !== 'dodaj' ? { greska: 'U belešci nema: „' + n.a + '“.' } : prva }
  const TIH = /^(od|iz|do|po|kad|kada|za|ovaj|znaci)$/;
  function sadrzaj(a, pismo, mala) { const o = reci(a); if (o.length && o.every(x => x.t !== '?' && x.t !== 'red' && (x.t !== 'tiho' || TIH.test(x.v)))) { const q = razumi(a); if (q.tex && !q.nepoznato.length) return { redovi: [{ s: ['', q.tex, ''] }], nepoznato: [] } } return tekst(a, pismo, true, mala) }
  const mali = t => t.replace(/(veliko |veliki |velika )?(?<![\p{L}\d])(\p{Lu})(?![\p{L}\d])/giu, (m, v, c) => v ? m : c.toLowerCase());
  /* Izvršava komande nad kopijom redova. null = ovo nije komanda. */
  function izvrsi(redovi, mesto, t, { pismo, mala } = {}) {
    const K = komande(t); if (!K) return null; let L = kopija(redovi), at = [...mesto], svez = false, spor = [];
    const van = (i, j) => { const s = L[i].s; if (j % 2) { const p = s[j - 1].replace(/\s+$/, ''); at = [i, j - 1, p.length]; s.splice(j - 1, 3, p + s[j + 1]) } else { s[j] = ''; at = [i, j, 0] } svez = true; if (!s.join('').trim()) L[i].s = [''], at = [i, 0, 0] };
    for (let q = 0; q < K.length; q++) {
      const c = K[q], next = K[q + 1];
      if (c.v === 'brisi') {
        const o = predmet(c.a, c.cisti), jed = L.flatMap((l, i) => l.s.map((v, j) => [i, j, v])).filter(x => x[1] % 2 && x[2]), bl = blizu(L, at);
        if (!bl.length && o.sta !== 'red') return { greska: 'Beleška je već prazna.' };
        if (o.sta === 'sve') { L = [{ s: [''] }]; at = [0, 0, 0]; svez = true }
        else if (o.sta === 'sveJed') { if (!jed.length) return { greska: 'U belešci nema jednačine.' }; for (const [i, j] of jed.reverse()) van(i, j) }
        else if (o.sta === 'savTekst') { L = L.map(l => ({ ...l, s: l.s.map((v, j) => j % 2 ? v : j && j < l.s.length - 1 ? ' ' : '') })).filter(l => l.s.length > 1); if (!L.length) L = [{ s: [''] }]; at = [L.length - 1, L.at(-1).s.length - 1, 0]; svez = true }
        else if (o.sta === 'red') { const puni = L.map((l, i) => i).filter(i => L[i].s.join('').trim()), i = !o.n ? (L[at[0]].s.join('').trim() ? at[0] : bl[0]?.[0] ?? at[0]) : o.n < 0 ? (puni.at(-1) ?? L.length - 1) - o.k + 1 : o.n - 1; if (i < 0 || !L[i]) return { greska: 'Nema toliko redova.' }; L.splice(i, o.k); if (next?.v === 'pisi') L.splice(i, 0, { s: [''] }); if (!L.length) L.push({ s: [''] }); const k = Math.min(i, L.length - 1); at = [k, next?.v === 'pisi' ? 0 : L[k].s.length - 1, next?.v === 'pisi' ? 0 : L[k].s.at(-1).length]; svez = true }
        else if (o.sta === 'jed') { const x = o.n ? jed.at(o.n < 0 ? -1 : o.n - 1) : bl.find(x => x[1] % 2); if (!x || o.n > jed.length) return { greska: jed.length ? 'Nema toliko jednačina.' : 'U belešci nema jednačine.' }; van(x[0], x[1]) }
        else if (o.sta === 'tekst') { const x = bl.find(x => !(x[1] % 2)); if (!x) return { greska: 'U belešci nema teksta.' }; van(x[0], x[1]) }
        else if (o.sta === 'rec' || o.sta === 'recenica') { const x = bl.find(x => !(x[1] % 2)); if (!x) return { greska: 'U belešci nema teksta.' }; const re = o.sta === 'rec' ? (o.n === 1 ? new RegExp('^\\s*(?:\\S+\\s*){1,' + o.k + '}') : new RegExp('(?:\\s*\\S+){1,' + o.k + '}\\s*$')) : /(?:^|(?<=[.!?]))[^.!?]+[.!?]*\s*$/, y = x[2].replace(re, ''); L[x[0]].s[x[1]] = y; at = [x[0], x[1], y.length]; svez = true }
        else if (o.sta === 'ovo') van(bl[0][0], bl[0][1]);
        else if (o.sta === 'zadnje') { const [i, j, v] = bl[0], y = j % 2 ? izmena(v, 'obriši poslednje').tex : izmenaTeksta(v, 'obriši poslednje').tex; if (!y) van(i, j); else { L[i].s[j] = y; at = [i, j, y.length] } }
        else { const kraci = o.a.replace(/^(?:ovo|to|ovaj|taj|onaj|deo|reč|rec|broj|jednačinu|jednacinu|izraz|tekst|slovo|član|clan|gde piše|gde pise|sve)\s+/i, '').replace(/^(?:deo|reč|rec|broj|izraz|gde piše|gde pise)\s+/i, '');
          let e = null, A = ''; for (const x of new Set([o.a, kraci])) { const y = nadjiIzmenu(L, at, 'obriši ' + x); if (!e || !y.greska) e = y; A = x; if (!y.greska) break } if (e.greska) return { greska: 'U belešci nema: „' + kraci + '“.' };
          if (!e.tex.trim()) van(e.i, e.j);
          else if (e.j % 2) { const z = next?.v === 'pisi' && !/^(plus|minus|puta|krat|jednako|kroz|podeljeno|na )/.test(prosto(next.a)) && izmena(e.old, 'zameni ' + A + ' sa ' + (mala ? mali(next.a) : next.a)); if (z && !z.greska) { L[e.i].s[e.j] = z.tex; q++ } else L[e.i].s[e.j] = e.tex; at = [e.i, e.j, 0]; svez = false }
          else { let p = 0; while (p < e.tex.length && e.tex[p] === e.old[p]) p++; L[e.i].s[e.j] = e.tex; at = [e.i, e.j, p]; svez = true } } }
      else {
        const n = naredba(c.t);
        if (c.v === 'pisi' && !(n && !(n.v === 'dodaj' && n.gde === 'kraj'))) {
          const a = c.a.replace(/^(?:sledeće|sledece|to|ovo)[: ]+(?=\S)/i, '').replace(/\s+na kraju?$/i, ''); if (!a) return { greska: 'Reci i šta da napišem.' };
          if (!svez && /^(plus|minus|puta|krat|jednako|kroz|podeljeno|podijeljeno|na (kvadrat|kub|trec|cetvrt|minus|n)|[-+=*\/])/.test(prosto(a)) && blizu(L, at).some(x => x[1] % 2)) { const e = nadjiIzmenu(L, at, 'dodaj ' + (mala ? mali(a) : a)); if (e.greska) return e; L[e.i].s[e.j] = e.tex; at = [e.i, e.j, 0] }
          else { const r = sadrzaj(a, pismo, mala); spor.push(...r.nepoznato); at = umetniRedove(L, at, r.redovi); svez = false } }
        else { const e = nadjiIzmenu(L, at, mala ? mali(c.t) : c.t); if (e.greska) return e; L[e.i].s[e.j] = e.tex; at = [e.i, e.j, e.tex.length]; svez = false } } }
    return { redovi: L, mesto: at, nepoznato: spor, gotovo: K.some(c => c.a || c.cisti) } }
  /* „kosinus x izbriši sve“: briše se ono što još nije ubačeno. */
  const odustao = t => { const f = prosto(latinica(t)).replace(/[.,!? ]+$/, ''); return !POC.test(f) && new RegExp('\\S[ ,]+(?:(?:ne|ma|ovaj|sad)[ ,]+)*' + BRISI + '(?: (?:sve|to|ovo)(?: (?:sve|to|ovo))?)?(?:[ ,]+' + BRISI + '(?: (?:sve|to|ovo))?)*$').test(f) };

  return { komande, izvrsi, nadjiIzmenu, umetniRedove, odustao, jednacina, razumi, razdvoji, izmena, izmenaTeksta, radnja, naredba, tekst, logika, dopisiSlovo, latinica, cirilica, kanon };
})();
if (typeof module !== 'undefined') module.exports = Govor;
