/* Sinhronizacija preko privatnog GitHub repozitorijuma: svaka beleška je jedan fajl beleske/<id>.json.
   Nudi isti oblik kao baza u index.html: doc(id).set / doc(id).delete / onSnapshot. */
const GithubSync = {
  KEY: 'ucenje.github',
  load() { try { return JSON.parse(localStorage.getItem(this.KEY)) } catch { return null } },
  save(c) { c ? localStorage.setItem(this.KEY, JSON.stringify(c)) : localStorage.removeItem(this.KEY) },
  async check(token) { // pronađi repozitorijum koji je namenjen beleškama
    const h = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
    const r = await fetch('https://api.github.com/user/repos?per_page=100&affiliation=owner', { headers: h, cache: 'no-store' });
    if (r.status === 401) throw { code: 'token' };
    if (!r.ok) throw { code: 'unavailable' };
    const repo = (await r.json()).find(x => x.name === 'scriptmachine-beleske');
    if (!repo) throw { code: 'repo' };
    if (!repo.private) throw { code: 'public' };
    if (repo.permissions && !repo.permissions.push) throw { code: 'write' };
    return { token, repo: repo.full_name };
  },
  open({ token, repo }, every = 20000) {
    const base = 'https://api.github.com/repos/' + repo, DIR = 'beleske/';
    const known = new Map(); // id -> {sha, data}
    const mine = new Map();  // id -> {sha|null, old, t}: sopstveni upis; old su prethodne verzije koje GitHub može kratko da vraća
    let missing = new Map(), etag = null, listener = null, queue = Promise.resolve(), timer = null, running = null;
    const enc = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) };
    const dec = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0))));
    const call = async (path, opt = {}) => {
      let r; try { r = await fetch(base + path, { ...opt, cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', ...opt.headers } }) } catch { throw { code: 'unavailable' } }
      if (r.status === 401) throw { code: 'token' };
      if (r.status === 403 || r.status === 429) throw { code: r.headers.get('x-ratelimit-remaining') === '0' || r.headers.get('retry-after') || r.status === 429 ? 'resource_exhausted' : 'write' };
      if (r.status >= 500) throw { code: 'unavailable' };
      return r };
    const wrote = (id, sha) => { const old = mine.get(id)?.old || new Set(), k = known.get(id); if (k) old.add(k.sha); old.delete(sha); mine.set(id, { sha, old, t: Date.now() }); etag = null };
    const poll = () => running ||= (async () => {
      try {
        const t0 = Date.now(), r = await call('/git/trees/HEAD?recursive=1', etag ? { headers: { 'If-None-Match': etag } } : {});
        if (r.status !== 304) {
          let files = [];
          if (r.ok) files = (await r.json()).tree.filter(f => f.type === 'blob' && f.path.startsWith(DIR) && f.path.endsWith('.json'));
          else if (r.status !== 409 && r.status !== 404) throw { code: 'unavailable' }; // 409: prazan repozitorijum
          else if (known.size) throw { code: 'unavailable' };
          const seen = new Set();
          for (const f of files) {
            const id = f.path.slice(DIR.length, -5); seen.add(id); missing.delete(id);
            const m = mine.get(id); if (m) { if (t0 - m.t <= 60000 && m.old.has(f.sha)) continue; mine.delete(id) }
            if (known.get(id)?.sha === f.sha) continue;
            const b = await call('/git/blobs/' + f.sha); if (!b.ok) throw { code: 'unavailable' };
            try { const data = dec((await b.json()).content); if (!(mine.get(id)?.t >= t0)) known.set(id, { sha: f.sha, data }) } catch (e) { if (e?.code) throw e }
          }
          /* Fajl je obrisan tek kada ga nema u dve provere zaredom. */
          let unsure = mine.size > 0;
          for (const id of [...known.keys()]) if (!seen.has(id)) {
            const m = mine.get(id); if (m && t0 - m.t <= 60000) continue; mine.delete(id);
            if (missing.has(id)) { known.delete(id); missing.delete(id) } else { missing.set(id, 1); unsure = true } }
          for (const [id, m] of mine) if (m.sha === null && !seen.has(id)) mine.delete(id);
          etag = unsure ? null : r.headers.get('etag');
        }
        listener?.next({ metadata: { fromCache: false, hasPendingWrites: false }, docs: [...known].map(([id, k]) => ({ id, data: () => k.data })) });
      } catch (e) { listener?.fail?.(e) } finally { running = null }
    })();
    const loop = () => { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden && navigator.onLine) await poll(); loop() }, every) };
    const run = f => { const p = queue.then(f, f); queue = p.catch(() => {}); return p };
    return {
      poll,
      doc: id => ({
        set: data => run(async () => {
          const sha = known.get(id)?.sha;
          const r = await call('/contents/' + DIR + encodeURIComponent(id) + '.json', { method: 'PUT', body: JSON.stringify({ message: 'Beleška', content: enc(data), ...(sha && { sha }) }) });
          if (r.status === 409 || r.status === 422) { etag = null; setTimeout(poll, 50); throw { code: 'conflict' } }
          if (!r.ok) throw { code: r.status === 404 ? 'write' : 'unavailable' };
          const s = (await r.json()).content.sha; wrote(id, s); known.set(id, { sha: s, data }) }),
        delete: () => run(async () => {
          const sha = known.get(id)?.sha; if (!sha) return;
          const r = await call('/contents/' + DIR + encodeURIComponent(id) + '.json', { method: 'DELETE', body: JSON.stringify({ message: 'Obrisana beleška', sha }) });
          if (r.status === 409 || r.status === 422) { etag = null; setTimeout(poll, 50); throw { code: 'conflict' } }
          if (!r.ok && r.status !== 404) throw { code: 'unavailable' };
          wrote(id, null); known.delete(id) })
      }),
      onSnapshot(next, fail) {
        listener = { next, fail }; poll(); loop();
        const wake = () => { if (!document.hidden) poll() };
        document.addEventListener('visibilitychange', wake); addEventListener('online', wake);
        return () => { listener = null; clearTimeout(timer); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake) } }
    }
  }
};
