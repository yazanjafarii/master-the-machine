// Six ways to show the Trilogy. Each builder gets a Stage and a panel element.
import { THREE, T, COL, byId, ideaById, esc, top, mix, year, rng, sprite, stars, Stage, personCard } from './stage.js';
import { loadBody } from '../body3d.js';

const P = T.people;
function wirePanel(panel, select) { panel.querySelectorAll('[data-go]').forEach(b => b.onclick = () => select(b.dataset.go)); }
function pulseSys(group, n = 40) {
  const arr = []; for (let i = 0; i < n; i++) { const s = sprite(0xffffff, .35, true, 0); group.add(s); arr.push({ s, c: null, t: 1, v: .3 }); } return arr;
}
function holoMat(k = 1) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f }, k: { value: k } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vY=position.y; gl_Position=projectionMatrix*mv; }',
    fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){ float f=pow(1.-abs(dot(vN,vV)),2.); float h=clamp(vY/1.78,0.,1.); vec3 col=mix(h<.5?mix(a,c,h*2.):mix(c,b,(h-.5)*2.),vec3(1.),.2);
      float scan=smoothstep(0.,.02,abs(fract(vY*14.-t*.6)-.5)-.44); gl_FragColor=vec4(col*(f*1.6+.06+scan*.25)*k,1.); }` });
}
function curveLine(curve, color, op, n = 24) {
  const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(n));
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
}

/* 1 ─ The body is the map */
export function bodyMap(root, panel) {
  const st = new Stage(root, { view: { d: 24, t: new THREE.Vector3(0, 6.4, 0), pitch: .05, maxD: 40, minD: 4 }, autoSpin: .05 });
  stars(st.scene, 1200); const S = 7, g = new THREE.Group(); st.scene.add(g);
  const mat = holoMat(.9);
  loadBody().then(b => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', b.geo.getAttribute('position')); geo.setAttribute('normal', b.geo.getAttribute('normal')); geo.setIndex(b.geo.getIndex()); const m = new THREE.Mesh(geo, mat); m.scale.setScalar(S); g.add(m); });
  const v = (x, y, z) => new THREE.Vector3(x * S, y * S, z * S);
  const head = v(0, 1.66, .06), heart = v(.04, 1.3, .06), spine = y => new THREE.Vector3(0, y, -.02 * S);
  const kin = [v(.19, 1.4, 0), v(-.19, 1.4, 0), v(.36, 1.22, .02), v(-.36, 1.22, .02), v(.5, 1.08, .2), v(-.5, 1.08, .2), v(.12, .93, 0), v(-.12, .93, 0), v(.16, .52, .03), v(-.16, .52, .03), v(.2, .1, .03), v(-.2, .1, .03), v(0, 1.05, -.04)];
  const nodes = {};
  for (const p of P) {
    const r = rng(p.id), s = p.w.k + p.w.p + p.w.f, ka = kin[Math.floor(r() * kin.length)];
    const pos = new THREE.Vector3().addScaledVector(ka, p.w.k / s).addScaledVector(head, p.w.p / s).addScaledVector(heart, p.w.f / s);
    pos.add(new THREE.Vector3((r() - .5) * .5, (r() - .5) * .5, (r() - .5) * .4));
    const col = mix(p.w).lerp(new THREE.Color('#fff'), .25), halo = sprite(col, .9, false, .8), core = sprite(col, .35, true);
    halo.position.copy(pos); core.position.copy(pos); g.add(halo, core);
    nodes[p.id] = st.addNode({ id: p.id, name: p.name, pos, color: col, halo, core });
  }
  for (const [lab, p, c] of [['Mind', head.clone().add(new THREE.Vector3(0, 1.4, 0)), COL.p], ['Meaning', heart.clone().add(new THREE.Vector3(2.4, .6, 0)), COL.f], ['Movement', v(.24, .55, 0).add(new THREE.Vector3(1.6, 0, 0)), COL.k]])
    st.addNode({ id: 'z-' + lab, name: lab, pos: p, color: c, kind: 'zone', always: true });
  const links = []; const lg = new THREE.Group(); g.add(lg);
  for (const p of P) for (const l of p.links) if (nodes[l] && p.id < l) {
    const a = nodes[p.id].pos, b = nodes[l].pos, m = spine((a.y + b.y) / 2);
    const c = new THREE.QuadraticBezierCurve3(a, m, b), line = curveLine(c, mix(p.w), .22); lg.add(line); links.push({ a: p.id, b: l, c, line });
  }
  const pulses = pulseSys(g, 50);
  function select(id) {
    const n = nodes[id]; st.sel = n || null;
    for (const k in nodes) { const m = nodes[k], on = !n || k === id || byId[id].links.includes(k) || byId[k].links.includes(id); m.lit = n && on && k !== id; m.halo.material.opacity = on ? .85 : .12; m.core.material.opacity = on ? 1 : .2; }
    for (const L of links) L.line.material.opacity = !n ? .22 : (L.a === id || L.b === id) ? .9 : .04;
    if (n) { st.flyTo(n.pos, 9); panel.innerHTML = personCard(byId[id]); wirePanel(panel, select); } else { st.flyTo(new THREE.Vector3(0, 6.4, 0), 24); panel.innerHTML = intro(); }
  }
  const intro = () => `<p class="lab-k">Version 1</p><h3>The body is the map.</h3><p>Every thinker lives inside the machine. Psychology sits in the head, philosophy in the chest, kinesiology in the joints and limbs. Lines run through the spine like nerves. Tap anyone to light up who they connect to.</p>`;
  panel.innerHTML = intro();
  st.onPick = n => select(n && byId[n.id] ? n.id : null);
  st.onFrame = (t, dt) => {
    mat.uniforms.t.value = t;
    for (const q of pulses) {
      if (q.t >= 1) { const pool = st.sel ? links.filter(L => L.a === st.sel.id || L.b === st.sel.id) : links; q.c = pool[Math.floor(Math.random() * pool.length)]; q.t = 0; q.v = .25 + Math.random() * .3; }
      if (!q.c) continue; q.t += dt * q.v; q.s.position.copy(q.c.c.getPoint(Math.min(1, q.t))); q.s.material.opacity = Math.sin(Math.PI * Math.min(1, q.t)) * (st.sel ? 1 : .6);
    }
  };
  return { stage: st, select };
}

/* 2 ─ The timeline river */
export function river(root, panel) {
  const X = y => { const a = [[-600, -44], [-100, -30], [800, -20], [1500, -6], [1900, 12], [2030, 44]]; for (let i = 0; i < a.length - 1; i++) if (y <= a[i + 1][0]) return a[i][1] + (y - a[i][0]) / (a[i + 1][0] - a[i][0]) * (a[i + 1][1] - a[i][1]); return 44; };
  const st = new Stage(root, { view: { d: 26, t: new THREE.Vector3(-30, 0, 0), pitch: .55, yaw: .18, maxD: 50, minD: 6, pitchMin: .1, pitchMax: 1.2 }, autoSpin: 0, fog: .018 });
  st.pan = (dx, dy) => { st.goal.t.x = Math.max(-46, Math.min(46, st.goal.t.x - dx * .06 * st.view.d / 26)); st.view.pitch = Math.max(.1, Math.min(1.2, st.view.pitch + dy * .003)); };
  stars(st.scene, 1400);
  const BASE = { k: -6, p: 0, f: 6 }, braid = [X(1000), X(1890), X(1990)];
  const zAt = (f, x, t = 0) => { let b = BASE[f]; for (const c of braid) b *= 1 - .75 * Math.exp(-(((x - c) / 3.2) ** 2)); return b + Math.sin(x * .16 + BASE[f] + t * .6) * .9; };
  const streams = {};
  for (const f of ['k', 'p', 'f']) {
    const pts = []; for (let x = -48; x <= 48; x += 1) pts.push(new THREE.Vector3(x, 0, zAt(f, x)));
    const c = new THREE.CatmullRomCurve3(pts);
    const core = new THREE.Mesh(new THREE.TubeGeometry(c, 300, .16, 8), new THREE.MeshBasicMaterial({ color: COL[f], transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(c, 300, 1.1, 10), new THREE.MeshBasicMaterial({ color: COL[f], transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false }));
    st.scene.add(core, glow); streams[f] = { c };
    st.addNode({ id: 's-' + f, name: T.FIELDS[f].name, pos: new THREE.Vector3(-47, .6, zAt(f, -47)), color: COL[f], kind: 'zone', always: true });
  }
  for (const [lab, y] of [['500 BC', -500], ['AD 1', 0], ['800', 800], ['1200', 1200], ['1600', 1600], ['1800', 1800], ['1900', 1900], ['1950', 1950], ['2000', 2000]]) {
    st.addNode({ id: 'e' + y, name: lab, pos: new THREE.Vector3(X(y), -.4, 10), kind: 'era', always: true });
    const tick = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X(y), -.3, -9), new THREE.Vector3(X(y), -.3, 9)]), new THREE.LineBasicMaterial({ color: '#33456B', transparent: true, opacity: .5 }));
    st.scene.add(tick);
  }
  const nodes = {}, flow = [];
  const sorted = P.slice().sort((a, b) => year(a) - year(b));
  sorted.forEach((p, i) => {
    const r = rng(p.id), x = X(year(p)) + (r() - .5) * .8, s = p.w.k + p.w.p + p.w.f;
    const z = (zAt('k', x) * p.w.k + zAt('p', x) * p.w.p + zAt('f', x) * p.w.f) / s + (r() - .5) * 1.2, y = .9 + (i % 3) * .55;
    const pos = new THREE.Vector3(x, y, z), col = mix(p.w).lerp(new THREE.Color('#fff'), .25);
    const halo = sprite(col, 1.1, false, .8), core = sprite(col, .4, true); halo.position.copy(pos); core.position.copy(pos); st.scene.add(halo, core);
    const stem = new THREE.Line(new THREE.BufferGeometry().setFromPoints([pos, new THREE.Vector3(x, 0, z)]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .35 })); st.scene.add(stem);
    nodes[p.id] = st.addNode({ id: p.id, name: p.name, pos, color: col, halo, core, always: false });
  });
  const arcs = [];
  for (const p of P) for (const l of p.links) if (nodes[l] && p.id < l) {
    const a = nodes[p.id].pos, b = nodes[l].pos, m = a.clone().add(b).multiplyScalar(.5); m.y += 1 + a.distanceTo(b) * .25;
    const c = new THREE.QuadraticBezierCurve3(a, m, b), line = curveLine(c, '#F2E9C9', .12); st.scene.add(line); arcs.push({ a: p.id, b: l, line });
  }
  for (let i = 0; i < 90; i++) { const f = ['k', 'p', 'f'][i % 3], s = sprite(COL[f], .3, true, .8); st.scene.add(s); flow.push({ s, f, x: -48 + Math.random() * 96, v: 2 + Math.random() * 3 }); }
  function select(id) {
    const n = nodes[id]; st.sel = n || null;
    for (const k in nodes) { const m = nodes[k], on = !n || k === id || byId[id].links.includes(k) || byId[k].links.includes(id); m.lit = n && on; m.halo.material.opacity = on ? .85 : .15; }
    for (const A of arcs) A.line.material.opacity = !n ? .12 : (A.a === id || A.b === id) ? .9 : .03;
    if (n) { st.goal.t.set(n.pos.x, 0, 0); st.goal.d = 16; panel.innerHTML = personCard(byId[id]); wirePanel(panel, select); } else panel.innerHTML = intro();
  }
  const intro = () => `<p class="lab-k">Version 2</p><h3>The timeline river.</h3><p>Three streams flow from 500 BC to today: kinesiology, psychology and philosophy. Each thinker floats where they lived in time, pulled toward the fields they belong to. Where the streams braid together, the fields met: the Islamic Golden Age, the birth of psychology, and modern pain and stress science. Drag sideways to travel through time.</p>`;
  panel.innerHTML = intro(); st.onPick = n => select(n && byId[n.id] ? n.id : null);
  st.onFrame = (t, dt) => {
    for (const q of flow) { q.x += q.v * dt; if (q.x > 48) q.x = -48; q.s.position.set(q.x, .02, zAt(q.f, q.x)); }
    for (const k in nodes) nodes[k].lit = st.sel ? nodes[k].lit : Math.abs(nodes[k].pos.x - st.view.t.x) < 7 * st.view.d / 26;
  };
  return { stage: st, select };
}

/* 3 ─ The tree of knowledge */
export function tree(root, panel) {
  const st = new Stage(root, { view: { d: 36, t: new THREE.Vector3(0, 9, 0), pitch: .12, maxD: 60, minD: 6 }, autoSpin: .06 });
  stars(st.scene, 1200);
  const H = y => { const a = [[-600, .5], [500, 5.5], [1500, 8.5], [1900, 13], [2030, 19]]; for (let i = 0; i < a.length - 1; i++) if (y <= a[i + 1][0]) return a[i][1] + (y - a[i][0]) / (a[i + 1][0] - a[i][0]) * (a[i + 1][1] - a[i][1]); return 19; };
  const g = new THREE.Group(); st.scene.add(g);
  const bark = new THREE.MeshStandardMaterial({ color: '#2A2238', roughness: .7, metalness: .1, emissive: '#1a1430' });
  g.add(new THREE.HemisphereLight('#bcd0ff', '#1b1328', 1.2)); const dl = new THREE.DirectionalLight('#fff', 1.6); dl.position.set(5, 10, 8); g.add(dl);
  const trunk = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -1.5, 0), new THREE.Vector3(.2, 2, 0), new THREE.Vector3(-.15, 5, .1), new THREE.Vector3(0, 7, 0)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(trunk, 60, .75, 14), bark));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3, c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -.8, 0), new THREE.Vector3(Math.cos(a) * 2, -2, Math.sin(a) * 2), new THREE.Vector3(Math.cos(a) * 4.5, -3.2, Math.sin(a) * 4.5)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .28, 8), bark)); }
  const BR = {}, END = { k: new THREE.Vector3(-8.5, 18, 2.5), p: new THREE.Vector3(.5, 20, -3.5), f: new THREE.Vector3(8, 18, 2.5) };
  for (const f of ['k', 'p', 'f']) {
    const e = END[f], c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 6.6, 0), new THREE.Vector3(e.x * .3, 9.5, e.z * .3), new THREE.Vector3(e.x * .7, 14, e.z * .7), e]);
    BR[f] = c; const m = bark.clone(); m.emissive = COL[f].clone().multiplyScalar(.18);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 80, .5, 12, false), m));
    st.addNode({ id: 'b-' + f, name: T.FIELDS[f].name, pos: e.clone().add(new THREE.Vector3(0, 1.4, 0)), color: COL[f], kind: 'zone', always: true });
  }
  const hOf = c => { const pts = c.getPoints(100); return y => { let best = pts[0], bd = 1e9; for (const p of pts) { const d = Math.abs(p.y - y); if (d < bd) { bd = d; best = p; } } return best.clone(); }; };
  const at = { k: hOf(BR.k), p: hOf(BR.p), f: hOf(BR.f) };
  const nodes = {}, twigMat = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: .5 });
  for (const p of P) {
    const r = rng(p.id), h = H(year(p)), f = top(p), s = p.w.k + p.w.p + p.w.f; let base, pos;
    if (h < 6.6) { const a = { k: 3.6, p: 0, f: 2.2 }[f] + (r() - .5) * 2.2; base = new THREE.Vector3(Math.cos(a) * .7, h, Math.sin(a) * .7); pos = new THREE.Vector3(Math.cos(a) * (2.2 + r()), h + r() * .6, Math.sin(a) * (2.2 + r())); }
    else {
      base = at[f](h); const pull = new THREE.Vector3(); for (const o of ['k', 'p', 'f']) if (o !== f) pull.addScaledVector(at[o](h).sub(base), p.w[o] / s * .45);
      pos = base.clone().add(pull).add(new THREE.Vector3((r() - .5) * 2.4, .6 + r() * 1.2, (r() - .5) * 2.4));
    }
    const col = mix(p.w).lerp(new THREE.Color('#fff'), .2);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([base, base.clone().lerp(pos, .5).add(new THREE.Vector3(0, .3, 0)), pos]), twigMat(col)));
    const halo = sprite(col, 1.1, false, .85), core = sprite(col, .42, true); halo.position.copy(pos); core.position.copy(pos); g.add(halo, core);
    nodes[p.id] = st.addNode({ id: p.id, name: p.name, pos, color: col, halo, core });
  }
  st.addNode({ id: 'roots', name: 'The ancients are the roots', pos: new THREE.Vector3(0, -2.6, 4.5), kind: 'era', always: true });
  const vines = [];
  T.ideas.filter(i => i.fields.length === 3).slice(0, 7).forEach((it, i) => {
    const h = 9 + i * 1.3, a = at.k(h), b = at.p(h + .4), c = at.f(h);
    const curve = new THREE.CatmullRomCurve3([a, b.clone().add(new THREE.Vector3(0, .8, 1.2)), c]);
    const line = curveLine(curve, '#F2E9C9', .35, 40); g.add(line); vines.push(line);
    st.addNode({ id: 'v-' + it.id, name: it.name, pos: curve.getPoint(.5), kind: 'idea', color: new THREE.Color('#F2E9C9'), always: i % 2 === 0 });
  });
  function select(id) {
    const n = nodes[id]; st.sel = n || null;
    for (const k in nodes) { const m = nodes[k], on = !n || k === id || byId[id].links.includes(k) || byId[k].links.includes(id); m.lit = n && on; m.halo.material.opacity = on ? .85 : .15; }
    if (n) { st.flyTo(n.pos, 12); panel.innerHTML = personCard(byId[id]); wirePanel(panel, select); } else { st.flyTo(new THREE.Vector3(0, 9, 0), 36); panel.innerHTML = intro(); }
  }
  const intro = () => `<p class="lab-k">Version 3</p><h3>The tree of knowledge.</h3><p>The ancients are the roots and trunk: Hippocrates, Aristotle, the Stoics. Around the year 1500 the trunk splits into three branches, one per field, and the higher you go the closer to today. Thinkers who cross fields lean toward the other branches, and golden vines show the ideas all three share.</p>`;
  panel.innerHTML = intro(); st.onPick = n => select(n && byId[n.id] ? n.id : null);
  st.onFrame = t => { g.rotation.z = Math.sin(t * .4) * .012; };
  return { stage: st, select };
}

/* 4 ─ The machine room: three gears driven by you */
function gearShape(N, r, depthT = .55) {
  const sh = new THREE.Shape(), step = Math.PI * 2 / N;
  for (let i = 0; i < N; i++) {
    const a = i * step, pts = [[a - step * .5, r - depthT * .5], [a - step * .25, r - depthT * .5], [a - step * .16, r + depthT * .5], [a + step * .16, r + depthT * .5], [a + step * .25, r - depthT * .5]];
    pts.forEach(([aa, rr], j) => { const x = Math.cos(aa) * rr, y = Math.sin(aa) * rr; if (i === 0 && j === 0) sh.moveTo(x, y); else sh.lineTo(x, y); });
  }
  sh.closePath();
  const holes = 5, hr = r * .62;
  for (let i = 0; i < holes; i++) { const a = i / holes * Math.PI * 2, c = new THREE.Path(); c.absarc(Math.cos(a) * hr * .62, Math.sin(a) * hr * .62, r * .2, 0, Math.PI * 2, true); sh.holes.push(c); }
  const hub = new THREE.Path(); hub.absarc(0, 0, r * .1, 0, Math.PI * 2, true); sh.holes.push(hub);
  return sh;
}
export function machine(root, panel) {
  const st = new Stage(root, { view: { d: 34, t: new THREE.Vector3(0, 0, 0), pitch: .25, yaw: 0, maxD: 60, minD: 6 }, autoSpin: 0, bg: '#07090F' });
  const sc = st.scene; sc.add(new THREE.AmbientLight('#8fa0c0', .55)); const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(6, 12, 14); sc.add(key);
  const rim = new THREE.DirectionalLight('#C9B8E6', 1.2); rim.position.set(-10, -4, -8); sc.add(rim);
  const groups = { k: [], p: [], f: [] }; for (const p of P) groups[top(p)].push(p);
  const MOD = .78, N0 = 14, r0 = N0 * MOD / 2;
  const gears = [];
  const mk = (N, color, center, ph) => {
    const r = N * MOD / 2, geo = new THREE.ExtrudeGeometry(gearShape(N, r, MOD * .95), { depth: .9, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 2, curveSegments: 6 });
    geo.translate(0, 0, -.45);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#2B3244', metalness: .85, roughness: .32, emissive: color.clone().multiplyScalar(.12) }));
    const grp = new THREE.Group(); grp.position.copy(center); grp.add(m); sc.add(grp);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .62, .06, 8, 80), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); ring.position.z = .6; grp.add(ring);
    const g = { grp, N, r, ph, ang: ph, color, mesh: m }; gears.push(g); return g;
  };
  const center = mk(N0, new THREE.Color('#F2E9C9'), new THREE.Vector3(0, 0, 0), 0);
  st.addNode({ id: 'you', name: 'You', pos: new THREE.Vector3(0, 0, 1.2), color: new THREE.Color('#F2E9C9'), kind: 'zone', always: true, off: -8 });
  const dirs = { p: Math.PI / 2, k: Math.PI / 2 + 2.094, f: Math.PI / 2 - 2.094 }, field = {};
  for (const f of ['k', 'p', 'f']) {
    const N = Math.max(groups[f].length, 12), r = N * MOD / 2, d = r0 + r, c = new THREE.Vector3(Math.cos(dirs[f]) * d, Math.sin(dirs[f]) * d, 0);
    // phase so teeth mesh with the centre gear
    const phase = dirs[f] + Math.PI + Math.PI / N + (dirs[f] * N0 / N);
    field[f] = mk(N, COL[f], c, phase); field[f].f = f; field[f].people = groups[f];
    st.addNode({ id: 'g-' + f, name: T.FIELDS[f].name, pos: c.clone().add(new THREE.Vector3(0, 0, 1.2)), color: COL[f], kind: 'zone', always: true, off: -8 });
  }
  let ext = 0; for (const f of ['k', 'p', 'f']) ext = Math.max(ext, field[f].grp.position.length() + field[f].r);
  const fit = () => ext * 2.6 / Math.min(1, st.canvas.clientWidth / Math.max(st.canvas.clientHeight, 1) * 1.2);
  st.view.maxD = ext * 5; st.view.d = st.goal.d = fit(); const cy = (field.p.grp.position.y + field.k.grp.position.y) / 2 * .35;
  st.view.t.set(0, cy, 0); st.goal.t.set(0, cy, 0);
  const teeth = {};
  for (const f of ['k', 'p', 'f']) {
    const G = field[f];
    G.people.forEach((p, i) => {
      const a = i / G.N * Math.PI * 2, lp = new THREE.Vector3(Math.cos(a) * (G.r + .25), Math.sin(a) * (G.r + .25), .62);
      const col = mix(p.w).lerp(new THREE.Color('#fff'), .3), halo = sprite(col, .9, false, .7), core = sprite(col, .3, true);
      halo.position.copy(lp); core.position.copy(lp); G.grp.add(halo, core);
      teeth[p.id] = st.addNode({ id: p.id, name: p.name, color: col, halo, core, g: G, lp, world: () => lp.clone().applyMatrix4(G.grp.matrixWorld) });
    });
  }
  let speed = .25, target = .25;
  function select(id) {
    const n = teeth[id]; st.sel = n || null; target = n ? 0 : .25;
    for (const k in teeth) { const m = teeth[k], on = !n || k === id || byId[id].links.includes(k) || byId[k].links.includes(id); m.lit = n && on; m.halo.material.opacity = on ? (n ? 1 : .7) : .1; m.halo.scale.setScalar(n && on ? 1.5 : .9); }
    if (n) { setTimeout(() => st.flyTo(n.world(), ext * .9), 50); const others = byId[id].links.filter(l => teeth[l] && teeth[l].g !== n.g).length;
      panel.innerHTML = personCard(byId[id], `<p class="lab-note">${others ? `This tooth drives ${others} ${others === 1 ? 'tooth' : 'teeth'} on the other gears.` : 'Their influence stays inside their own field.'}</p>`); wirePanel(panel, select); }
    else { st.flyTo(new THREE.Vector3(0, cy, 0), fit()); panel.innerHTML = intro(); }
  }
  const intro = () => `<p class="lab-k">Version 4</p><h3>The machine room.</h3><p>Three gears: Body, Mind and Meaning. Every tooth is a thinker. In the middle is you, the gear that drives all three. Turn one and the others turn with it. Tap a tooth: the machine stops and lights up every tooth that idea moves on the other gears.</p>`;
  panel.innerHTML = intro(); st.onPick = n => select(n && byId[n.id] ? n.id : null);
  st.onFrame = (t, dt) => {
    speed += (target - speed) * .05; center.ang += speed * dt; center.grp.rotation.z = center.ang;
    for (const f of ['k', 'p', 'f']) { const G = field[f]; G.ang = G.ph - center.ang * N0 / G.N; G.grp.rotation.z = G.ang; }
    sc.updateMatrixWorld();
  };
  return { stage: st, select };
}

/* 5 ─ The neuron network */
export function neurons(root, panel) {
  const st = new Stage(root, { view: { d: 30, t: new THREE.Vector3(0, 0, 0), pitch: .1, maxD: 55, minD: 5 }, autoSpin: .05, fog: .02, bg: '#04060D' });
  stars(st.scene, 900); const g = new THREE.Group(); st.scene.add(g);
  const LOBE = { k: new THREE.Vector3(-8, -4, 0), p: new THREE.Vector3(0, 7, -1), f: new THREE.Vector3(8, -4, 1) };
  const nodes = {};
  const dend = []; const dp = [], dc = [];
  for (const p of P) {
    const r = rng(p.id), s = p.w.k + p.w.p + p.w.f;
    const pos = new THREE.Vector3().addScaledVector(LOBE.k, p.w.k / s).addScaledVector(LOBE.p, p.w.p / s).addScaledVector(LOBE.f, p.w.f / s).multiplyScalar(1.1).add(new THREE.Vector3((r() - .5) * 6, (r() - .5) * 6, (r() - .5) * 7));
    const col = mix(p.w).lerp(new THREE.Color('#fff'), .25);
    const soma = new THREE.Mesh(new THREE.IcosahedronGeometry(.28, 2), new THREE.MeshBasicMaterial({ color: col })); soma.position.copy(pos); g.add(soma);
    const halo = sprite(col, 1.4, false, .55); halo.position.copy(pos); g.add(halo);
    for (let i = 0; i < 6; i++) { // dendrites: two-level branches
      const d = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize(), a = pos.clone().add(d.clone().multiplyScalar(.25)), b = pos.clone().add(d.clone().multiplyScalar(.9 + r() * .6));
      dp.push(a, b); dc.push(col, col);
      for (let j = 0; j < 2; j++) { const e = d.clone().add(new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(.9)).normalize(), c = b.clone().add(e.multiplyScalar(.4 + r() * .4)); dp.push(b, c); dc.push(col, col); }
    }
    nodes[p.id] = st.addNode({ id: p.id, name: p.name, pos, color: col, soma, halo, flash: 0 });
  }
  { const geo = new THREE.BufferGeometry().setFromPoints(dp); const c = new Float32Array(dc.length * 3); dc.forEach((k, i) => c.set([k.r * .6, k.g * .6, k.b * .6], i * 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false }))); }
  for (const [f, lab] of [['k', 'Kinesiology'], ['p', 'Psychology'], ['f', 'Philosophy']]) st.addNode({ id: 'l-' + f, name: lab, pos: LOBE[f].clone().multiplyScalar(1.55), color: COL[f], kind: 'zone', always: true });
  const axons = [];
  for (const p of P) for (const l of p.links) if (nodes[l]) {
    const a = nodes[p.id].pos, b = nodes[l].pos, r2 = rng(p.id + l), m = a.clone().lerp(b, .5).add(new THREE.Vector3((r2() - .5) * 3, (r2() - .5) * 3, (r2() - .5) * 3));
    const c = new THREE.QuadraticBezierCurve3(a, m, b), line = curveLine(c, '#8FA9D8', .1, 20); g.add(line); axons.push({ from: p.id, to: l, c, line });
  }
  const spikes = []; for (let i = 0; i < 80; i++) { const s = sprite('#ffffff', .5, true, 0); g.add(s); spikes.push({ s, ax: null, t: 1, gen: 0 }); }
  function fire(id, gen = 0) {
    const n = nodes[id]; if (!n) return; n.flash = 1;
    const outs = axons.filter(a => a.from === id);
    for (const ax of outs) { const sp = spikes.find(s => s.t >= 1); if (!sp) break; sp.ax = ax; sp.t = 0; sp.gen = gen; sp.s.material.color.copy(n.color); ax.line.material.opacity = .9; }
  }
  function select(id) {
    const n = nodes[id]; st.sel = n || null;
    for (const k in nodes) nodes[k].lit = n && (byId[id].links.includes(k) || byId[k].links.includes(id));
    axons.forEach(a => a.line.material.opacity = .1);
    if (n) { fire(id); st.flyTo(n.pos, 14); panel.innerHTML = personCard(byId[id], '<p class="lab-note">Watch the signal: their idea fires down the axons to everyone it influenced, and those neurons fire on.</p>'); wirePanel(panel, select); }
    else { st.flyTo(new THREE.Vector3(), 30); panel.innerHTML = intro(); }
  }
  const intro = () => `<p class="lab-k">Version 5</p><h3>The neuron network.</h3><p>Every thinker is a neuron, every influence an axon. Three lobes for the three fields, with the cross-field thinkers wired in between. Tap someone and their idea fires like an action potential, jumping to the people they influenced, who fire on in turn.</p>`;
  panel.innerHTML = intro(); st.onPick = n => select(n && byId[n.id] ? n.id : null);
  let amb = 0;
  st.onFrame = (t, dt) => {
    amb += dt; if (amb > .9 && !st.sel) { amb = 0; fire(P[Math.floor(Math.random() * P.length)].id, 2); }
    for (const sp of spikes) {
      if (sp.t >= 1 || !sp.ax) { sp.s.material.opacity = 0; continue; }
      sp.t += dt * 1.1; const tt = Math.min(1, sp.t); sp.s.position.copy(sp.ax.c.getPoint(tt)); sp.s.material.opacity = 1; sp.s.scale.setScalar(.5 + Math.sin(t * 30) * .08);
      if (sp.t >= 1) { sp.ax.line.material.opacity = Math.max(.1, sp.ax.line.material.opacity * .4); if (sp.gen < 1) fire(sp.ax.to, sp.gen + 1); else nodes[sp.ax.to].flash = 1; }
    }
    for (const k in nodes) { const n = nodes[k]; n.flash *= .94; const s = 1 + n.flash * 1.8; n.halo.scale.setScalar(1.4 * s); n.halo.material.opacity = .45 + n.flash * .55; n.soma.scale.setScalar(1 + n.flash * .6); }
  };
  return { stage: st, select };
}

/* 6 ─ Pick your problem (no canvas) */
const PROBLEMS = [
  { id: 'pain', q: 'I\'m in pain', body: ['Keep moving, gently', 'For most ongoing pain, gradual movement and loading help more than rest. Start below the point that flares it, then build a little each week.', 'moseley'], mind: ['Pain is a protector', 'Fear, stress and attention turn the pain signal up; understanding how pain works can turn it down.', 'melzackwall'], meaning: ['It can be carried', 'Epicurus taught that intense pain tends to be brief, and long pain tends to be bearable. Either way, it does not have to run your life.', 'epicurus'] },
  { id: 'stress', q: 'I\'m stressed out', body: ['Switch the alarm off', 'Slow breathing with long exhales and regular exercise calm the fight-or-flight response. A stress response that never switches off is what wears the body down.', 'sapolsky'], mind: ['Split what you control', 'Write two lists: what you control and what you don\'t. Put your effort only into the first.', 'epictetus'], meaning: ['Rehearse the worst', 'Seneca imagined hardship calmly in advance so it lost its grip. What you have pictured cannot ambush you.', 'seneca'] },
  { id: 'motivation', q: 'I lost my motivation', body: ['Move first, feel later', 'Start absurdly small: ten minutes, one set, one walk. Action usually comes before motivation, not after.', 'feldenkrais'], mind: ['Build belief with wins', 'Confidence grows from small successes you can see. Track them.', 'bandura'], meaning: ['Find your why', 'People can bear almost anything when they have a reason. Write down who or what you are doing this for.', 'frankl'] },
  { id: 'comeback', q: 'I\'m injured and scared to go back', body: ['Return in steps', 'A graded return to sport rebuilds strength, range and confidence together. Each stage should feel challenging but safe.', 'bernstein'], mind: ['Face the fear gradually', 'Fear of re-injury is normal. Doing the feared movement in small, safe doses is how the fear fades.', 'bandura'], meaning: ['The obstacle is the way', 'Marcus Aurelius wrote that what stands in the way becomes the way. The rehab is part of the comeback, not a detour from it.', 'marcus'] },
  { id: 'stuck', q: 'I feel stuck in life', body: ['Change the routine physically', 'A new training block, a daily walk, a different route. Nietzsche trusted ideas that came while walking.', 'nietzsche'], mind: ['Accept, then change', 'Carl Rogers found that people change once they stop fighting who they are right now.', 'rogers'], meaning: ['You are what you do', 'Sartre argued there is no fixed self waiting to be found: you become who you are through your choices.', 'sartre'] },
  { id: 'focus', q: 'I can\'t focus', body: ['Sleep and train', 'Sleep and regular exercise are two of the strongest levers for attention. Hippocrates already treated sleep and exercise as part of health.', 'hippocrates'], mind: ['Set up flow', 'Flow needs a clear goal, quick feedback and a challenge just above your skill. Remove the phone, set one target.', 'csikszentmihalyi'], meaning: ['Life is long if used well', 'Seneca wrote that life is not short; we waste much of it. Decide what deserves your hours.', 'seneca'] },
  { id: 'anxiety', q: 'I feel anxious', body: ['Calm the body to calm the mind', 'William James argued we feel through the body. Slow breathing and relaxed shoulders send a safety signal back to the brain.', 'james'], mind: ['Catch the thought', 'Cognitive therapy teaches you to notice an anxious thought, then test it like a scientist.', 'beck'], meaning: ['The dizziness of freedom', 'Kierkegaard saw anxiety as part of being free to choose, not a sign something is wrong with you.', 'kierkegaard'] },
  { id: 'loss', q: 'I\'m grieving a loss', body: ['Protect the basics', 'Grief is physically exhausting. Keep sleep, food and gentle movement going, even when you don\'t feel like it.', 'maimonides'], mind: ['Let it come in waves', 'Al-Kindi wrote a whole guide to easing sorrow over 1,100 years ago: name what was lost, and remember sorrow is shared by everyone who has loved.', 'alkindi'], meaning: ['Loss can open you', 'Rumi wrote about longing and loss as what transforms a person.', 'rumi'] },
];
export function problems(root) {
  const box = root.querySelector('.lab-prob');
  const list = () => { box.innerHTML = `<p class="lab-k">Version 6</p><h3>What are you dealing with?</h3><p class="muted-d">Pick one. You'll get one answer from the body, one from the mind and one from philosophy, each from a real thinker.</p>
    <div class="prob-grid">${PROBLEMS.map(p => `<button type="button" data-p="${p.id}">${esc(p.q)}</button>`).join('')}</div>`; box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => show(b.dataset.p)); };
  const card = (f, lab, [t, x, who]) => `<article style="--c:${T.FIELDS[f].color}"><span class="pk">${lab}</span><h4>${esc(t)}</h4><p>${esc(x)}</p><p class="who">${esc(byId[who].name)}, ${esc(byId[who].years)}</p></article>`;
  const show = id => { const p = PROBLEMS.find(x => x.id === id);
    box.innerHTML = `<button type="button" class="prob-back">All problems</button><h3>${esc(p.q)}.</h3><div class="prob-cards">${card('k', 'Body', p.body)}${card('p', 'Mind', p.mind)}${card('f', 'Meaning', p.meaning)}</div>
    <div class="prob-cta"><p>Want a plan built around this, with weekly check-ins?</p><a class="btn" href="plans.html#rehab">Work on it with me</a></div>
    <p class="prob-safe">This is education, not medical or mental-health care. If you're struggling badly, please talk to a doctor or someone you trust.</p>`;
    box.querySelector('.prob-back').onclick = list; };
  list();
  return { stage: null };
}
