// The atom at the end of the river works differently from the river itself:
// pick a field, then swipe up and down to glide from person to person, left and right to change field.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

export function createExplorer({ st, hintEl, people, FIELDS, CONCEPTS, lanterns, atomCenter, hubPos, select, esc, onBack, groundAt }) {
  const ORDER = ['k', 'p', 'f'], byField = { k: [], p: [], f: [] };
  for (const p of people) { const f = ORDER.reduce((a, b) => (p.w[b] > p.w[a] ? b : a), 'k'); byField[f].push(p); }
  const ex = { f: null, i: -1, hi: 0, on: false, acc: 0, cool: 0 };

  function render() {
    if (!ex.f) {
      hintEl.innerHTML = `<p><b>Everything, connected.</b><span class="rv-fly">Pick a field to step inside it, then swipe up and down to meet its people.</span></p>
        <div class="rv-ex-fields">${ORDER.map((f, k) => `<button type="button" data-ex="${f}" class="${k === ex.hi ? 'on' : ''}" style="--c:${FIELDS[f].color}">${esc(FIELDS[f].name)}</button>`).join('')}</div>
        <button type="button" class="btn ghost" data-back-river>Back to the river</button>`;
    } else {
      const list = byField[ex.f], F = FIELDS[ex.f];
      if (ex.i < 0) {
        hintEl.innerHTML = `<div class="rv-ex-card"><p class="rv-ex-k" style="color:${F.color}">${esc(F.name)} · ${list.length} people</p><h4>${esc(F.line)}</h4>
          <p class="rv-ex-help">Swipe up to meet them one by one, oldest first. Swipe sideways for another field.</p><span class="rv-ex-cue" aria-hidden="true">↑ swipe</span>
          <div class="rv-ex-nav"><button type="button" data-next>Start</button><button type="button" data-ov>All fields</button><button type="button" data-back-river>River</button></div></div>`;
      } else {
        const p = list[ex.i], c = CONCEPTS[p.id] || [p.idea, p.bridge];
        hintEl.innerHTML = `<div class="rv-ex-card"><p class="rv-ex-k" style="color:${F.color}">${esc(F.name)} · ${ex.i + 1} of ${list.length}</p>
          <h4>${esc(p.name)} <span>${esc(p.years)}</span></h4><p class="rv-ex-c"><b>${esc(c[0])}.</b> ${esc(c[1])}</p>
          <div class="rv-ex-nav"><button type="button" data-prev aria-label="Previous person">↑</button><button type="button" data-next aria-label="Next person">↓</button><button type="button" data-more>Read more</button><button type="button" data-ov>All fields</button></div></div>`;
      }
    }
    hintEl.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => enter(b.dataset.ex));
    const q = s => hintEl.querySelector(s);
    if (q('[data-next]')) q('[data-next]').onclick = () => step(1);
    if (q('[data-prev]')) q('[data-prev]').onclick = () => step(-1);
    if (q('[data-ov]')) q('[data-ov]').onclick = overview;
    if (q('[data-more]')) q('[data-more]').onclick = () => select(byField[ex.f][ex.i].id);
    hintEl.querySelectorAll('[data-back-river]').forEach(b => b.onclick = () => { reset(); onBack(); });
  }
  function current() { return ex.f && ex.i >= 0 ? byField[ex.f][ex.i].id : null; }
  function enter(f, i = -1) { ex.on = true; ex.f = f; ex.hi = ORDER.indexOf(f); ex.i = i; st.focus = current(); render(); }
  function overview() { ex.f = null; ex.i = -1; st.focus = null; render(); }
  function reset() { ex.f = null; ex.i = -1; ex.on = false; st.focus = null; }
  function step(d) { if (!ex.f) { enter(ORDER[ex.hi]); return; } const n = byField[ex.f].length; ex.i = Math.max(-1, Math.min(n - 1, ex.i + d)); st.focus = current(); render(); }
  function field(d) { const k = (ORDER.indexOf(ex.f || ORDER[ex.hi]) + d + 3) % 3; if (!ex.f) { ex.hi = k; render(); return; } enter(ORDER[k], 0); }
  function goTo(id) { for (const f of ORDER) { const i = byField[f].findIndex(p => p.id === id); if (i >= 0) { enter(f, i); return true; } } return false; }
  function swipe(dx, dy) { if (Math.abs(dy) > Math.abs(dx)) { if (dy < -30) step(1); else if (dy > 30) step(-1); } else if (Math.abs(dx) > 40) field(dx < 0 ? 1 : -1); }
  function wheel(d) { if (ex.cool > 0) return; ex.acc += d; if (Math.abs(ex.acc) > 26) { step(ex.acc > 0 ? 1 : -1); ex.acc = 0; ex.cool = .45; } }
  const tmp = new THREE.Vector3(), out = new THREE.Vector3();
  function camera(dt, cam, look) { // returns true when the explorer is steering the camera
    ex.cool -= dt;
    if (!ex.on || !ex.f) return false;
    const C0 = atomCenter(), id = current(), target = id ? lanterns[id].pos : hubPos(ex.f);
    out.copy(target).sub(C0).setY(0); if (out.lengthSq() < .5) out.set(0, 0, 1); out.normalize(); if (st.adir) out.multiplyScalar(.45).add(st.adir).normalize();   // always look from the open lake side, never from behind the hills
    const dist = id ? 11 : 17, want = tmp.copy(target).addScaledVector(out, dist).add(new THREE.Vector3(0, id ? 2.4 : 4.5, 0));
    if (groundAt) { const gl = groundAt(want); if (gl > .3) want.y = Math.max(want.y, gl + 12); } cam.position.copy(want); look.copy(target).add(new THREE.Vector3(0, id ? -2.6 : -4, 0)); return true; }   // aim a little low so the person sits above the card
  render();
  return { enter, overview, reset, swipe, wheel, goTo, camera, render, get active() { return ex.on && !!ex.f; } };
}
