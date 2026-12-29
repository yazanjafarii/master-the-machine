(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- menu & toast ---------- */
  const mb = $('.menu-btn'), menu = $('#menu');
  if (mb) { mb.addEventListener('click', () => { const o = menu.classList.toggle('open'); mb.setAttribute('aria-expanded', o); }); $$('#menu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open'))); }
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3600); }
  window.__toast = toast;
  if (!$('#spaceList')) return;   // other pages stop here

  /* ---------- three spaces ---------- */
  const GLYPH = {
    kin: '<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M14 64 C28 52 30 36 42 28 C54 20 64 22 70 16"/><path d="M16 68 C32 58 36 42 46 34 C56 26 66 28 72 22"/><path d="M12 60 C24 46 26 32 38 24 C50 16 60 18 66 12"/><circle cx="14" cy="66" r="5"/><circle cx="70" cy="18" r="5"/></svg>',
    psy: '<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="42" cy="40" r="9"/><path d="M42 49 L44 76 M51 40 L72 34 M33 40 L12 30 M38 32 L28 10 M47 32 L58 10 M36 47 L18 62 M48 47 L64 64"/><path d="M72 34 l6-6 M72 34 l7 4 M12 30 l-5-7 M12 30 l-6 5 M44 76 l-6 4 M44 76 l6 4"/></svg>',
    phi: '<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M18 18 h48 M14 13 h56 M22 22 h40 M18 70 h48 M14 75 h56"/><path d="M26 24 v44 M34 24 v44 M42 24 v44 M50 24 v44 M58 24 v44"/></svg>'
  };
  const SPACES = [
    { k: 'kin', name: 'Kinesiology', sum: 'How the body moves, why it breaks down and how it rebuilds. Pain, tendons, motor control and getting back to what you love.', lessons: [
      ['Pain science', 'Why pain persists after tissue heals, and how to turn the volume back down.'], ['Load and tendons', 'How tendons, bone and muscle adapt to the load you give them, and what happens when it outpaces them.'],
      ['Motor control', 'How your nervous system plans, coordinates and learns movement.'], ['Rehab and return to sport', 'From the first days after injury to the tests that say you are ready.']] },
    { k: 'psy', name: 'Psychology', sum: 'The brain behind the body. Motivation, stress, habits and how your nervous system learns.', lessons: [
      ['Dopamine and motivation', 'Master your reward pathways for drive that lasts.'], ['Nervous system regulation', 'Vagal tone, stress resilience and calming an alarm that won\'t switch off.'],
      ['Neuroplasticity', 'How repetition rewires the brain, and how to use it on purpose.'], ['Attention and habits', 'Why focus breaks, and how habits form in roughly two months, not 21 days.']] },
    { k: 'phi', name: 'Philosophy', sum: 'Why move at all? The Stoics, the mind-body problem, meaning and free will, applied to real life.', lessons: [
      ['The Stoics on control', 'Epictetus and Marcus Aurelius on what is and isn\'t up to you.'], ['The mind-body problem', 'Are you a brain in a body, or something more? Pain makes the question practical.'],
      ['Meaning', 'Viktor Frankl, Nietzsche and why people with a "why" endure.'], ['Free will and the brain', 'What experiments on decisions do and don\'t tell us about choice.']] }
  ];
  $('#spaceList').innerHTML = SPACES.map((s, i) => `
 <div class="space ${s.k}" aria-expanded="false">
  <button class="space-row" aria-controls="sb${i}">${GLYPH[s.k]}<h3>${s.name}</h3><p class="sum">${s.sum}</p>
   <span class="open-lbl"><span class="lbl">Open</span><span class="plus" aria-hidden="true">+</span></span></button>
  <div class="bar"></div>
  <div class="space-body" id="sb${i}"><div><div class="lessons">${s.lessons.map(l => `<div class="lesson"><h4>${l[0]}</h4><p>${l[1]}</p></div>`).join('')}</div></div></div>
 </div>`).join('');
  $$('.space').forEach(sp => $('.space-row', sp).addEventListener('click', () => { const o = sp.getAttribute('aria-expanded') !== 'true'; sp.setAttribute('aria-expanded', o); $('.lbl', sp).textContent = o ? 'Close' : 'Open'; }));

  /* ---------- injury finder ---------- */
  const C = window.CONDITIONS, LEX = window.MTM_LEX, EX = window.EXERCISES;
  const REGION_ORDER = ['Neck & head', 'Shoulder', 'Elbow', 'Wrist & hand', 'Upper back & ribs', 'Lower back', 'Hip, pelvis & thigh', 'Knee', 'Lower leg', 'Foot & ankle', 'Whole body & pain'];
  const SEV = { 1: 'Minor. Usually self-managed', 2: 'Mild. Physio helps it settle faster', 3: 'Moderate. See a physio or doctor', 4: 'Serious. Get a medical assessment soon', 5: 'Urgent. Emergency or surgical care' };
  C.forEach(c => { c.blob = (c.n + ' ' + c.a.join(' ') + ' ' + c.k.join(' ') + ' ' + c.w).toLowerCase(); c.ptSet = new Set(c.pt || []); c.spSet = new Set(c.sp || []); c.r2 = c.r2 || []; });
  const TOG = [['sudden', 'Started suddenly'], ['gradual', 'Came on gradually'], ['swelling', 'Swelling'], ['numb', 'Numbness or tingling'], ['giveway', 'Gives way or feels loose'], ['click', 'Clicking or locking'], ['night', 'Wakes me at night'], ['morning', 'Worse in the morning'], ['growth', 'Under 18']];
  const state = { regions: new Set(), tog: new Set() };

  $('#regionChips').innerHTML = REGION_ORDER.map(r => `<button type="button" class="chip" data-r="${esc(r)}" aria-pressed="false">${esc(r)}</button>`).join('') + `<button type="button" class="chip clear" data-r="" aria-pressed="false">Clear</button>`;
  $('#toggles').innerHTML = TOG.map(t => `<button type="button" class="chip" data-t="${t[0]}" aria-pressed="false">${t[1]}</button>`).join('');
  $$('#regionChips .chip').forEach(b => b.addEventListener('click', () => {
    const r = b.dataset.r; if (!r) state.regions.clear(); else state.regions.has(r) ? state.regions.delete(r) : state.regions.add(r);
    syncRegions(true);
  }));
  $$('#toggles .chip').forEach(b => b.addEventListener('click', () => { const t = b.dataset.t; state.tog.has(t) ? state.tog.delete(t) : state.tog.add(t); b.setAttribute('aria-pressed', state.tog.has(t)); if ($('#results').innerHTML) run(true); }));
  function syncRegions(fromChip) {
    $$('#regionChips .chip').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.r && state.regions.has(b.dataset.r)));
    const list = [...state.regions];
    const lb = $('#pickLabel'); lb.dataset.cur = list.length ? list.join(' + ') : 'Tap one or more areas'; lb.textContent = lb.dataset.cur;
    if (fromChip && window.__pickBody) window.__pickBody.setSelected(list.filter(r => r !== 'Whole body & pain'));
    run(true);
  }
  window.__finder = {
    setRegions(list) { state.regions = new Set([...list, ...[...state.regions].filter(r => r === 'Whole body & pain')]); syncRegions(false); },
    test(q) { return rank(q).slice(0, 3).map(x => x.c.n + ' ' + x.s.toFixed(1)); }
  };

  function score(c, text, rd) {
    let s = 0;
    // body spots
    const us = rd.spots;
    if (us.size) {
      let best = 0, any = false;
      for (const [sp, w] of us) if (c.spSet.has(sp)) { any = true; best = Math.max(best, w * (c.sp[0] === sp ? 11 : 9)); }
      s += best;
      if (!any) {
        const userRegions = new Set([...us.keys()].map(k => LEX.SPOT_REGION[k]));
        const strong = Math.max(...us.values());
        if (!c.sp.length) s -= 2.5;
        else if (userRegions.has(c.r) || c.r2.some(r => userRegions.has(r))) s -= 3.5 * strong;
        else s -= 8 * strong;
      }
    }
    // symptom patterns
    const pats = new Set([...rd.pats, ...state.tog]);
    if (state.tog.has('click')) pats.add('lock');
    let pm = 0;
    for (const p of pats) if (c.ptSet.has(p)) { const i = c.pt.indexOf(p); pm += i < 3 ? 3.6 : 2.6; }
    s += pm;
    if (pats.has('sudden') && !c.ptSet.has('sudden') && c.ptSet.has('gradual')) s -= 2;
    if (pats.has('gradual') && c.ptSet.has('sudden') && !c.ptSet.has('gradual')) s -= 2;
    if (!pats.has('growth') && c.ptSet.has('growth') && /disease|apophysitis|schlatter|larsen|little league|slipped capital/i.test(c.n)) s -= 3;
    // names and keywords
    for (const a of [c.n, ...c.a]) { const al = a.toLowerCase().replace(/\(.*?\)/g, '').trim(); if (al.length > 3 && text.includes(al)) s += 9; }
    for (const k of c.k) { const kk = k.toLowerCase(); if (kk.length > 3 && text.includes(kk)) s += kk.includes(' ') ? 2.4 : 1.2; }
    if (state.regions.size && state.regions.has(c.r)) s += 1.5;
    return s;
  }
  function rank(raw) {
    const text = raw.toLowerCase(), rd = LEX.read(raw);
    const R = state.regions;
    let pool = C.filter(c => !R.size || R.has(c.r) || c.r2.some(r => R.has(r)));
    let list = pool.map(c => ({ c, s: score(c, text, rd) }));
    list = list.filter(x => x.s > 1).sort((a, b) => b.s - a.s);
    const m = list.length ? list[0].s : 0; return list.filter(x => x.s >= m * 0.35);
  }
  const RED = [
    [/(can'?t|cannot|unable to) (pee|urinate|control (my )?(bladder|bowel))|saddle|numb (groin|bum|butt)|incontinen|bladder|bowel/, 'Numbness around the groin or changes in bladder or bowel control with back pain can mean cauda equina syndrome. Go to the emergency department now.'],
    [/chest pain|pain in (my )?chest|short(ness)? of breath|jaw pain|left arm pain/, 'Chest pain, shortness of breath or pain spreading to the arm or jaw needs emergency care first. Call emergency services if it is new or severe.'],
    [/dark urine|cola|tea colou?red urine|brown urine/, 'Dark urine after hard exercise can be rhabdomyolysis, which can damage the kidneys. Get medical care today.'],
    [/worst headache|thunderclap|slurred|vomit(ing)? after|seizure|unequal pupils|passed out|blacked out|lost consciousness/, 'After a head knock, a worsening headache, vomiting, seizure, confusion or slurred speech is an emergency. Go to the emergency department.'],
    [/fever|night sweats|unexplained weight loss|history of cancer/, 'Pain with fever, night sweats, unexplained weight loss or a history of cancer needs a medical assessment soon.'],
    [/(can'?t|cannot|unable to) (walk|bear weight|put weight|stand)|deform|bone sticking|out of place|looks wrong/, 'Not being able to bear weight, or a visible deformity, can mean a fracture or dislocation. Get it assessed today.'],
    [/cold (foot|hand)|pale (foot|hand)|blue (foot|hand)|calf (is )?(swollen|red|warm|hot)/, 'A cold, pale limb, or a swollen, warm, red calf without injury, needs urgent assessment.'],
    [/(both|two) (legs|arms) (are )?(numb|weak|tingl)|clumsy hands|losing (my )?balance/, 'Numbness or weakness in both arms or both legs can mean spinal cord compression. Get urgent medical care.']
  ];
  function run(silent) {
    const raw = $('#askText').value.trim(), text = raw.toLowerCase();
    const alerts = RED.filter(r => r[0].test(text)).map(r => r[1]);
    const al = $('#redAlert');
    if (alerts.length) { al.innerHTML = '<strong>Get this checked first</strong>' + alerts.map(a => `<p style="margin:6px 0 0">${a}</p>`).join(''); al.classList.add('show'); } else al.classList.remove('show');
    const R = state.regions;
    if (!raw && !R.size && !state.tog.size) { if (!silent) toast('Describe what is going on, or tap where it hurts.'); $('#results').innerHTML = ''; return; }
    let top;
    if (raw || state.tog.size) top = rank(raw).slice(0, 8);
    else top = C.filter(c => R.has(c.r) || c.r2.some(r => R.has(r))).sort((a, b) => a.n.localeCompare(b.n)).map(c => ({ c, s: 0 }));
    const has = raw || state.tog.size;
    const max = top.length ? Math.max(...top.map(x => x.s), 1) : 1;
    const where = R.size ? ` in ${[...R].map(r => r.toLowerCase()).join(' and ')}` : '';
    if (!top.length) { $('#results').innerHTML = `<p class="count">No close matches${where}. Add more detail, such as exactly where it hurts, how it started and what makes it worse.</p>`; return; }
    $('#results').innerHTML = `<p class="count">${has ? `Best matches${where}, most likely first` : `All ${top.length} conditions${where}`}</p>` + top.map((x, i) => card(x.c, has ? Math.max(8, Math.round(x.s / max * 100)) : null, i === 0 && has)).join('');
    bindCards($('#results'));
    if (has && !R.size && window.__pickBody) { window.__pickBody.highlight([top[0].c.r]); const lb = $('#pickLabel'); lb.dataset.cur = 'Best match: ' + top[0].c.r; lb.textContent = lb.dataset.cur; }
    if (!silent) $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exCard(id) {
    const e = EX[id]; if (!e) return '';
    if (id === 'protect') return `<li class="ex protect"><div class="ex-art"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 L56 14 V30 C56 45 45 55 32 59 C19 55 8 45 8 30 V14 Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M32 20 V36 M32 43 V46" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div><div class="ex-txt"><h5>Get it assessed before loading</h5><p>This one needs a doctor or physio to confirm it first. The exercises next to it are for after you are cleared.</p></div></li>`;
    let svg = ''; try { svg = window.MTM_SKETCH.render(Object.assign({ name: e.name }, e.ex)); } catch (err) { svg = ''; }
    return `<li class="ex"><div class="ex-art">${svg}</div><div class="ex-txt"><h5>${esc(e.name)}</h5><p class="dose">${esc(e.dose)}</p><ul>${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></li>`;
  }
  function card(c, pct, open) {
    const refs = c.refs.map(r => `<li><span class="kind">${esc(r.type)}</span><a href="https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/" target="_blank" rel="noopener">${esc(r.title)}</a><span class="src">${esc([r.au, r.j, r.y].filter(Boolean).join(', '))}</span></li>`).join('');
    const pq = encodeURIComponent(c.pq || c.q || c.n);
    const exs = (c.ex || []).map(exCard).join('');
    return `<div class="res" aria-expanded="${open ? 'true' : 'false'}" data-id="${c.id}">
   <button class="res-head"><div><h3>${esc(c.n)}</h3><div class="meta">${esc(c.r)}${c.a.length ? `, also called ${esc(c.a.slice(0, 2).join(' or '))}` : ''}</div></div>
   ${pct !== null ? `<div class="match" title="How closely it matches what you wrote">${pct}%<i><b style="width:${pct}%"></b></i></div>` : ''}</button>
   <div class="res-body"><div><div class="detail">
     <div><h4>What it is</h4><p>${esc(c.w)}</p></div>
     <div><h4>Why it happens</h4><p>${esc(c.y)}</p></div>
     <div><h4>Typical signs</h4><ul>${c.s.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div><h4>How serious is it?</h4><div class="sev sev-${c.l}"><div class="sev-scale">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= c.l ? 'on' : ''}"></span>`).join('')}</div><b>${SEV[c.l]}</b></div>
       <h4 style="margin-top:16px">Recovery time</h4><p>${esc(c.t)}</p></div>
     <div class="full"><h4>How it's fixed</h4><ol>${c.f.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
     ${exs ? `<div class="full"><h4>Exercises that could help</h4><p class="ex-note">Start easy. Mild discomfort up to about 3 out of 10 that settles by the next morning is usually fine; sharp or worsening pain means ease off.</p><ul class="ex-grid">${exs}</ul></div>` : ''}
     <div><h4>Does it need surgery?</h4><p>${esc(c.surg)}</p></div>
     <div class="rf"><h4>Red flags: get checked if</h4><ul>${c.rf.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="full refs"><h4>What the research says</h4>${refs ? `<p>The guidance above is based on reviews and guidelines like these. Open any of them on PubMed:</p><ul style="list-style:none;padding:0">${refs}</ul>` : ''}
       <p style="margin:6px 0 0"><a href="https://pubmed.ncbi.nlm.nih.gov/?term=${pq}&filter=pubt.systematicreview&filter=pubt.guideline" target="_blank" rel="noopener">See all reviews and guidelines on PubMed</a></p></div>
     <div class="full rehab-cta"><div><h4>Want a rehab plan built for you?</h4><p>Work with Master the Machine on your ${esc(c.n.replace(/\s*\(.*?\)/g, '').toLowerCase())}: a program built around your body, weekly check-ins and form review, for US$149 a month.</p></div>
       <a class="btn" href="plans.html?injury=${encodeURIComponent(c.id)}#rehab">Connect with us for better rehab</a></div>
   </div></div></div></div>`;
  }
  function bindCards(root) { $$('.res', root).forEach(r => $('.res-head', r).onclick = () => r.setAttribute('aria-expanded', r.getAttribute('aria-expanded') !== 'true')); }
  $('#askForm').addEventListener('submit', e => { e.preventDefault(); run(); });
  $('#clearAsk').addEventListener('click', () => { $('#askText').value = ''; state.tog.clear(); state.regions.clear(); $$('#toggles .chip').forEach(b => b.setAttribute('aria-pressed', 'false')); syncRegions(true); $('#results').innerHTML = ''; $('#redAlert').classList.remove('show'); });

  function renderLib(q = '') {
    q = q.toLowerCase();
    $('#library').innerHTML = REGION_ORDER.map(r => {
      const items = C.filter(c => c.r === r && (!q || c.blob.includes(q))).sort((a, b) => a.n.localeCompare(b.n));
      if (!items.length) return '';
      return `<div class="lib-group"><h4>${esc(r)}</h4>${items.map(c => `<button data-id="${c.id}">${esc(c.n)}</button>`).join('')}</div>`;
    }).join('') || '<p class="muted">No conditions match that search.</p>';
    $$('#library button').forEach(b => b.onclick = () => {
      const c = C.find(x => x.id === b.dataset.id);
      $('#results').innerHTML = `<p class="count">From the library</p>` + card(c, null, true); bindCards($('#results'));
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  renderLib(); $('#libSearch').addEventListener('input', e => renderLib(e.target.value));
  const dl = new URLSearchParams(location.search).get('condition');
  if (dl) { const c = C.find(x => x.id === dl); if (c) { $('#results').innerHTML = card(c, null, true); bindCards($('#results')); } }

  /* ---------- field notes ---------- */
  const QS = window.QUOTE_STAGES;
  $('#noteTabs').innerHTML = QS.map((s, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(s.name)}</button>`).join('');
  function showNotes(i) { $$('#noteTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.i == i)); $('#notesGrid').innerHTML = QS[i].quotes.map(q => `<div class="note"><div class="t">${esc(q.text)}</div><div class="s">${esc(q.subtitle)}</div></div>`).join(''); }
  $$('#noteTabs button').forEach(b => b.onclick = () => showNotes(+b.dataset.i)); showNotes(0);

  /* ---------- body systems explorer ---------- */
  const SYS = window.SYSTEMS, AREG = window.ATLAS_REGIONS, IT = window.ATLAS_ITEMS, AD = window.ANATOMY_DETAIL;
  const sx = { mode: 'system', cur: null, item: null };
  const REG_STRUCT = { head: ['brain', 'cerebellum', 'brainstem', 'skeleton', 'nasal-cavity', 'oral-cavity', 'salivary-glands', 'pituitary', 'hypothalamus', 'pineal', 'cranial-nerves', 'tonsils', 'thyroid', 'larynx'], chest: ['heart', 'lung_l', 'lung_r', 'trachea', 'bronchi', 'esophagus', 'thymus', 'diaphragm', 'skeleton', 'arteries', 'veins'], abdomen: ['stomach', 'liver', 'gallbladder', 'pancreas', 'spleen', 'small-intestine', 'large-intestine', 'kidney_l', 'kidney_r', 'adrenal_l', 'adrenal_r'], pelvis: ['bladder', 'reproductive', 'gonads', 'large-intestine', 'skeleton', 'urethra'], arm: ['skeleton', 'peripheral-nerves', 'arteries', 'veins'], leg: ['skeleton', 'peripheral-nerves', 'arteries', 'veins'], spine: ['skeleton', 'spinal-cord', 'autonomic'] };
  // Detailed Sketchfab model for each system; the rest use the site's own x-ray body.
  const FAB_SYS = { skeletal: '4de7b96a351a4a35b1b6e5415277ff07', muscular: 'a45f140fc8d241e89e613a7ad742f919', integumentary: '09ad62cdfd544ac9b74c96624ff23a28',
    respiratory: '1cd55d26c1254ab7a5d0845fb9a207fe', digestive: '8c4c69035f4f4773813533d7ca56e516', urinary: '17e3f54d85f34fafa53c752a9bc88b8d',
    nervous: 'b4c0239fe0a34bbb92606f8a5248d0fa', cardiovascular: 'a70c0c47fe4b4bbfabfc8f445365d5a4', lymphatic: '00d877fa9fbc44218237dbc0a4cc96e1', immune: 'cc6896de8309441aabcefecb2d3f9b50' };
  const fabFailed = new Set(); let sysFab = null;
  const stageEl = $('.sys-stage');
  function useFab(uid) {
    const on = !!uid && !fabFailed.has(uid) && window.MTM_FAB;
    stageEl.classList.toggle('on-fab', !!on);
    $('#sysHint').textContent = on ? (window.MTM_FAB.touch ? 'Tap the model, then drag to turn and pinch to zoom.' : 'Drag to turn. Scroll to zoom. Double-click a spot to look closer.') : (window.MTM_FAB && window.MTM_FAB.touch ? 'Drag sideways to turn. Tap a structure.' : 'Drag to turn. Scroll to zoom. Tap a structure.');
    if (!on) return false;
    sysFab = sysFab || window.MTM_FAB.stage($('#sysFab'), { label: '3D model of the selected body system', onFail: () => { fabFailed.add(sysFab.uid); if (sx.cur) pickGroup(sx.cur.id); } });
    sysFab.show(uid); return true;
  }
  function sysTabs() {
    $$('.sys-mode button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === sx.mode));
    const list = sx.mode === 'system' ? SYS : AREG;
    $('#sysList').innerHTML = list.map(s => `<button type="button" data-id="${s.id}" aria-pressed="false"><i style="background:${s.color || 'var(--pist)'}"></i><span><b>${esc(s.title)}</b><small>${esc(s.desc)}</small></span></button>`).join('');
    $$('#sysList button').forEach(b => b.onclick = () => pickGroup(b.dataset.id));
  }
  async function pickGroup(id) {
    const list = sx.mode === 'system' ? SYS : AREG; const g = list.find(x => x.id === id); sx.cur = g; sx.item = null;
    $$('#sysList button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    const body = window.__sysBody;
    const fab = useFab(sx.mode === 'system' ? FAB_SYS[g.id] : null);
    if (fab) { /* Sketchfab model shows this system */ }
    else if (sx.mode === 'system') { body && await body.setSystem({ id: g.id, st: g.st, ghostSkeleton: !['skeletal', 'muscular', 'integumentary'].includes(g.id) }); body && body.focusItem(null, 'full'); }
    else { body && await body.setSystem({ id: 'region-' + g.id, st: REG_STRUCT[g.id] || ['skeleton'], ghostSkeleton: true }); body && body.focusItem(null, g.id === 'arm' ? 'arm' : g.id); }
    $('#sysInfo').innerHTML = `<p class="kicker">${sx.mode === 'system' ? 'Body system' : 'Body region'}</p><h3>${esc(g.title)}</h3><p class="muted">${esc(g.desc)}. Tap a part to see what it does and why it matters.</p>
      <div class="sys-items">${g.items.map(i => `<button type="button" data-i="${i}">${esc(IT[i].name)}</button>`).join('')}</div><div id="sysItem"></div>`;
    $$('#sysInfo .sys-items button').forEach(b => b.onclick = () => pickItem(b.dataset.i));
  }
  function pickItem(i) {
    const it = IT[i]; sx.item = i;
    $$('#sysInfo .sys-items button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === i));
    if (!stageEl.classList.contains('on-fab')) window.__sysBody && window.__sysBody.focusItem(it.st.includes('body') ? null : it.st, it.focus);
    const deep = AD && AD[i] ? `<button class="link" type="button" id="sysDeep">Read the full page</button>` : '';
    $('#sysItem').innerHTML = `<div class="sys-card"><h4>${esc(it.name)}</h4><dl><dt>What it is</dt><dd>${esc(it.what)}</dd><dt>What it does</dt><dd>${esc(it.does)}</dd><dt>Why it matters for you</dt><dd>${esc(it.matters)}</dd></dl><p class="fact">${esc(it.fact)}</p>${deep}</div>`;
    const d = $('#sysDeep'); if (d) d.onclick = () => openAnat(i);
  }
  window.__sysPick = st => { // clicked a structure in 3D
    if (!sx.cur) return; const hit = sx.cur.items.find(i => IT[i].st.includes(st)); if (hit) pickItem(hit);
  };
  $$('.sys-mode button').forEach(b => b.onclick = () => { sx.mode = b.dataset.mode; sysTabs(); pickGroup((sx.mode === 'system' ? SYS : AREG)[sx.mode === 'system' ? 6 : 0].id); });
  sysTabs();
  window.__sysReady = () => pickGroup('nervous');
  if (window.__sysBodyReady) window.__sysReady();

  function openAnat(id) {
    const d = AD[id]; if (!d) return;
    openDrawer(`<div class="crumb">${esc(d.breadcrumb)}</div><h3 id="dTitle">${esc(d.title)}</h3><p class="muted">${esc(d.subtitle)}</p><p>${esc(d.overview)}</p>
    <div class="facts">${d.infoCards.map(f => `<div><small>${esc(f.title)}</small><b>${esc(f.value)}</b></div>`).join('')}</div>
    ${d.sections.map(s => `<h5>${esc(s.title.replace(/^[^A-Za-z]+/, ''))}</h5><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}`);
  }
  function openDrawer(html) { $('#drawerBody').innerHTML = html; const d = $('#drawer'); d.style.display = 'block'; requestAnimationFrame(() => d.classList.add('open')); d.setAttribute('aria-hidden', 'false'); $('.close', d).focus(); }
  function closeDrawer() { const d = $('#drawer'); d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); setTimeout(() => d.style.display = '', 300); }
  $$('[data-close]').forEach(e => e.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- contact ---------- */
  $$('[data-topic]').forEach(a => a.addEventListener('click', () => { $('#topicSel').value = a.dataset.topic; }));
  $('#msgForm').addEventListener('submit', async e => {
    e.preventDefault(); const f = new FormData(e.target);
    const msg = `Hi Yazan, I'm ${f.get('name')} (${f.get('email')}). Topic: ${f.get('topic')}.\n\n${f.get('message')}`;
    try { await navigator.clipboard.writeText(msg); toast('Message copied. Paste it into the Instagram chat that just opened.'); } catch (err) { toast('Opening Instagram. Copy your message from the form.'); }
    window.open('https://ig.me/m/yazanjaafari', '_blank', 'noopener');
  });
})();
