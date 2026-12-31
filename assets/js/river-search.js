// The Atom of knowledge: type a person or a concept and it finds them, explains the idea and shows who it connects.
export function initSearch({ root, input, people, IDEAS, CONCEPTS, FIELDS, go, esc }) {
  const box = document.createElement('div'); box.className = 'rv-ak'; box.hidden = true;
  input.closest('.rv-tools').appendChild(box);
  const TAGS = { seneca: 'stoic stoicism', epictetus: 'stoic stoicism', marcus: 'stoic stoicism', beck: 'cbt', ellis: 'cbt stoic', kabatzinn: 'mindfulness meditation', thichnhathanh: 'mindfulness meditation buddhism', buddha: 'buddhism mindfulness meditation', moseley: 'pain neuroscience', melzackwall: 'pain', pilates: 'core exercise', feldenkrais: 'movement', alexander: 'posture', sherrington: 'proprioception reflex', cannon: 'stress', selye: 'stress', sapolsky: 'stress', freud: 'psychoanalysis', jung: 'psychoanalysis archetypes', camus: 'existentialism', sartre: 'existentialism', beauvoir: 'existentialism feminism', kierkegaard: 'existentialism' };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const items = [
    ...people.map(p => ({ t: 'person', id: p.id, name: p.name, sub: (CONCEPTS[p.id] || [''])[0], hay: norm(p.name + ' ' + (CONCEPTS[p.id] || []).join(' ') + ' ' + p.idea + (TAGS[p.id] ? ' ' + TAGS[p.id] : '')) })),
    ...IDEAS.map(i => ({ t: 'idea', id: i.id, name: i.name, sub: i.fields.map(f => FIELDS[f].name).join(' · '), hay: norm(i.name + ' ' + i.k + ' ' + i.p + ' ' + i.f) })),
    ...people.filter(p => CONCEPTS[p.id]).map(p => ({ t: 'concept', id: p.id, name: CONCEPTS[p.id][0], sub: p.name, hay: norm(CONCEPTS[p.id][0]) })),
  ];
  const intro = () => `<p class="rv-ak-h">The Atom of knowledge</p><p class="rv-ak-p">Type a person or a concept and the atom finds it, explains it and shows who it connects to.</p>
    <div class="rv-ak-chips">${['Stoicism', 'Pain', 'Flow', 'Habit', 'Jung', 'The unconscious', 'Stress', 'Meaning'].map(w => `<button type="button" data-q="${w}">${w}</button>`).join('')}</div>`;
  function list(q) {
    const n = norm(q);
    const score = it => { const nm = norm(it.name); return nm.startsWith(n) ? 0 : nm.includes(n) ? 1 : it.hay.includes(n) ? 2 : 9; };
    const res = items.map(it => [score(it), it]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || (a[1].t === 'person' ? -1 : 1)).slice(0, 8).map(x => x[1]);
    if (!res.length) return `<p class="rv-ak-p">Nothing matches “${esc(q)}” yet. Try a name like Galen, or an idea like pain, habit or meaning.</p>`;
    return `<ul class="rv-ak-list">${res.map(it => `<li><button type="button" data-t="${it.t}" data-id="${it.id}"><b>${esc(it.name)}</b><span>${it.t === 'person' ? 'Person · ' : it.t === 'idea' ? 'Concept · ' : 'Concept by '}${esc(it.sub)}</span></button></li>`).join('')}</ul>`;
  }
  function concept(t, id) {
    if (t === 'idea') { const i = IDEAS.find(x => x.id === id), who = people.filter(p => (p.ideas || []).includes(id));
      return `<p class="rv-ak-h">${esc(i.name)}</p>${i.fields.map(f => `<p class="rv-ak-p"><b style="color:${FIELDS[f].color}">${esc(FIELDS[f].name)}.</b> ${esc(i[f])}</p>`).join('')}
        <p class="rv-ak-k">Who it connects</p><div class="rv-ak-chips">${who.map(p => `<button type="button" data-go="${p.id}">${esc(p.name)}</button>`).join('')}</div>`; }
    const p = people.find(x => x.id === id), c = CONCEPTS[id], linked = people.filter(x => (p.links || []).includes(x.id) || (x.links || []).includes(id));
    return `<p class="rv-ak-h">${esc(c[0])}</p><p class="rv-ak-p">${esc(c[1])}</p><p class="rv-ak-k">From ${esc(p.name)}, ${esc(p.years)}</p>
      <div class="rv-ak-chips"><button type="button" data-go="${p.id}" class="on">Meet ${esc(p.name.split(' (')[0])}</button>${linked.slice(0, 6).map(x => `<button type="button" data-go="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
  }
  function show(html) { box.innerHTML = html; box.hidden = false; root.classList.add('ak-open');
    box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { input.value = b.dataset.q; show(list(b.dataset.q)); });
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => b.dataset.t === 'person' ? pick(b.dataset.id) : show(concept(b.dataset.t, b.dataset.id)));
    box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => pick(b.dataset.go)); }
  function close() { box.hidden = true; root.classList.remove('ak-open'); }
  function pick(id) { close(); input.value = ''; input.blur(); go(id); }
  input.addEventListener('focus', () => show(input.value.trim() ? list(input.value.trim()) : intro()));
  input.addEventListener('input', () => show(input.value.trim() ? list(input.value.trim()) : intro()));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = box.querySelector('[data-t]'); if (b) b.click(); } if (e.key === 'Escape') { close(); input.blur(); } });
  document.addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && e.target !== input) close(); });
}
