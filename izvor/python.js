/* Python u belešci: bojenje koda, objašnjenje grešaka i razgovor sa python-radnik.js. Izgled polja je u index.html (kodEl). */
const Py = (() => {
  /* ---------- Bojenje ---------- */
  const REČI = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
  const UGR = new Set('abs all any bool chr dict dir divmod enumerate filter float format frozenset getattr hasattr input int isinstance iter len list map max min next object open ord pow print range repr reversed round set setattr sorted str sum super tuple type zip'.split(' '));
  const TOK = /(#[^\n]*)|((?:\b[rbfuRBFU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?|\B\.\d+)|([\p{L}_][\p{L}\p{N}_]*)/gu;
  const beg = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function oboji(k) {
    let r = '', z = 0, pre = '';
    for (const m of k.matchAll(TOK)) {
      r += beg(k.slice(z, m.index)); z = m.index + m[0].length;
      const c = m[1] ? 'kk' : m[2] ? 'ks' : m[3] ? 'kn' : REČI.has(m[4]) ? 'kr' : /^(def|class)$/.test(pre) ? 'kd' : UGR.has(m[4]) && k[m.index - 1] !== '.' ? 'ku' : '';
      r += c ? `<span class="${c}">${beg(m[0])}</span>` : beg(m[0]); if (m[4]) pre = m[4];
    }
    return r + beg(k.slice(z));
  }

  /* ---------- Pisanje: uvlačenje i parovi. Svaka funkcija prima {v,a,b} i vraća {v,a,b} ili null. ---------- */
  const PAR = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" }, ZATV = new Set(')]}"\'');
  const linija = (v, a) => v.lastIndexOf('\n', a - 1) + 1;
  function noviRed({ v, a, b }) {
    const p = linija(v, a), red = v.slice(p, a), u = red.match(/^[ \t]*/)[0], cist = red.replace(/#.*$/, '').trimEnd();
    let n = u; if (/:$/.test(cist) || /[([{]$/.test(cist)) n += '    '; else if (/^\s*(return|break|continue|pass|raise)\b/.test(red)) n = u.slice(0, -4);
    if (/[([{]$/.test(cist) && PAR[cist.at(-1)] === v[b]) return { v: v.slice(0, a) + '\n' + n + '\n' + u + v.slice(b), a: a + 1 + n.length };
    return { v: v.slice(0, a) + '\n' + n + v.slice(b), a: a + 1 + n.length };
  }
  function znak({ v, a, b }, c) {
    if (a === b && ZATV.has(c) && v[a] === c && (c !== '"' && c !== "'" || v[a - 1] !== '\\')) return { v, a: a + 1 };
    if (PAR[c]) {
      if (a !== b) return { v: v.slice(0, a) + c + v.slice(a, b) + PAR[c] + v.slice(b), a: a + 1, b: b + 1 };
      const nav = c === '"' || c === "'";
      if ((!v[a] || /[\s)\]},:]/.test(v[a])) && !(nav && /[\p{L}\p{N}_"']/u.test(v[a - 1] || '') && !/(^|[^\p{L}\p{N}_])[rbfu]{1,2}$/iu.test(v.slice(0, a)))) return { v: v.slice(0, a) + c + PAR[c] + v.slice(a), a: a + 1 };
    }
    return { v: v.slice(0, a) + c + v.slice(b), a: a + c.length };
  }
  function uvuci({ v, a, b }, nazad) {
    const p = linija(v, a);
    if (a === b && !nazad) { const n = 4 - (a - p) % 4; return { v: v.slice(0, a) + ' '.repeat(n) + v.slice(a), a: a + n } }
    const kraj = b > a && v[b - 1] === '\n' ? b - 1 : b, R = v.slice(p, kraj).split('\n'); let prvi = 0, svi = 0;
    const N = R.map((r, i) => { const d = nazad ? -Math.min(4, r.match(/^ */)[0].length) : r ? 4 : 0; if (!i) prvi = d; svi += d; return d < 0 ? r.slice(-d) : ' '.repeat(d) + r });
    return { v: v.slice(0, p) + N.join('\n') + v.slice(kraj), a: Math.max(p, a + prvi), b: a === b ? undefined : b + svi };
  }
  function brisi({ v, a, b }) {
    if (a !== b || !a) return null; const p = linija(v, a), pre = v.slice(p, a);
    if (pre && /^ +$/.test(pre)) { const n = (pre.length - 1) % 4 + 1; return { v: v.slice(0, a - n) + v.slice(a), a: a - n } }
    if (PAR[v[a - 1]] && PAR[v[a - 1]] === v[a]) return { v: v.slice(0, a - 1) + v.slice(a + 1), a: a - 1 };
    return null;
  }

  /* ---------- Objašnjenje greške: [rečenica, šta da uradiš] ---------- */
  const TIP = { int: 'ceo broj', float: 'decimalan broj', str: 'tekst', list: 'lista', dict: 'rečnik', tuple: 'torka', set: 'skup', NoneType: 'None (ništa)', bool: 'True/False', function: 'funkcija', builtin_function_or_method: 'funkcija', dict_items: 'parovi rečnika', dict_keys: 'ključevi rečnika', dict_values: 'vrednosti rečnika', TextIOWrapper: 'otvoren fajl', range: 'range' };
  const tp = t => TIP[t] || t, NONE = 'Često je to rezultat funkcije koja nema return, ili metode kao što su sort() i append(), koje menjaju listu i vraćaju None.';
  const PRAV = [
    [/^'(.)' was never closed/, m => [`Zagrada ${m[1]} nije zatvorena.`, `Dodaj ${PAR[m[1]]} na mestu gde izraz treba da se završi.`]],
    [/^unmatched '(.)'/, m => [`Zagrada ${m[1]} je višak.`, 'Obriši je, ili dodaj odgovarajuću otvorenu zagradu pre nje.']],
    [/^closing parenthesis '(.)' does not match opening parenthesis '(.)'/, m => [`Otvorena je zagrada ${m[2]}, a zatvorena ${m[1]}.`, 'Zagrade moraju da budu iste vrste i da se zatvaraju obrnutim redom.']],
    [/^Missing parentheses in call to 'print'/, () => ['Iza print mora zagrada.', 'Napiši print(...).']],
    [/Maybe you meant '==' or ':='/, () => ['Ovde je = umesto ==.', '= upisuje vrednost, a == poredi. U uslovu ide ==.']],
    [/^cannot assign to (True|False|None)/, m => [`${m[1]} je rezervisana reč i ne može da dobije vrednost.`, 'Izaberi drugo ime.']],
    [/^cannot assign to/, () => ['Levo od = mora da stoji ime promenljive.', 'Ako hoćeš da porediš, napiši ==.']],
    [/^expected ':'/, () => ['U ovom redu fali dvotačka.', 'Iza if, elif, else, for, while, def, class i with ide :.']],
    [/^expected an indented block after (.+?) on line (\d+)/, m => [`Red iza reda ${m[2]} mora da bude uvučen.`, 'Uvuci ga za četiri razmaka. Ako je blok za sada prazan, napiši pass.']],
    [/^unexpected indent/, () => ['Red je uvučen, a ne treba da bude.', 'Poravnaj ga sa redom iznad.']],
    [/^unindent does not match/, () => ['Uvlačenje se ne poklapa ni sa jednim redom iznad.', 'Poravnaj red sa blokom kojem pripada.']],
    [/^inconsistent use of tabs/, () => ['Pomešani su tabulator i razmaci.', 'Obriši uvlačenje tog reda i uvuci ga ponovo tasterom ⇥.']],
    [/^unterminated triple-quoted/, () => ['Tekst u trostrukim navodnicima nije zatvoren.', 'Dodaj tri ista navodnika na kraj.']],
    [/^unterminated/, () => ['Tekst nije zatvoren navodnikom.', 'Na kraju mora isti navodnik kojim je tekst počeo, u istom redu.']],
    [/^invalid character '(.)'/, m => [`Znak ${m[1]} ne može u kod.`, 'Obriši ga i otkucaj običan znak sa tastature.']],
    [/Perhaps you forgot a comma/, () => ['Između dva člana verovatno fali zarez.', 'Proveri i da li je neki navodnik ili zagrada zatvoren prerano.']],
    [/^'return' outside function/, () => ['return stoji izvan funkcije.', 'Uvuci ga u funkciju kojoj pripada.']],
    [/^'(break|continue)' (outside|not)/, m => [`${m[1]} stoji izvan petlje.`, 'Sme samo unutar for ili while.']],
    [/^invalid decimal literal/, () => ['Ime ne može da počne cifrom.', 'Ime počinje slovom ili donjom crtom, na primer x2.']],
    [/^leading zeros/, () => ['Broj ne može da počne nulom.', 'Napiši 8 umesto 08.']],
    [/^f-string/, () => ['U f-tekstu nešto nije u redu sa vitičastim zagradama.', 'Svaka { mora da ima svoju }.']],
    [/^name '(.+)' is not defined/, (m, x) => { const s = slicno(m[1], x.imena); return [`Ime ${m[1]} ne postoji.`, s ? `Možda si mislio ${s}.` : 'Proveri kako je napisano, i da li mu je data vrednost pre ovog reda. Ako je to tekst, treba navodnike.'] }],
    [/^cannot access (?:local|free) variable '(.+?)'/, m => [`${m[1]} u ovoj funkciji još nema vrednost.`, `Pošto se ${m[1]} negde u funkciji upisuje, Python ga smatra lokalnim. Daj mu vrednost na početku funkcije ili ga prosledi kao parametar.`]],
    [/^list index out of range|^list assignment index/, () => ['Lista nema toliko članova.', 'Indeksi idu od 0 do len(lista) - 1.']],
    [/^string index out of range/, () => ['Tekst nema toliko znakova.', 'Indeksi idu od 0 do len(tekst) - 1.']],
    [/^tuple index out of range/, () => ['Torka nema toliko članova.', 'Indeksi idu od 0. Ako si pisao [1], ovde možda postoji samo [0].']],
    [/^pop from empty list/, () => ['Lista je prazna, nema šta da se izvadi.', 'Pre pop() proveri da li lista ima članova.']],
    [/^invalid literal for int\(\) with base 10: (.+)/, m => [m[1] === "''" ? 'Prazan tekst ne može da se pretvori u broj.' : `Tekst ${m[1]} nije ceo broj.`, m[1] === "''" ? 'Verovatno je u fajlu ili unosu prazan red. Preskoči ga pre int().' : /\./.test(m[1]) ? 'Za decimalan broj koristi float().' : 'Proveri da li je u tekstu još nešto osim cifara.']],
    [/^could not convert string to float: (.+)/, m => [`Tekst ${m[1]} nije broj.`, /,/.test(m[1]) ? 'Decimalni broj ide sa tačkom: 1.5. Zarez zameni sa .replace(",", ".").' : 'Proveri da li je u tekstu još nešto osim broja.']],
    [/^division by zero|modulo by zero/, () => ['Deljenje nulom.', 'Pre deljenja proveri da delilac nije 0. Kod proseka je to čest slučaj prazne liste.']],
    [/^can only concatenate str \(not "(.+)"\)/, m => [`Ne može + između teksta i: ${tp(m[1])}.`, 'Pretvori broj u tekst sa str(...), ili piši f"...{x}...".']],
    [/^can only concatenate (\w+) \(not "(.+)"\)/, m => [`Ne može + između: ${tp(m[1])} i ${tp(m[2])}.`, m[1] === 'list' ? 'Jedan član se dodaje sa lista.append(x).' : 'Obe strane moraju da budu iste vrste.']],
    [/^unsupported operand type\(s\) for (.+?): '(.+)' and '(.+)'/, m => [`Ne može ${m[1]} između: ${tp(m[2])} i ${tp(m[3])}.`, [m[2], m[3]].includes('NoneType') ? NONE : [m[2], m[3]].includes('str') ? 'Tekst prvo pretvori u broj sa int(...) ili float(...). Ono što dođe iz input() i iz fajla uvek je tekst.' : 'Proveri šta je u kojoj promenljivoj.']],
    [/^'(.+)' not supported between instances of '(.+)' and '(.+)'/, m => [`Ne mogu da se porede: ${tp(m[2])} i ${tp(m[3])}.`, [m[2], m[3]].includes('NoneType') ? NONE : 'Pri poređenju i sortiranju sve vrednosti moraju da budu iste vrste.']],
    [/^'(.+)' object is not callable/, m => [`Iza ovoga ne ide (): to je ${tp(m[1])}, a ne funkcija.`, /list|dict|str|int|set|tuple/.test(m[1]) ? 'Za član liste ili rečnika idu uglaste zagrade. Možda je i promenljiva dobila ime funkcije, na primer list ili sum.' : '']],
    [/^'(.+)' object is not iterable|^object is not iterable/, m => [`Kroz ovo ne može da se prolazi: ${tp(m[1] || 'nije niz')}.`, m[1] === 'int' ? 'Za brojanje koristi range(n).' : m[1] === 'NoneType' ? NONE : 'Potreban je niz: lista, tekst, rečnik ili fajl.']],
    [/^'(.+)' object is not subscriptable/, m => [`Iza ovoga ne mogu [ ]: ${tp(m[1])}.`, m[1] === 'NoneType' ? NONE : /dict_|set/.test(m[1]) ? 'Pretvori prvo u listu: list(...).' : 'Zagrade [ ] idu iza liste, torke, teksta ili rečnika.']],
    [/^'(.+)' object does not support item assignment/, m => [`${m[1] === 'str' ? 'Tekst' : 'Torka'} ne može da se menja deo po deo.`, m[1] === 'str' ? 'Napravi nov tekst, na primer sa replace().' : 'Ako treba da se menja, koristi listu.']],
    [/^'NoneType' object has no attribute '(.+)'/, m => [`Pre .${m[1]} stoji None, odnosno ništa.`, NONE]],
    [/^'(.+)' object has no attribute '(.+)'/, m => [`${tp(m[1])[0].toUpperCase() + tp(m[1]).slice(1)} nema .${m[2]}.`, m[1] === 'dict' && m[2] === 'sort' ? 'Rečnik se sortira sa sorted(recnik.items(), key=lambda par: par[1]).' : m[1] === 'list' && /^(push|add)$/.test(m[2]) ? 'U listu se dodaje sa append().' : m[1] === 'dict' ? 'Vrednost iz rečnika se uzima sa recnik["ključ"].' : 'Proveri ime metode i šta je zaista u promenljivoj.']],
    [/^module '(.+)' has no attribute '(.+)'/, m => [`Modul ${m[1]} nema ${m[2]}.`, 'Proveri kako je ime napisano.']],
    [/^No module named '(.+)'/, m => [`Modul ${m[1]} ne postoji u aplikaciji.`, 'Rade moduli koji dolaze uz Python, na primer math, random, csv i json. Dodatni, kao numpy, ne rade ovde.']],
    [/^cannot import name '(.+?)' from '(.+?)'/, m => [`Modul ${m[2]} nema ${m[1]}.`, 'Proveri kako je ime napisano.']],
    [/^\[Errno 2\].*: '(.+)'/, m => [`Fajl ${m[1]} ne postoji.`, 'Dodaj ga u belešku dugmetom ispod, ili ispravi ime.']],
    [/^(.+?)\(\) missing (\d+) required .*?: (.+)/, m => [`Pri pozivu ${m[1] === '<lambda>' ? 'lambda funkcije' : m[1] + '()'} fali: ${m[3].replace(/ and /, ' i ')}.`, 'Broj vrednosti u pozivu mora da odgovara parametrima u def.']],
    [/^(.+?)\(\) takes (?:from )?(\d+)(?: to \d+)? positional arguments? but (\d+)/, m => [`${m[1] === '<lambda>' ? 'Lambda' : m[1] + '()'} prima ${m[2]}, a dobila je ${m[3]}.`, 'Broj vrednosti u pozivu mora da odgovara parametrima u def.']],
    [/^too many values to unpack \(expected (\d+)/, m => [`Desno ima više vrednosti nego što levo ima imena (${m[1]}).`, 'Česti uzroci: split() je napravio više delova, ili pri prolazu kroz rečnik fali .items().']],
    [/^not enough values to unpack \(expected (\d+), got (\d+)/, m => [`Levo ima ${m[1]} imena, a desno je stiglo vrednosti: ${m[2]}.`, 'Ako delove pravi split(), proveri znak kojim deliš i da li je neki red prazan.']],
    [/unhashable type: '(.+?)'/, m => [`${tp(m[1])[0].toUpperCase() + tp(m[1]).slice(1)} ne može da bude ključ rečnika ni član skupa.`, 'Umesto liste koristi torku: tuple(...).']],
    [/^(list|string|tuple|byte) indices must be integers.*?(?:not '?(\w+)'?)$/, m => [`Indeks mora da bude ceo broj, a ovde je ${tp(m[2])}.`, m[2] === 'str' ? 'Ključ u navodnicima radi samo za rečnik. Proveri da li je ovo stvarno rečnik.' : 'Pri deljenju koristi // da ostane ceo broj.']],
    [/^'(.+)' object cannot be interpreted as an integer/, m => [`Ovde mora ceo broj, a stigao je ${tp(m[1])}.`, m[1] === 'float' ? 'Koristi int(...) ili celobrojno deljenje //.' : 'Pretvori tekst sa int(...).']],
    [/^object of type '(.+)' has no len/, m => [`len() ne radi za: ${tp(m[1])}.`, m[1] === 'NoneType' ? NONE : 'Radi za tekst, listu, rečnik, torku i skup.']],
    [/^write\(\) argument must be str, not (.+)/, m => [`U fajl može da se upiše samo tekst, a ovo je ${tp(m[1])}.`, 'Pretvori sa str(...) ili piši f"{x}\\n".']],
    [/^sequence item \d+: expected str instance, (.+) found/, m => [`join spaja samo tekstove, a u listi je i ${tp(m[1])}.`, 'Napiši "...".join(str(x) for x in lista).']],
    [/^I\/O operation on closed file/, () => ['Fajl je već zatvoren.', 'Sve što radi sa fajlom mora da bude uvučeno ispod with, odnosno pre close().']],
    [/^not writable/, () => ['Fajl je otvoren samo za čitanje.', 'Za pisanje ga otvori sa open(ime, "w").']], [/^not readable/, () => ['Fajl je otvoren samo za pisanje.', 'Za čitanje ga otvori sa open(ime).']],
    [/changed size during iteration/, () => ['Rečnik ili skup je promenjen dok se kroz njega prolazi.', 'Prolazi kroz kopiju: for k in list(recnik).']],
    [/x not in list/, () => ['Te vrednosti nema u listi.', 'Pre remove() ili index() proveri sa in.']],
    [/iterable argument is empty/, () => ['min ili max je dobio praznu listu.', 'Proveri da li je filter izbacio sve, ili dodaj default=0.']],
    [/^expected a nonnegative input|^math domain error/, () => ['Za ovu vrednost funkcija nije definisana.', 'Koren i logaritam ne primaju negativne brojeve.']],
    [/^can't multiply sequence by non-int of type '(.+)'/, m => [`Tekst ili lista može da se množi samo celim brojem, a ovo je ${tp(m[1])}.`, 'Ako treba računati, oba teksta prvo pretvori sa int(...).']],
    [/^(int|float)\(\) argument must be .* not '(.+)'/, m => [`${m[1]}() ne može da pretvori: ${tp(m[2])}.`, m[2] === 'NoneType' ? NONE : m[2] === 'list' ? 'Pretvori član po član: [int(x) for x in lista].' : 'Prima tekst ili broj.']],
    [/^type (.+) doesn't define __round__/, m => [`round() ne radi za: ${tp(m[1])}.`, 'Prvo pretvori sa float(...).']],
    [/^invalid mode: (.+)/, m => [`Fajl ne može da se otvori sa ${m[1]}.`, '"r" je čitanje, "w" pisanje ispočetka, "a" dopisivanje na kraj.']],
    [/^(?:substring not found|.* is not in list)/, () => ['Ono što se traži ne postoji.', 'Pre index() proveri sa in. Kod teksta find() vraća -1 umesto greške.']],
    [/^Exceeds the limit \(4300/, () => ['Broj ima više od 4.300 cifara, pa Python neće da ga ispiše.', '']], [/Result not representable|too large/, () => ['Rezultat je prevelik za decimalan broj.', 'Celi brojevi nemaju to ograničenje.']],
    [/^Replacement index|^not enough arguments for format|^not all arguments converted/, () => ['Broj mesta u tekstu i broj vrednosti u formatu nisu isti.', 'Najlakše je sa f"{x}".']], [/^(%.) format: .* not (.+)/, m => [`${m[1]} traži broj, a stigao je ${tp(m[2])}.`, 'Za tekst ide %s, a najlakše je f"{x}".']],
    [/^maximum recursion/, () => ['Funkcija poziva samu sebe bez kraja.', 'Dodaj uslov u kom vraća vrednost bez novog poziva.']],
  ];
  const KREC = [[/^\s*(for|while|if|elif|else|def|with|class)\b(?!.*:\s*(#.*)?$)/, ['U ovom redu fali dvotačka.', 'Iza if, elif, else, for, while, def, class i with ide :.']], [/^\s*(else|elif)\b/, ['else ili elif nema svoj if.', 'Mora da bude poravnat sa if kojem pripada, bez drugih naredbi između.']]];
  function lev(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t } } return d[b.length] }
  function slicno(x, imena) { let n = '', d = 3; for (const i of imena || []) { if (i === x) continue; const e = i.toLowerCase() === x.toLowerCase() ? 0 : lev(x, i); if (e < d && e <= Math.max(1, x.length / 3)) { d = e; n = i } } return n }
  const imenaU = k => [...new Set([...k.matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu)].map(m => m[0]).filter(x => !REČI.has(x)))];
  const imenuje = (k, x) => new RegExp('(^|\\n)\\s*(?:(?:def|class)\\s+' + x + '\\b|(?:[\\w, ]*\\b)?' + x + '\\b[\\w, ]*=(?!=)|(?:from\\s+\\S+\\s+)?import\\b.*\\b' + x + '\\b)', 'u').test(k);
  /* Greške čiji se pravi uzrok vidi tek iz samog reda i vrednosti u tom trenutku. */
  function navodi(g, kod, red) {
    const V = new Map((g.v || []).map(([i, v, t]) => [i, { v, t }])), T = i => V.get(i)?.t;
    if (g.s && /^\s*else\s+if\b/.test(red)) return ['U Pythonu se ne piše else if, nego elif.', 'Napiši elif uslov: i poravnaj ga sa if.'];
    if (g.s && /(^|[\w\])\s])(\+\+|--)\s*(#.*)?$/.test(red)) { const m = red.match(/([\p{L}_][\p{L}\p{N}_]*(?:\[[^\]]*\])?)\s*(\+\+|--)/u); return [`Python nema ${m?.[2] || '++'}.`, `Napiši ${m?.[1] || 'x'} ${m?.[2][0] || '+'}= 1.`] }
    if (/^list index out of range/.test(g.p)) for (const m of red.matchAll(/([\p{L}_][\p{L}\p{N}_]*)\s*\[/gu)) { const w = V.get(m[1]); if (w?.t === 'list' && /^\[('(\\n)?')?\]$/.test(w.v)) return [/'/.test(w.v) ? `U listi ${m[1]} je samo prazan tekst, jer je red u fajlu prazan.` : `Lista ${m[1]} je prazna.`, /'/.test(w.v) ? 'Pre split() preskoči prazan red: if not red.strip(): continue.' : 'Ako red dolazi iz fajla, verovatno je prazan. Preskoči ga pre [ ].'] }
    const kroz = red.match(/^\s*for\s+.+?,.+?\s+in\s+([\p{L}_][\p{L}\p{N}_]*)\s*:/u)?.[1];
    if (kroz && /to unpack/.test(g.p) && T(kroz) === 'dict') return [`Prolaz kroz rečnik daje samo ključeve.`, `Za ključ i vrednost zajedno napiši ${kroz}.items().`];
    const so = red.match(/\b(?:sorted|min|max)\(\s*([\p{L}_][\p{L}\p{N}_]*)\s*,.*\blambda\s+(\w+)\s*:.*\b\2\[/u) || kod.split('\n').map(r => r.match(/\b(?:sorted|min|max)\(\s*([\p{L}_][\p{L}\p{N}_]*)\s*,.*\blambda\s+(\w+)\s*:.*\b\2\[/u)).find(m => m && g.gde.some(q => kod.split('\n')[q[1] - 1]?.includes(m[0])));
    if (so && /index out of range|not subscriptable/.test(g.p) && g.gde.at(-1)?.[2] === '<lambda>' && ['str', 'int', 'float'].includes(T(so[2])) && new RegExp('(^|\\W)' + so[1] + '\\s*(=\\s*(\\{|dict\\()|\\[[^\\]]+\\]\\s*=)').test(kod)) return [`Kroz rečnik se ovde prolazi samo po ključevima, pa ${so[2]} nije par.`, `Za sortiranje po vrednosti napiši sorted(${so[1]}.items(), key=lambda ${so[2]}: ${so[2]}[1]).`];
    if (/^can only concatenate str \(not "(int|float)"\)/.test(g.p) && [...V.values()].some(w => (w.t === 'str' && /^'\s*-?\d+([.]\d+)?(\\n)?'$/.test(w.v)) || (w.t === 'list' && /'\s*-?\d+([.]\d+)?(\\n)?'/.test(w.v)))) return ['Ne može + između teksta i broja.', 'Ako treba sabrati, tekst prvo pretvori: int(...) ili float(...). Ono što dođe iz fajla i iz input() uvek je tekst. Ako treba spojiti, broj pretvori sa str(...).'];
    if (/not supported between instances of '(str|int|float)' and '(str|int|float)'/.test(g.p)) return ['Ne mogu da se porede tekst i broj.', 'Tekst prvo pretvori: int(...) ili float(...). Ono što dođe iz fajla i iz input() uvek je tekst.'];
    return null }
  function objasni(g, kod) {
    const red = kod.split('\n')[(g.gde.at(-1)?.[1] || 1) - 1] || '';
    if (g.tip === 'KeyError') return [`U rečniku nema ključa ${g.p}.`, (g.kljucevi ? `${g.kljucevi[0]} ima ključeve ${g.kljucevi[1]}. ` : '') + 'Ako ključ možda ne postoji, koristi recnik.get(ključ, 0).'];
    if (g.tip === 'AssertionError') return ['Uslov iza assert nije ispunjen.', g.p];
    if (g.tip === 'KeyboardInterrupt') return ['Zaustavljeno.', ''];
    const x = { imena: [...imenaU(kod).filter(i => imenuje(kod, i)), ...UGR, ...REČI] };
    const n = navodi(g, kod, red); if (n) return n;
    for (const [r, f] of PRAV) { const m = g.p.match(r); if (m) return f(m, x) }
    if (g.s) { const w0 = red.match(/^\s*([a-z]+)\s*=(?!=)/)?.[1]; if (REČI.has(w0)) return [`${w0} je rezervisana reč Pythona i ne može da bude ime.`, 'Izaberi drugo ime.']; for (const [r, o] of KREC) if (r.test(red)) return o; return ['Python ne razume ovaj red.', 'Proveri zagrade, zareze i operatore, i da li su dve naredbe u istom redu.'] }
    return [`Python je prijavio grešku: ${g.p || g.tip}.`, ''];
  }

  /* ---------- Običan zapis → kod ---------- */
  const cistR = t => t.replace(/[„“”‟″]/g, '"').replace(/[‘’‚‛′]/g, "'").replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/[–—−]/g, '-').replace(/…/g, '...').replace(/\u200b/g, '').trimEnd();
  /* telefon sam stavi veliko slovo na početak reda: „Print“, „For“ */
  function malo(t, imena) { const m = t.match(/^(\s*)([A-ZČĆŠĐŽ][\p{L}\p{N}_]*)/u); if (!m || REČI.has(m[2])) return t; const w = m[2][0].toLowerCase() + m[2].slice(1); return REČI.has(w) || UGR.has(w) || imena?.has(w) && !imena.has(m[2]) ? m[1] + w + t.slice(m[0].length) : t }
  const LICI = [/^(from\s+[\w.]+\s+import\b|import\s+\w+(\s*,\s*\w+|\s+as\s+\w+)*$|def\s+[\p{L}_]\w*\s*\(|class\s+\w+.*:|(for|while|if|elif|with|except)\b.*:|for\s+\w+(\s*,\s*\w+)*\s+in\s|(else|try|finally|except)\s*:|return\b|(pass|break|continue)$|global\s+\w+$|del\s+\w|assert\s|raise\s)/u, /^[\p{L}_][\p{L}\p{N}_.]*\s*\(.*[)\[({,]\s*(#.*)?$/u, /^print\s*\(/, /^[\p{L}_][\p{L}\p{N}_.]*(\[[^\]]*\])*(\s*,\s*[\p{L}_][\p{L}\p{N}_.]*(\[[^\]]*\])*)*\s*([-+*/%]|\/\/|\*\*)?=(?!=)\s*\S/u, /^[\])}]+[,)]*$/, /^@\w+/, /^#!|^>>> /];
  const lici = t => { const c = malo(cistR(t)).trim(); return !!c && LICI.some(r => r.test(c)) };
  function izTeksta(R) {
    let L = R.map(t => cistR(t).replace(/^>>> |^\.\.\. /, '')); const imena = new Set(L.flatMap(t => [...t.matchAll(/(?<=\S.*)[\p{L}_][\p{L}\p{N}_]*/gu)].map(m => m[0]))); L = L.map(t => malo(t, imena)); let sam = false;
    if (!L.some(t => /^\s+\S/.test(t)) && L.some((t, i) => /:\s*(#.*)?$/.test(t) && L[i + 1]?.trim())) { // uvlačenje nije ukucano: svaki red iza „:“ ide u blok, do praznog reda ili novog def
      let S = []; L = L.map((t, i) => { if (!t.trim()) { S = []; return '' } if (/^return\b/.test(t) && /^def\b/.test(S[0] || '') && !/:\s*$/.test(L[i - 1]) && !L[i + 1]?.trim()) S = [S[0]]; if (/^(def|class)\b/.test(t)) S = []; if (/^(elif|else|except|finally)\b/.test(t)) { const od = /^(elif|else)/.test(t) ? /^(if|elif|for|while)\b/ : /^(try|except)\b/; while (S.length && !od.test(S.at(-1))) S.pop(); S.pop() } const n = S.length; if (/:\s*(#.*)?$/.test(t)) S.push(t); else if (/^(return|break|continue|raise)\b/.test(t)) S.pop(); if (n) sam = true; return '    '.repeat(n) + t }) }
    return { k: L.join('\n').replace(/^\n+|\s+$/g, ''), sam } }

  /* ---------- Pokretanje: jedan radnik, jedan po jedan kod ---------- */
  let W = null, posao = null, spreman = false, cekaSprem = [];
  function radnik() {
    if (W) return W; W = new Worker('python-radnik.js', { type: 'module' }); spreman = false;
    W.onmessage = e => { const m = e.data; if (m.t === 'spreman' || m.t === 'radi') { spreman = true; if (m.t === 'spreman') return } if (m.t === 'nema') { W?.terminate(); W = null } const p = posao; if (m.t === 'kraj' || m.t === 'nema') posao = null; p?.(m) };
    W.onerror = e => { e.preventDefault?.(); const p = posao; ugasi(); p?.({ t: 'nema', p: e.message || '' }) };
    return W;
  }
  function ugasi() { W?.terminate(); W = null; spreman = false; posao = null }
  const spremi = () => { if (!W) try { radnik().postMessage({ t: 'spremi' }) } catch { } };
  function pokreni(p, f) { posao = f; try { radnik().postMessage({ t: 'pokreni', iznad: [], fajlovi: {}, ulazi: [], korak: false, seme: 1, ...p }) } catch (e) { posao = null; f({ t: 'nema', p: String(e) }) } }
  const ispravno = y => !!y && typeof y === 'object' && typeof y.k === 'string' && y.k.length <= 100000 && typeof y.id === 'string';
  const cist = y => ({ id: y.id.slice(0, 40), k: y.k, ...(typeof y.ime === 'string' ? { ime: y.ime.slice(0, 80) } : {}), ...(typeof y.i === 'string' ? { i: y.i.slice(0, 8000) } : {}), ...(y.z ? { z: 1 } : {}) });

  const ŠABLONI = [
    ['Rečnik po vrednosti, rastuće', 'for kljuc, vrednost in sorted(recnik.items(), key=lambda par: par[1]):\n    print(kljuc, vrednost)'],
    ['Rečnik po vrednosti, opadajuće', 'for kljuc, vrednost in sorted(recnik.items(), key=lambda par: par[1], reverse=True):\n    print(kljuc, vrednost)'],
    ['Po vrednosti, pa po ključu', 'parovi = sorted(recnik.items(), key=lambda par: (-par[1], par[0]))'],
    ['Pročitaj fajl red po red', 'def ucitaj(ime):\n    rezultat = []\n    with open(ime) as f:\n        for red in f:\n            red = red.strip()\n            if red:\n                rezultat.append(red.split(","))\n    return rezultat'],
    ['Ispiši ceo fajl', 'with open("podaci.txt") as f:\n    print(f.read())'],
    ['Upiši u fajl', 'with open("izlaz.txt", "w") as f:\n    for x in lista:\n        f.write(f"{x}\\n")'],
    ['Fajl u rečnik', 'recnik = {}\nwith open("podaci.txt") as f:\n    for red in f:\n        ime, broj = red.strip().split(",")\n        recnik[ime] = int(broj)'],
    ['Prebroj ponavljanja', 'broj = {}\nfor x in lista:\n    broj[x] = broj.get(x, 0) + 1'],
    ['Filtriraj listu', 'izabrani = [x for x in lista if x > 0]'],
    ['Lista rečnika po polju', 'lista.sort(key=lambda s: s["prosek"], reverse=True)'],
    ['Funkcija', 'def funkcija(a, b):\n    return a + b'],
    ['Broj sa tastature', 'n = int(input("Unesi broj: "))'],
  ];
  return { oboji, beg, lici, izTeksta, noviRed, znak, uvuci, brisi, objasni, imenuje, pokreni, ugasi, spremi, ispravno, cist, ŠABLONI, get spreman() { return spreman }, get radi() { return !!posao } };
})();
if (typeof module !== 'undefined') module.exports = Py;
