/* Course page: lessons with progress saved on this device */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = new URLSearchParams(location.search).get('c') || 'pain', C = window.MTM_COURSES[key] || window.MTM_COURSES.pain;
  const byId = Object.fromEntries(window.TRILOGY.people.map(p => [p.id, p]));
  const sk = 'mtm-course-' + key; let done = []; try { done = JSON.parse(localStorage.getItem(sk) || '[]'); } catch (_) {}
  let cur = Math.min(done.length, C.lessons.length - 1);
  document.title = C.title + ' | Master the Machine';
  function save() { try { localStorage.setItem(sk, JSON.stringify(done)); } catch (_) {} }
  function view() {
    const [t, paras] = C.lessons[cur], last = cur === C.lessons.length - 1, pct = Math.round(done.length / C.lessons.length * 100);
    $('#course').innerHTML = `<p class="pk">Free course · ${pct}% complete</p><h1>${esc(C.title)}</h1><div class="c-prog"><i style="width:${pct}%"></i></div>
      <div class="c-grid"><ol class="c-list">${C.lessons.map((l, i) => `<li><button type="button" data-l="${i}" aria-current="${i === cur}" class="${done.includes(i) ? 'done' : ''}"><i></i>${esc(l[0])}</button></li>`).join('')}</ol>
      <article class="c-lesson"><p class="pk">Lesson ${cur + 1} of ${C.lessons.length}</p><h2>${esc(t)}</h2>${paras.map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="c-nav">${cur ? '<button type="button" class="btn ghost" data-step="-1">Previous</button>' : ''}<button type="button" class="btn" data-step="1">${last ? 'Finish the course' : 'Mark done and continue'}</button></div></article></div>
      ${done.length === C.lessons.length ? `<div class="c-done"><h3>Course complete.</h3><p>Want to put it into practice with a coach?</p><a class="btn" href="plans.html">See the plans</a> <a class="btn ghost" href="about.html#book">Book a free call</a></div>` : ''}
      <p class="c-th">Thinkers in this course: ${C.th.map(id => byId[id] ? esc(byId[id].name) : '').filter(Boolean).join(', ')}</p>`;
    document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { cur = +b.dataset.l; view(); });
    document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { if (+b.dataset.step > 0 && !done.includes(cur)) { done.push(cur); save(); } cur = Math.max(0, Math.min(C.lessons.length - 1, cur + +b.dataset.step)); view(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  view();
})();
