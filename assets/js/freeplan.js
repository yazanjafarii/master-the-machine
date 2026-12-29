/* Free 2-week plan generator */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const C = window.CONDITIONS || [], EX = window.EXERCISES || {};
  const sel = $('#fpCond'), regions = [...new Set(C.map(c => c.r))];
  sel.innerHTML = '<option value="">Choose your injury or pain</option>' + regions.map(r => `<optgroup label="${esc(r)}">${C.filter(c => c.r === r && (c.ex || []).some(x => x !== 'protect')).map(c => `<option value="${c.id}">${esc(c.n)}</option>`).join('')}</optgroup>`).join('');
  const q = new URLSearchParams(location.search).get('injury'); if (q) sel.value = q;
  function card(id, wk) {
    const e = EX[id]; if (!e || id === 'protect') return '';
    let svg = ''; try { svg = window.MTM_SKETCH.render(Object.assign({ name: e.name }, e.ex)); } catch (_) {}
    const prog = wk === 2 ? '<p class="fp-prog">Week 2: add one set, or slow each rep down by a second.</p>' : '';
    return `<li class="ex"><div class="ex-art">${svg}</div><div class="ex-txt"><h5>${esc(e.name)}</h5><p class="dose">${esc(e.dose)}</p><ul>${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>${prog}</div></li>`;
  }
  $('#fpForm').addEventListener('submit', async ev => {
    ev.preventDefault(); const c = C.find(x => x.id === sel.value); if (!c) return;
    const name = $('#fpName').value.trim(), email = $('#fpEmail').value.trim(), ex = c.ex.filter(x => x !== 'protect');
    const needsCheck = c.ex.includes('protect') || c.l >= 4;
    $('#fpPlan').innerHTML = `<div class="fp-head"><p class="pk">Free 2-week plan for ${esc(name)}</p><h2>${esc(c.n)}</h2><p>${esc(c.w)}</p>
      ${needsCheck ? '<p class="t-warn">This condition should be checked by a doctor or physiotherapist before you start loading it. Use this plan only once you\'ve been cleared.</p>' : ''}
      <div class="fp-rules"><div><b>How often</b><span>3 sessions a week, a rest day between</span></div><div><b>Pain rule</b><span>Stay at or below 3/10 during, and no worse next morning</span></div><div><b>Every day</b><span>20–30 minutes of walking or easy cycling if comfortable</span></div></div>
      <button type="button" class="btn ghost no-print" onclick="window.print()">Print or save as PDF</button></div>
      <h3>Week 1: calm it down, start moving</h3><ul class="ex-grid light">${ex.map(id => card(id, 1)).join('')}</ul>
      <h3>Week 2: build it up</h3><ul class="ex-grid light">${ex.map(id => card(id, 2)).join('')}</ul>
      <div class="fp-flags"><h3>Stop and get checked if</h3><ul>${(c.rf || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
      <div class="post-cta no-print"><p>After two weeks, the plan needs to progress based on how you respond. That\'s what guided rehab is for.</p><a class="btn" href="plans.html?injury=${c.id}#rehab">Continue with guided rehab</a></div>`;
    $('#fpPlan').hidden = false; $('#fpPlan').scrollIntoView({ behavior: 'smooth' });
    if (window.MTM && window.MTM.config.formEndpoint) window.MTM.send('Free plan', { name, email, injury: c.n });
  });
})();
