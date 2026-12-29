/* Shared behaviour for sub-pages: menu, year, toast, and sending forms. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const mb = $('.menu-btn'), menu = $('#menu');
  if (mb && menu && !mb.dataset.bound) { mb.dataset.bound = 1; mb.addEventListener('click', () => { const o = menu.classList.toggle('open'); mb.setAttribute('aria-expanded', o); }); menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open'))); }
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  function toast(msg, ms = 4200) { const t = $('#toast'); if (!t) return alert(msg); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms); }
  const C = window.MTM_CONFIG || {};
  /* send(kind, fields): posts to the form endpoint, or falls back to Instagram DM with the details copied */
  async function send(kind, fields) {
    const body = Object.assign({ _subject: 'Master the Machine: ' + kind, kind }, fields);
    if (C.formEndpoint) {
      try { const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); if (r.ok) return { ok: true, via: 'form' }; } catch (_) {}
    }
    const text = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
    try { await navigator.clipboard.writeText(`${kind}\n${text}`); } catch (_) {}
    window.open('https://ig.me/m/' + (C.instagram || 'yazanjaafari'), '_blank', 'noopener');
    return { ok: true, via: 'dm' };
  }
  window.MTM = Object.assign(window.MTM || {}, { toast, send, config: C });
  if (!window.__toast) window.__toast = toast;
})();
