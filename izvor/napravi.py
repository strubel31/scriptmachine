"""Pravi verziju za instaliranje u folderu „sajt“. Upotreba: python3 napravi.py <folder sa node_modules>"""
import hashlib, json, pathlib, re, shutil, sys
here = pathlib.Path(__file__).parent; mods = pathlib.Path(sys.argv[1]); out = here / 'sajt'
shutil.rmtree(out, ignore_errors=True); (out / 'lib/fonts').mkdir(parents=True)
ml = mods / 'mathlive'
# MathLive 0.111.4 (MIT) sa dve ispravke: {array} stoji na sredini reda, a uspravna crta ne udvostručuje visinu zagrada
js = (ml / 'mathlive.min.js').read_text()
for a, b in ((r'this\.environmentName==="array"&&!this\.isMultiline\?\w+\[0\]\.height:(?=(\w+)/2\+\w+,)', ''), (r'this\.environmentName==="array"&&!this\.isMultiline&&\((\w+)\.height=\w+\[0\]\.height,\1\.depth=[^)]*\)', '0'),
             (r'(new \w+\(null,\{classes:"ML__vertical-separator"\}\);)(\w+)\.height=(\w+),(.{0,260}?"vertical-align",-\(\3-(\w+)\),"em"\))', r'\1\2.height=\5,\2.depth=\3-\5,\4')):
    js, n = re.subn(a, b, js); assert n == 1, (n, a)
(here / 'mathlive.min.js').write_text(js); (out / 'lib/mathlive.min.js').write_text(js)
for f in ('mathlive-static.css', 'LICENSE.txt'): shutil.copyfile(ml / f, out / 'lib' / f)
for f in (ml / 'fonts').iterdir(): shutil.copyfile(f, out / 'lib/fonts' / f.name)
css = ''
for ime, stil, uzorak, naziv in (('literata', 'opsz.css', '*-opsz-normal.woff2', 'Literata'), ('onest', 'index.css', '*-wght-normal.woff2', 'Onest')):
    font = mods / '@fontsource-variable' / ime
    for f in (font / 'files').glob(uzorak): shutil.copyfile(f, out / 'lib/fonts' / f.name)
    shutil.copyfile(font / 'LICENSE', out / f'lib/fonts/LICENSE-{ime}.txt')
    css += (font / stil).read_text().replace(naziv + ' Variable', naziv).replace('./files/', 'fonts/')
(out / 'lib/pismo.css').write_text(css)
(here / 'racun.js').write_text(''.join(f.read_text() for f in sorted((here / 'racun').glob('[0-9]*.js'))))  # računanje je pisano u delovima
for f in ('formule.js', 'govor.js', 'racun.js', 'grafik.js', 'kola.js', 'kola2.js', 'predlozi.js', 'slika.js', 'kopija.js', 'gemini.js', 'python.js', 'crtez.js', 'logika.js', 'python-radnik.js', 'sync-github.js'): shutil.copyfile(here / f, out / f)
for f in (here / 'ikone').iterdir(): shutil.copyfile(f, out / f.name)
h = (here / 'index.html').read_text()
def rep(a, b):
    global h
    assert a in h, a
    h = h.replace(a, b)
h = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>', '<link rel="stylesheet" href="lib/pismo.css">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="ikona-192.png">\n<meta name="theme-color" content="#061a2d">', h)
rep('src="mathlive.min.js"', 'src="lib/mathlive.min.js"')
rep('https://cdn.jsdelivr.net/npm/mathlive@0.111.4/mathlive-static.css', 'lib/mathlive-static.css')
rep("'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/fonts'", "new URL('lib/fonts',location.href).href")
rep('<script src="formule.js"></script>', '<script src="formule.js"></script>\n<script src="sync-github.js"></script>\n<script src="gemini.js"></script>')
assert 'https://cdn' not in h and 'googleapis' not in h
(out / 'index.html').write_text(h)
(out / 'manifest.webmanifest').write_text(json.dumps({'name': 'scriptmachine', 'short_name': 'scriptmachine', 'description': 'Sveska za jednačine', 'lang': 'sr-Latn', 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#061a2d', 'theme_color': '#061a2d',
    'icons': [{'src': 'ikona-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'ikona-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'ikona-maska.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False, indent=1))
shutil.copytree(here / 'py', out / 'py')  # Pyodide 314.0.8 (MPL-2.0), pravi Python; sw.js ga čuva posebno
files = sorted(str(p.relative_to(out)) for p in out.rglob('*') if p.is_file() and not p.name.startswith('LICENSE') and p.name != 'index.html' and p.parent.name != 'py')
ver = hashlib.sha256(b''.join((out / f).read_bytes() for f in files + ['index.html']) + (here / 'sw.js').read_bytes()).hexdigest()[:10]
(out / 'sw.js').write_text((here / 'sw.js').read_text().replace("scriptmachine-VERZIJA'", f"scriptmachine-{ver}'").replace('PYVER', hashlib.sha256(b''.join(f.read_bytes() for f in sorted((here / 'py').iterdir()))).hexdigest()[:10]).replace('= FAJLOVI', '= ' + json.dumps(['./'] + files)))
(out / '.nojekyll').write_text('')
print(ver, len(files), 'fajlova', sum(p.stat().st_size for p in out.rglob('*') if p.is_file()) // 1024, 'KB')
