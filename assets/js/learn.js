/* Learn page: today's idea, video library */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = window.TRILOGY, V = window.MTM_VIDEOS || [], FC = { k: '#557E44', p: '#3F63A8', f: '#3B2752' }, FN = { k: 'Kinesiology', p: 'Psychology', f: 'Philosophy' };
  const byId = Object.fromEntries(T.people.map(p => [p.id, p]));
  window.MTM_daily = function (box) {
    const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5), p = T.people[day % T.people.length];
    const w = p.w, top = ['k', 'p', 'f'].sort((a, b) => w[b] - w[a])[0];
    const vid = V.find(v => v.th === p.id);
    box.innerHTML = `<p class="pk" style="--c:${FC[top]}">Today\'s idea · ${FN[top]}</p><blockquote>${esc(p.idea)}</blockquote><p class="daily-who"><b>${esc(p.name)}</b> ${esc(p.years)}</p><p class="daily-why">${esc(p.bridge)}</p>
      <div class="daily-links"><a href="index.html#trilogy" data-tri="${p.id}">See ${esc(p.name.split(' (')[0])} in the Trilogy</a>${vid ? `<a href="${vid.u}" target="_blank" rel="noopener">Watch the video</a>` : ''}</div>`;
  };
  const d = $('#dailyIdea'); if (d) window.MTM_daily(d);
  const grid = $('#vidGrid');
  function render(f) {
    grid.innerHTML = V.filter(v => !f || v.f === f).map(v => `<a class="vid" href="${v.u}" target="_blank" rel="noopener" style="--c:${FC[v.f]}"><span class="pk">${FN[v.f]}${v.k === 'REELS' ? ' · Reel' : ' · Post'}</span><h3>${esc(v.t)}</h3>${v.th && byId[v.th] ? `<span class="vid-th">With ${esc(byId[v.th].name)}</span>` : ''}<span class="vid-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>Watch</span><time>${new Date(v.d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time></a>`).join('');
  }
  if (grid) { render(''); $$('[data-vf]').forEach(b => b.onclick = () => { $$('[data-vf]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(b.dataset.vf); }); }
})();
