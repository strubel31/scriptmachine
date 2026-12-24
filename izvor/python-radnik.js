/* Pravi Python (CPython preveden u WebAssembly, projekat Pyodide) u posebnoj niti, da beskonačna petlja ne zaustavi aplikaciju.
   Radi bez interneta posle prvog preuzimanja: fajlove iz foldera py/ čuva sw.js. */
const PY = new URL('py/', self.location.href).href;
const DELOVI = [['pyodide.asm.wasm', 'application/wasm', 9597892], ['python_stdlib.zip', 'application/zip', 2545550], ['pyodide-lock.json', 'application/json', 119077]];
const POKRETAC = `
import sys, builtins, os, io, json, types, traceback, shutil
_JS = None
class _Ceka(BaseException): pass
class _Previse(BaseException): pass
class _Izlaz:
    encoding = 'utf-8'
    def __init__(s): s.b = []; s.n = 0; s.u = 0; s.stop = False; s.t = 0
    def write(s, t):
        if not isinstance(t, str): raise TypeError('write() argument must be str, not ' + type(t).__name__)
        if s.stop: return 0
        s.b.append(t); s.n += len(t); s.u += len(t)
        if s.u > 100000:
            s.flush(); s.stop = True; raise _Previse()
        if s.n > 2000 or _JS.sad() - s.t > 60: s.flush()
        return len(t)
    def flush(s):
        if s.b: _JS.pisi(''.join(s.b)); s.b = []; s.n = 0; s.t = _JS.sad()
    def isatty(s): return False
    def writelines(s, L):
        for t in L: s.write(t)

def _kratko(v, n=70):
    if isinstance(v, io.IOBase): return 'zatvoren fajl' if v.closed else 'otvoren fajl'
    try: r = repr(v)
    except BaseException: r = '<' + type(v).__name__ + '>'
    return r if len(r) <= n else r[:n - 1] + '…'
def _vidi(d, n=70):
    r = []
    for k, v in list(d.items()):
        if k.startswith('__') or k.startswith('.') or isinstance(v, (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)): continue
        r.append([k, _kratko(v, n), type(v).__name__])
        if len(r) >= 30: break
    return r

def _fajlovi():
    r = {}
    for d, _, F in os.walk('.'):
        for f in F:
            p = os.path.relpath(os.path.join(d, f), '.')
            with open(p, 'rb') as h: r[p] = h.read()
    return r

_poc = set(sys.modules)
def _pokreni(posao):
    P = json.loads(posao); out = _Izlaz(); koraci = []; ulazi = list(P['ulazi']); stek = []
    os.chdir('/'); shutil.rmtree('/rad', ignore_errors=True); os.makedirs('/rad'); os.chdir('/rad')
    for ime, t in P['fajlovi'].items():
        try:
            if os.path.dirname(ime): os.makedirs(os.path.dirname(ime), exist_ok=True)
            with open(ime, 'w', encoding='utf-8', newline='') as f: f.write(t)
        except OSError: pass
    pre = _fajlovi()
    def ulaz(prompt='', /):
        out.write(str(prompt))
        if not ulazi: out.flush(); out.stop = True; raise _Ceka()
        v = ulazi.pop(0); out.write(v + chr(10)); return v
    ulaz.__name__ = ulaz.__qualname__ = 'input'
    G = {'__name__': '__main__', '__builtins__': builtins}
    if 'random' in P['kod'] or 'random' in ''.join(P['iznad']):
        import random; random.seed(P['seme'])
    kraj = {'t': 'kraj'}
    def trag(f, dog, arg):
        ime = f.f_code.co_filename
        if ime != '<kod>': return None
        if dog == 'call': stek.append(f); return trag
        if dog == 'return':
            if stek and stek[-1] is f: stek.pop()
            return trag
        if dog == 'line':
            if len(koraci) >= 1500: raise _Previse()
            koraci.append([f.f_lineno, [[q.f_code.co_name, _vidi(q.f_locals)] for q in stek[-6:]], out.u])
        return trag
    so, se, si = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = out; builtins.input = ulaz; sys.setrecursionlimit(1000)
    try:
        for i, k in enumerate(P['iznad']): exec(compile(k, f'<iznad {i}>', 'exec', dont_inherit=True), G)
        c = compile(P['kod'], '<kod>', 'exec', dont_inherit=True)
        if P['korak']: sys.settrace(trag)
        exec(c, G)
    except _Ceka: kraj['ceka'] = True
    except _Previse: kraj['previse'] = 'koraka' if len(koraci) >= 1500 else 'ispisa'
    except SystemExit: pass
    except BaseException as e:
        sys.settrace(None); g = {'tip': type(e).__name__, 'p': str(e).replace('[Errno 44]', '[Errno 2]'), 'gde': [], 'v': []}
        if isinstance(e, SyntaxError):
            g['p'] = e.msg; g['s'] = 1
            g['gde'] = [[e.filename, e.lineno or 1, '']]; g['kol'] = e.offset or 0
        else:
            tb = e.__traceback__; okvir = None
            while tb:
                n = tb.tb_frame.f_code.co_filename
                if n == '<kod>' or n.startswith('<iznad'): g['gde'].append([n, tb.tb_lineno, tb.tb_frame.f_code.co_name]); okvir = tb.tb_frame
                tb = tb.tb_next
            g['gde'] = g['gde'][-6:]
            if okvir: g['v'] = _vidi({k: v for k, v in okvir.f_locals.items() if not isinstance(v, io.IOBase)})[-8:]
            if isinstance(e, KeyError) and okvir:
                for k, v in list(okvir.f_locals.items()):
                    if isinstance(v, dict) and not k.startswith('__') and e.args and e.args[0] not in v: g['kljucevi'] = [k, _kratko(list(v), 90)]; break
        kraj['g'] = g
    finally:
        sys.settrace(None); out.stop = False
        try: out.flush()
        except BaseException: pass
        sys.stdout, sys.stderr, builtins.input = so, se, si
    for v in list(G.values()):
        if hasattr(v, 'close') and hasattr(v, 'closed') and not isinstance(v, type):
            try:
                if not v.closed: v.flush() if v.writable() else None
            except BaseException: pass
    G.clear(); import gc; gc.collect()
    nov = []
    try:
        for i, b in _fajlovi().items():
            if pre.get(i) != b: nov.append([i, b[:60000].decode('utf-8', 'replace')])
    except OSError: pass
    kraj['fajlovi'] = nov[:10]; kraj['koraci'] = koraci
    return json.dumps(kraj, ensure_ascii=False)
`;
let spreman, pokreni;
async function ucitaj() {
  const ukupno = DELOVI.reduce((a, d) => a + d[2], 0); let ima = 0, zadnje = 0; const F = new Map(), pravi = self.fetch.bind(self);
  await Promise.all(DELOVI.map(async ([ime, tip]) => {
    const r = await pravi(PY + ime); if (!r.ok) throw Error('Nema ' + ime);
    const c = r.body.getReader(), D = [];
    for (;;) { const { done, value } = await c.read(); if (done) break; D.push(value); ima += value.length; if (performance.now() - zadnje > 90) { zadnje = performance.now(); postMessage({ t: 'preuzimam', p: Math.min(1, ima / ukupno) }) } }
    F.set(PY + ime, new Blob(D, { type: tip }));
  }));
  self.fetch = (u, o) => { const b = F.get(String(u?.url || u)); return b ? Promise.resolve(new Response(b, { headers: { 'content-type': b.type } })) : pravi(u, o) };
  const { loadPyodide } = await import(PY + 'pyodide.mjs'), p = await loadPyodide({ indexURL: PY });
  self.fetch = pravi; F.clear();
  p.runPython(POKRETAC); const g = p.globals;
  g.set('_JS', { sad: () => performance.now(), pisi: s => postMessage({ t: 'pisi', s }) });
  pokreni = g.get('_pokreni');
}
onmessage = async e => {
  try { await (spreman ||= ucitaj()) } catch (g) { spreman = null; return postMessage({ t: 'nema', p: String(g?.message || g) }) }
  if (e.data.t === 'spremi') return postMessage({ t: 'spreman' });
  postMessage({ t: 'radi' });
  try { postMessage(JSON.parse(pokreni(JSON.stringify(e.data)))) } catch (g) { postMessage({ t: 'kraj', pao: String(g?.message || g).slice(-300) }) }
};
