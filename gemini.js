/* Čitanje slike preko Pavlovog Gemini ključa, samo u verziji sa GitHub-a. Ključ je u localStorage pod svojim imenom:
   nije deo beleški, pa ne ide ni u sinhronizaciju ni u rezervnu kopiju. Slika se šalje tek kad se pritisne Pročitaj. */
const Gemini = {
  KEY: 'ucenje.gemini', URL: 'https://generativelanguage.googleapis.com/v1beta/',
  load() { try { return localStorage.getItem(this.KEY) || '' } catch { return '' } },
  save(k) { this.lista = null; k ? localStorage.setItem(this.KEY, k) : localStorage.removeItem(this.KEY) },
  async zovi(put, key, opt = {}) {
    let r; try { r = await fetch(this.URL + put, { ...opt, cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'x-goog-api-key': key, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } }) }
    catch (e) { throw { code: e?.name === 'AbortError' ? 'cancelled' : 'mreza' } }
    if (r.ok) return r;
    const o = JSON.stringify(await r.json().catch(() => ''));
    throw { code: /API_KEY|API key/.test(o) || r.status === 401 || r.status === 403 ? 'kljuc' : r.status === 429 ? 'rate_limited' : r.status === 404 ? 'model' : r.status >= 500 ? 'zauzeto' : 'image_rejected' }
  },
  /* najnoviji obični Flash modeli koje ovaj ključ vidi; imena se menjaju, pa se ne upisuju u kod */
  async modeli(key) {
    const L = (await (await this.zovi('models?pageSize=1000', key)).json()).models || [];
    const F = L.filter(m => m.supportedGenerationMethods?.includes('generateContent')).map(m => /^models\/(gemini-(\d+(?:\.\d+)?)-flash)$/.exec(m.name)).filter(Boolean).sort((a, b) => b[2] - a[2]).map(m => m[1]);
    if (!F.length) throw { code: 'model' };
    return F.slice(0, 3)
  },
  async pitaj(tekst, { images = [], signal, onText } = {}) {
    const key = this.load(), b64 = b => new Promise((da, ne) => { const f = new FileReader; f.onload = () => da(f.result.split(',')[1]); f.onerror = ne; f.readAsDataURL(b) });
    this.lista ||= await this.modeli(key);
    const body = JSON.stringify({ contents: [{ role: 'user', parts: [...await Promise.all(images.map(async b => ({ inline_data: { mime_type: b.type || 'image/jpeg', data: await b64(b) } }))), { text: tekst }] }] });
    let r, greska;
    for (const m of this.lista) { // kad je jedan model zauzet ili je potrošen njegov limit, proba sledeći
      try { r = await this.zovi('models/' + m + ':streamGenerateContent?alt=sse', key, { method: 'POST', body, signal }); break }
      catch (e) { greska ||= e; if (!['rate_limited', 'zauzeto', 'model'].includes(e.code)) throw e }
    }
    if (!r) throw greska;
    let text = '', kraj = '', ost = ''; const dek = new TextDecoder, cit = r.body.getReader();
    const red = l => { if (!l.startsWith('data:')) return; let d; try { d = JSON.parse(l.slice(5)) } catch { return }
      const c = d.candidates?.[0]; if (d.promptFeedback?.blockReason) kraj = 'SAFETY'; if (c?.finishReason) kraj = c.finishReason;
      const t = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''); if (t) { text += t; onText?.({ text }) } };
    try { for (;;) { const { done, value } = await cit.read(); ost += done ? dek.decode() : dek.decode(value, { stream: true }); const L = ost.split(/\r?\n/); ost = done ? '' : L.pop(); L.forEach(red); if (done) break } }
    catch (e) { throw { code: e?.name === 'AbortError' ? 'cancelled' : 'mreza', text } }
    if (!text.trim()) throw { code: kraj && kraj !== 'STOP' && kraj !== 'MAX_TOKENS' ? 'refused' : 'empty_completion' };
    if (!kraj) throw { code: 'mreza', text };
    return { text, truncated: kraj === 'MAX_TOKENS' }
  }
};
