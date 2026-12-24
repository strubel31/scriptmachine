/* Rezervna kopija jednom nedeljno, čuvaju se poslednje četiri. Uvek ostaje u pregledaču, a ako je izabran folder, i kao fajl u njemu.
   Folder unutar Google Drive-a na računaru znači da istu kopiju program Google Drive sam šalje na internet. */
const Kopija = {
  NEDELJA: 7 * 864e5, IME: /^scriptmachine-\d{4}-\d\d-\d\d\.json$/, moze: typeof showDirectoryPicker === 'function' && !window.claude?.use,
  stanje() { try { return JSON.parse(localStorage.getItem('ucenje.kopija')) || {} } catch { return {} } },
  pisi(x) { try { localStorage.setItem('ucenje.kopija', JSON.stringify({ ...this.stanje(), ...x })) } catch { } },
  baza() { return this.db ||= new Promise((da, ne) => { const z = indexedDB.open('scriptmachine', 1); z.onupgradeneeded = () => { z.result.createObjectStore('kopije', { keyPath: 'dan' }); z.result.createObjectStore('folder') }; z.onsuccess = () => da(z.result); z.onerror = () => ne(z.error) }) },
  async trans(ime, rad, f) { const t = (await this.baza()).transaction(ime, rad), z = f(t.objectStore(ime)); return new Promise((da, ne) => { t.oncomplete = () => da(z?.result); t.onerror = t.onabort = () => ne(t.error) }) },
  dan(t = Date.now()) { const d = new Date(t), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) },
  async lista() { return ((await this.trans('kopije', 'readonly', s => s.getAll())) || []).sort((a, b) => a.dan < b.dan ? 1 : -1) },
  folder() { return this.trans('folder', 'readonly', s => s.get('f')) },
  async izaberi() { const f = await showDirectoryPicker({ id: 'kopija', mode: 'readwrite' }); await this.trans('folder', 'readwrite', s => s.put(f, 'f')); this.pisi({ folder: f.name, tf: 0 }) },
  async uPregledac(tekst, broj) {
    await this.trans('kopije', 'readwrite', s => s.put({ dan: this.dan(), tekst, broj }));
    for (const k of (await this.lista()).slice(4)) await this.trans('kopije', 'readwrite', s => s.delete(k.dan));
    this.pisi({ t: Date.now() })
  },
  /* vraća 'ok', 'nema' (folder nije izabran) ili 'dozvola' (pregledač traži potvrdu, a za nju treba klik) */
  async uFolder(tekst, klik) {
    const f = await this.folder(); if (!f) return 'nema';
    let d = await f.queryPermission({ mode: 'readwrite' }); if (d !== 'granted' && klik) d = await f.requestPermission({ mode: 'readwrite' }); if (d !== 'granted') return 'dozvola';
    const h = await f.getFileHandle('scriptmachine-' + this.dan() + '.json', { create: true }), w = await h.createWritable(); await w.write(tekst); await w.close();
    if (await (await h.getFile()).text() !== tekst) throw Error('upis'); // stare se brišu tek kad je nova sigurno upisana
    const L = []; for await (const ime of f.keys()) if (this.IME.test(ime)) L.push(ime);
    for (const ime of L.sort().reverse().slice(4)) await f.removeEntry(ime);
    this.pisi({ tf: Date.now(), folder: f.name }); return 'ok'
  }
};
