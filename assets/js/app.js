(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- menu & toast ---------- */
  const mb = $('.menu-btn'), menu = $('#menu');
  if (mb) { mb.dataset.bound = 1; mb.addEventListener('click', () => { const o = menu.classList.toggle('open'); mb.setAttribute('aria-expanded', o); }); $$('#menu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open'))); }
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3600); }
  window.__toast = toast;
  if (!$('#spaceList')) return;   // other pages stop here

  /* ---------- three spaces ---------- */
  const GLYPH = {
    kin: '<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"> <path d="M36 4 C36 16 35 23 31 29 C27 34.5 27.5 42 34 42.5 C38 43 40.5 40.5 42 38.5 C43.5 40.5 46 43 50 42.5 C56.5 42 57 34.5 53 29 C49 23 48 16 48 4"/> <path d="M39 8 V24 M45 8 V24" stroke-width=".9" opacity=".45"/> <ellipse cx="42" cy="31.5" rx="5" ry="6.6" style="fill:var(--paper)"/> <path d="M30 45.6 C34 47.2 38 46.8 40.6 45.6 M43.4 45.6 C46 46.8 50 47.2 54 45.6" stroke-width="1.1"/> <path d="M29 49 C34 47.8 50 47.8 55 49"/> <path d="M29.5 49.5 C31.5 53.5 36 56 36.8 60.5 L37.2 80 M54.5 49.5 C52.5 53.5 48.5 56 47.6 60.5 L47.2 80"/> <path d="M56.6 52.4 C58.8 51.4 61 53.6 59.8 56.6 L57.8 80 M56.4 56.4 L55 80"/> <path d="M28 34 C26.6 40.5 27.4 46.5 30 52.5 M56.2 34 C57.6 40 57.6 45 56.8 51" stroke-width=".9" opacity=".5"/> </svg>',
    psy: '<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"> <path d="M22 24 C26 19 34 19 37 23 C41 27 41 34 37 37 C34 40 27 41 23 38 C19 35 18 28 22 24 Z"/> <circle cx="29.5" cy="30" r="3.2"/><circle cx="30.3" cy="29.2" r=".9" fill="currentColor" stroke="none"/> <path d="M24 21 C21 15 19 11 14 8 M19 13 C16 13 13 14 10 13 M21 16 C21 12 23 9 22 5"/> <path d="M33 20 C35 14 39 11 44 9 M38 13 C39 10 38 7 39 4 M41 10.5 C44 11 47 10 49 12"/> <path d="M20 33 C14 34 10 37 6 41 M13 35.5 C12 39 9 41 8 44 M17 34 C13 31 9 30 5 31"/> <path d="M25 39 C22 44 21 48 17 52 M22 45 C19 46 16 46 13 48"/> <path d="M37.5 36.5 C42 40 45 43.5 47.6 47"/> <rect x="47.5" y="46" width="6" height="11" rx="3" transform="rotate(-38 50.5 51.5)"/> <rect x="54.5" y="54.5" width="6" height="11" rx="3" transform="rotate(-38 57.5 60)"/> <path d="M54.7 55.2 L55.6 55.9 M61.6 63.7 L63.5 65.8"/> <path d="M63.5 65.8 C66 68 67 71 67 75 M66 69.5 C69 69 72 70 75 72 M64.5 67.5 C62 70 61 73 60 77"/> <circle cx="67" cy="77" r="1.6"/><circle cx="76.5" cy="73" r="1.6"/><circle cx="59.6" cy="78.8" r="1.6"/> </svg>',
    phi: '<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"> <path d="M18 12 H66"/><path d="M21 12 V15.5 H63 V12"/> <path d="M21 15.5 C18 15.5 15 17.5 15 21 C15 24 17.5 26 20 26 C22.5 26 24 24 24 22 C24 20 22.5 19 21 19 C19.5 19 18.6 20 18.8 21.3"/> <path d="M63 15.5 C66 15.5 69 17.5 69 21 C69 24 66.5 26 64 26 C61.5 26 60 24 60 22 C60 20 61.5 19 63 19 C64.5 19 65.4 20 65.2 21.3"/> <path d="M24 22 C30 25 54 25 60 22"/> <path d="M27 26 H57"/><path d="M28 28.5 H56" stroke-width="1" opacity=".55"/> <path d="M29 29 L30 66"/><path d="M55 29 L54 66"/> <path d="M35.5 31 L36 64 M42 31 V64 M48.5 31 L48 64" stroke-width="1.05" opacity=".6"/> <path d="M27 66 H57"/><path d="M26 66 C23 66 23 70.5 26 70.5 H58 C61 70.5 61 66 58 66"/> <path d="M24 70.5 C21 70.5 21 75 24 75 H60 C63 75 63 70.5 60 70.5"/> <path d="M19 75 H65 V79 H19 Z"/> </svg>'
  };
  const SPACES = [
    { k: 'kin', name: 'Kinesiology', sum: 'How the body moves, why it breaks down and how it rebuilds. Pain, tendons, motor control and getting back to what you love.', lessons: [
      ['Pain science', 'Why pain persists after tissue heals, and how to turn the volume back down.'], ['Load and tendons', 'How tendons, bone and muscle adapt to the load you give them, and what happens when it outpaces them.'],
      ['Motor control', 'How your nervous system plans, coordinates and learns movement. Twelve chapters with labs.', 'motor-control.html'], ['Muscle and motor units', 'Length, speed, fibre types and the size principle: how force is made and graded.', 'motor-control.html#ch-mu'], ['Reflexes and rhythm', 'Spinal reflexes, central pattern generators and what keeps you on your feet when you trip.', 'motor-control.html#ch-reflex'], ['The brain and movement', 'Motor cortex, basal ganglia and cerebellum, plus Parkinson\'s, Huntington\'s and ataxia.', 'motor-control.html#ch-basal'], ['Rehab and return to sport', 'From the first days after injury to the tests that say you are ready.']] },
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
  <div class="space-body" id="sb${i}"><div><div class="lessons">${s.lessons.map(l => l[2] ? `<a class="lesson lesson-link" href="${l[2]}"><h4>${l[0]}</h4><p>${l[1]}</p><span class="go">Open</span></a>` : `<div class="lesson"><h4>${l[0]}</h4><p>${l[1]}</p></div>`).join('')}</div></div></div>
 </div>`).join('');
  $$('.space').forEach(sp => $('.space-row', sp).addEventListener('click', () => { const o = sp.getAttribute('aria-expanded') !== 'true'; sp.setAttribute('aria-expanded', o); $('.lbl', sp).textContent = o ? 'Close' : 'Open'; }));

  /* ---------- injury finder ---------- */
  const C = window.CONDITIONS, LEX = window.MTM_LEX, EX = window.EXERCISES;
  const REGION_ORDER = ['Neck & head', 'Shoulder', 'Elbow', 'Wrist & hand', 'Upper back & ribs', 'Chest & abdomen', 'Lower back', 'Hip, pelvis & thigh', 'Knee', 'Lower leg', 'Foot & ankle', 'Whole body & pain'];
  const SEV = { 1: 'Minor. Usually self-managed', 2: 'Mild. Physio helps it settle faster', 3: 'Moderate. See a physio or doctor', 4: 'Serious. Get a medical assessment soon', 5: 'Urgent. Emergency or surgical care' };
  C.forEach(c => { c.blob = (c.n + ' ' + c.a.join(' ') + ' ' + c.k.join(' ') + ' ' + c.w).toLowerCase(); c.ptSet = new Set(c.pt || []); c.spSet = new Set(c.sp || []); c.r2 = c.r2 || []; });
  const DIFF = window.MTM_DIFF;
  if (DIFF) { DIFF.prep(C); const st = document.createElement('style'); st.textContent = DIFF.css; document.head.appendChild(st); }
  const TOG = [['sudden', 'Started suddenly'], ['gradual', 'Came on gradually'], ['swelling', 'Swelling'], ['numb', 'Numbness or tingling'], ['giveway', 'Gives way or feels loose'], ['click', 'Clicking or locking'], ['night', 'Wakes me at night'], ['morning', 'Worse in the morning'], ['growth', 'Under 18']];
  const state = { regions: new Set(), tog: new Set(), ans: new Map() };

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
    for (const v of state.ans.values()) pats.add(v);
    if (state.tog.has('click')) pats.add('lock');
    let pm = 0;
    for (const p of pats) if (c.ptSet.has(p)) { const i = c.pt.indexOf(p); pm += i < 3 ? 3.6 : 2.6; }
    s += pm;
    if (c.anti) for (const p of pats) if (c.anti[p]) s -= c.anti[p];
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
    const text = raw.toLowerCase(), rd = LEX.read(DIFF ? DIFF.clean(raw) : raw);
    if (DIFF) DIFF.read(raw).forEach(p => rd.pats.add(p));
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
    const pair = has ? pairFor(top) : null;
    $('#results').innerHTML = `<p class="count">${has ? `Best matches${where}, most likely first` : `All ${top.length} conditions${where}`}</p>` + (pair ? diffBox(pair) : '') + top.map((x, i) => card(x.c, has ? Math.max(8, Math.round(x.s / max * 100)) : null, i === 0 && has)).join('');
    bindCards($('#results'));
    $$('#results .diff .chip').forEach(b => b.addEventListener('click', () => { const k = b.dataset.dq; if (state.ans.get(k) === b.dataset.tok) state.ans.delete(k); else state.ans.set(k, b.dataset.tok); run(true); }));
    if (has && !R.size && window.__pickBody) { window.__pickBody.highlight([top[0].c.r]); const lb = $('#pickLabel'); lb.dataset.cur = 'Best match: ' + top[0].c.r; lb.textContent = lb.dataset.cur; }
    if (!silent) $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // look-alike pairs: when both show up near the top, ask the questions that separate them
  function pairFor(top) {
    if (!DIFF) return null;
    const m = top[0].s, ids = top.slice(0, 5).filter(x => x.s >= m * .5).map(x => x.c.id), near = top.slice(0, 6).map(x => x.c.id);
    const asked = p => [...state.ans.keys()].some(k => k.startsWith(p.a + '|' + p.b + '#'));
    const fit = DIFF.PAIRS.filter(p => (ids.includes(p.a) && ids.includes(p.b)) || (asked(p) && (near.includes(p.a) || near.includes(p.b))));
    fit.sort((x, y) => (asked(y) - asked(x)) || ([y.a, y.b].includes(ids[0]) - [x.a, x.b].includes(ids[0])));
    return fit[0] || null;
  }
  function diffBox(p) {
    const key = p.a + '|' + p.b, nm = id => { const c = C.find(c => c.id === id); return c ? c.n.replace(/\s*\(.*?\)/g, '') : id; };
    return `<section class="diff"><h3>${esc(p.title)}</h3><p>${esc(p.intro)} Tap what fits and the list re-sorts.</p>` +
      p.qs.map((q, qi) => `<div class="diff-q"><p>${esc(q[0])}</p><div class="diff-opts">${q[1].map(o => `<button type="button" class="chip" data-dq="${key}#${qi}" data-tok="${o[1]}" aria-pressed="${state.ans.get(key + '#' + qi) === o[1]}">${esc(o[0])}</button>`).join('')}</div></div>`).join('') +
      `<details><summary>How they differ</summary><table><thead><tr><th></th><th>${esc(nm(p.a))}</th><th>${esc(nm(p.b))}</th></tr></thead><tbody>${p.rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></details>` +
      `<p class="diff-note">${p.note ? esc(p.note) + ' ' : ''}Only an in-person assessment can confirm which it is${p.a === 'acl-tear' && p.b === 'meniscus-tear' ? ', and the two are often injured together' : ''}.</p></section>`;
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
   ${pct !== null ? `<div class="match" title="How closely it matches what you wrote">${pct === 100 ? 'Top match' : pct + '%'}<i><b style="width:${pct}%"></b></i></div>` : ''}</button>
   <div class="res-body"><div><div class="detail">
     <div><h4>What it is</h4><p>${esc(c.w)}</p></div>
     <div><h4>Why it happens</h4><p>${esc(c.y)}</p></div>
     <div><h4>Typical signs</h4><ul>${c.s.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div><h4>How serious is it?</h4><div class="sev sev-${c.l}"><div class="sev-scale">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= c.l ? 'on' : ''}"></span>`).join('')}</div><b>${SEV[c.l]}</b></div>
       <h4 style="margin-top:16px">Recovery time</h4><p>${esc(c.t)}</p></div>
     <div class="full"><h4>How it's fixed</h4><ol>${c.f.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
     ${exs ? `<div class="full"><h4>Exercises that could help</h4><p class="ex-note">Start easy. Mild discomfort up to about 3 out of 10 that settles by the next morning is usually fine; sharp or worsening pain means ease off.</p><ul class="ex-grid">${exs}</ul></div>` : ''}
     ${(window.REGION_INFO || {})[c.r] ? `<div><h4>Ready to go back when</h4><ul>${window.REGION_INFO[c.r].back.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Keep it from coming back</h4><ul>${window.REGION_INFO[c.r].keep.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
     <div><h4>Does it need surgery?</h4><p>${esc(c.surg)}</p></div>
     <div class="rf"><h4>Red flags: get checked if</h4><ul>${c.rf.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="full refs"><h4>What the research says</h4>${refs ? `<p>The guidance above is based on reviews and guidelines like these. Open any of them on PubMed:</p><ul style="list-style:none;padding:0">${refs}</ul>` : ''}
       <p style="margin:6px 0 0"><a href="https://pubmed.ncbi.nlm.nih.gov/?term=${pq}&filter=pubt.systematicreview&filter=pubt.guideline" target="_blank" rel="noopener">See all reviews and guidelines on PubMed</a></p></div>
     <div class="full rehab-cta"><div><h4>Want a rehab plan built for you?</h4><p>Work with Master the Machine on your ${esc(c.n.replace(/\s*\(.*?\)/g, '').toLowerCase())}: a program built around your body, weekly check-ins and form review, for US$149 a month.</p></div>
       <div class="rehab-btns"><a class="btn" href="plans.html?injury=${encodeURIComponent(c.id)}#rehab">Connect with us for better rehab</a><a class="btn ghost" href="free-plan.html?injury=${encodeURIComponent(c.id)}">Free 2-week plan</a></div></div>
   </div></div></div></div>`;
  }
  function bindCards(root) { $$('.res', root).forEach(r => $('.res-head', r).onclick = () => r.setAttribute('aria-expanded', r.getAttribute('aria-expanded') !== 'true')); }
  $('#askForm').addEventListener('submit', e => { e.preventDefault(); run(); });
  $('#clearAsk').addEventListener('click', () => { $('#askText').value = ''; state.tog.clear(); state.ans.clear(); state.regions.clear(); $$('#toggles .chip').forEach(b => b.setAttribute('aria-pressed', 'false')); syncRegions(true); $('#results').innerHTML = ''; $('#redAlert').classList.remove('show'); });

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
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  $('#sysHint').textContent = TOUCH ? 'Drag sideways to turn. Tap a structure.' : 'Drag to turn. Scroll to zoom. Tap a structure.';
  function sysTabs() {
    $$('.sys-mode button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === sx.mode));
    const list = sx.mode === 'system' ? SYS : AREG;
    $('#sysList').innerHTML = list.map(s => `<button type="button" data-id="${s.id}" aria-pressed="false"><i style="background:${s.color || 'var(--pist)'}"></i><span><b>${esc(s.title)}</b><small>${esc(s.desc)}</small></span></button>`).join('');
    $$('#sysList button').forEach(b => b.onclick = () => pickGroup(b.dataset.id));
  }
  async function pickGroup(id) {
    const list = sx.mode === 'system' ? SYS : AREG; const g = list.find(x => x.id === id); sx.cur = g; sx.item = null;
    if (window.__closeMicro) window.__closeMicro();
    $$('#sysList button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    const body = window.__sysBody;
    if (sx.mode === 'system') { body && await body.setSystem({ id: g.id, st: g.st, ghostSkeleton: !['skeletal', 'muscular', 'integumentary'].includes(g.id) }); body && body.focusItem(null, 'full'); }
    else { body && await body.setSystem({ id: 'region-' + g.id, st: REG_STRUCT[g.id] || ['skeleton'], ghostSkeleton: true }); body && body.focusItem(null, g.id === 'arm' ? 'arm' : g.id); }
    $('#sysInfo').innerHTML = `<p class="kicker">${sx.mode === 'system' ? 'Body system' : 'Body region'}</p><h3>${esc(g.title)}</h3><p class="muted">${esc(g.desc)}. Tap a part to see what it does and why it matters.</p>
      <div class="sys-items">${g.items.map(i => `<button type="button" data-i="${i}">${esc(IT[i].name)}</button>`).join('')}</div><div id="sysItem"></div>`;
    $$('#sysInfo .sys-items button').forEach(b => b.onclick = () => pickItem(b.dataset.i));
  }
  function pickItem(i) {
    const it = IT[i]; sx.item = i;
    $$('#sysInfo .sys-items button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === i));
    window.__sysBody && window.__sysBody.focusItem(it.st.includes('body') ? null : it.st, it.focus);
    const MICRO = ['alveoli', 'pleura', 'nephrons', 'capillaries', 'bone-tissue', 'skeletal-muscle', 'cardiac-muscle', 'smooth-muscle', 'fascia', 'epidermis', 'dermis', 'hypodermis', 'hair-follicles', 'skin-glands', 'blood', 'white-blood-cells', 'joints', 'cartilage', 'tendons-ligaments'];
    const micro = MICRO.includes(i), openZoom = () => import(new URL('assets/js/micro3d.js', document.baseURI).href).then(m => m.openMicro($('.sys-stage'), i, it.name)).catch(() => {});
    if (micro) openZoom(); else if (window.__closeMicro) window.__closeMicro();
    const deep = (micro ? `<button class="link" type="button" id="sysZoom">See it up close</button> ` : '') + (AD && AD[i] ? `<button class="link" type="button" id="sysDeep">Read the full page</button>` : '');
    $('#sysItem').innerHTML = `<div class="sys-card"><h4>${esc(it.name)}</h4><dl><dt>What it is</dt><dd>${esc(it.what)}</dd><dt>What it does</dt><dd>${esc(it.does)}</dd><dt>Why it matters for you</dt><dd>${esc(it.matters)}</dd></dl><p class="fact">${esc(it.fact)}</p>${deep}</div>`;
    const d = $('#sysDeep'); if (d) d.onclick = () => openAnat(i); const z = $('#sysZoom'); if (z) z.onclick = openZoom;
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
