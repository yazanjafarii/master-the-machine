(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PLANS = {
    'guided-rehab': ['Guided rehab', 149, 'month'], 'rehab-performance': ['Rehab and performance', 249, 'month'], fitness: ['1:1 fitness coaching', 499, 'month'],
    neuromind: ['NeuroMind mastery', 799, 'month'], 'biz-online': ['Business mentorship, online', 1499, 'month'], 'biz-inperson': ['Business mentorship, in person', 3999, 'month'],
    'learn-pro': ['Professional learning plan', 299, 'year'], 'learn-elite': ['Elite learning plan', 999, 'year']
  };
  const q = new URLSearchParams(location.search);
  const inj = q.get('injury'); const c = inj && (window.CONDITIONS || []).find(x => x.id === inj);
  if (c) {
    $('#injuryChip').innerHTML = `<span class="injury-chip">Your result: <b>${esc(c.n)}</b> <a href="index.html?condition=${encodeURIComponent(c.id)}#finder">view</a></span>`;
    $('#injuryField').value = c.n;
  }
  const TOPIC = { 'Personal Mentorship': 'fitness', 'Business Mentorship': 'biz-online', 'Course Information': 'learn-pro' };
  function setPlan(id) { if (!PLANS[id]) return; $('#planSel').value = id; summary(); }
  function summary() {
    const id = $('#planSel').value, p = PLANS[id], link = (window.MTM_PAY || {})[id];
    $('#summary').innerHTML = `<h4>${esc(p[0])}</h4>${c ? `<p class="muted" style="margin:0">For: ${esc(c.n)}</p>` : ''}<div class="total">US$${p[1].toLocaleString()} <small style="font-size:.9rem;opacity:.75">per ${p[2]}</small></div>
      <p class="secure">${link ? 'Payment is handled securely by Stripe. You can cancel any time.' : 'Card checkout is being set up. For now, sending this form opens an Instagram message with your details so your spot is held.'}</p>`;
    $('#payBtn').textContent = link ? 'Continue to secure checkout' : 'Send details on Instagram';
  }
  $$('[data-plan]').forEach(b => b.addEventListener('click', () => { setPlan(b.dataset.plan); $('#checkout').scrollIntoView({ behavior: 'smooth' }); }));
  $$('[data-topic]').forEach(a => a.addEventListener('click', () => { setPlan(TOPIC[a.dataset.topic] || 'guided-rehab'); }));
  $('#planSel').addEventListener('change', summary);
  const qp = q.get('plan'); setPlan(PLANS[qp] ? qp : 'guided-rehab');
  $('#payForm').addEventListener('submit', async e => {
    e.preventDefault(); const f = new FormData(e.target); const id = f.get('plan'); const p = PLANS[id]; const link = (window.MTM_PAY || {})[id];
    if (link) { const u = new URL(link); if (f.get('email')) u.searchParams.set('prefilled_email', f.get('email')); location.href = u.toString(); return; }
    const msg = `Hi Yazan, I'd like to start ${p[0]} (US$${p[1]}/${p[2]}).\nName: ${f.get('name')}\nEmail: ${f.get('email')}${f.get('ig') ? `\nInstagram: ${f.get('ig')}` : ''}\nInjury or goal: ${f.get('injury') || '-'}\n\n${f.get('message') || ''}`;
    try { await navigator.clipboard.writeText(msg); window.__toast && window.__toast('Details copied. Paste them into the Instagram chat that just opened.'); } catch (err) { window.__toast && window.__toast('Opening Instagram. Copy your details from the form.'); }
    window.open('https://ig.me/m/yazanjaafari', '_blank', 'noopener');
  });
})();
