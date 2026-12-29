// Trilogy: a 3D constellation joining kinesiology, psychology and philosophy.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { loadBody } from './body3d.js';

const T = window.TRILOGY;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COL = { k: new THREE.Color(T.FIELDS.k.color), p: new THREE.Color(T.FIELDS.p.color), f: new THREE.Color(T.FIELDS.f.color) };
const ERA = {
  'Ancient world': ['hippocrates', 'buddha', 'laotzu', 'socrates', 'plato', 'aristotle', 'epicurus', 'seneca', 'epictetus', 'marcus', 'galen'],
  'Islamic Golden Age & medieval': ['alkindi', 'alrazi', 'alfarabi', 'ibnsina', 'ibnhaytham', 'alghazali', 'ibnrushd', 'maimonides', 'rumi', 'ibnkhaldun'],
  'Renaissance to 1900': ['vesalius', 'descartes', 'borelli', 'spinoza', 'hume', 'kant', 'schopenhauer', 'kierkegaard', 'nietzsche', 'james', 'wundt', 'pavlov', 'cajal'],
  '20th century': ['freud', 'sherrington', 'adler', 'alexander', 'cannon', 'jung', 'pilates', 'penfield', 'piaget', 'vygotsky', 'bernstein', 'feldenkrais', 'selye', 'sartre', 'beauvoir', 'merleauponty', 'camus', 'frankl', 'maslow', 'rogers', 'skinner'],
  'Modern & today': ['ellis', 'beck', 'bandura', 'thichnhathanh', 'csikszentmihalyi', 'melzackwall', 'kahneman', 'kabatzinn', 'damasio', 'vanderkolk', 'sapolsky', 'moseley'],
};

// seeded random so the layout is the same on every visit
function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }

function glowTex(inner = 0.0, hard = false) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  if (hard) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.95)'); g.addColorStop(0.32, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { g.addColorStop(inner, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(0.6, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ringTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.14, 'rgba(255,255,255,.9)'); g.addColorStop(.2, 'rgba(255,255,255,.1)');
  g.addColorStop(.34, 'rgba(255,255,255,0)'); g.addColorStop(.4, 'rgba(255,255,255,.85)'); g.addColorStop(.46, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function nebulaTex(seed) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    const px = 128 + (r() - .5) * 120, py = 128 + (r() - .5) * 120, rad = 30 + r() * 80;
    const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(255,255,255,${.05 + r() * .09})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  }
  const m = x.createRadialGradient(128, 128, 60, 128, 128, 128); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = m; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createTrilogy(root) {
  const stage = $('.tri-stage', root), canvas = $('canvas', stage), labels = $('.tri-labels', stage), panel = $('.tri-panel', root);
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor('#060A14');
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#060A14', 0.012);
  const cam = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
  const world = new THREE.Group(); scene.add(world);
  const GLOW = glowTex(), CORE = glowTex(0, true), RING = ringTex();

  // ---------- layout ----------
  const R = 11;
  const HUB = { p: new THREE.Vector3(0, R, 0), k: new THREE.Vector3(-R * 0.866, -R * 0.5, 0), f: new THREE.Vector3(R * 0.866, -R * 0.5, 0) };
  const nodes = []; const byId = {};
  const add = n => { nodes.push(n); byId[n.id] = n; return n; };
  for (const f of ['k', 'p', 'f']) add({ id: 'hub-' + f, kind: 'hub', field: f, name: T.FIELDS[f].name, pos: HUB[f].clone(), color: COL[f].clone(), size: 3.2 });
  add({ id: 'you', kind: 'you', name: 'You, the machine', pos: new THREE.Vector3(0, 0, 0), color: new THREE.Color('#E8EEF8'), size: 0 });
  const all3 = T.ideas.filter(i => i.fields.length === 3), two = T.ideas.filter(i => i.fields.length < 3);
  all3.forEach((it, i) => {
    const a = (i / all3.length) * Math.PI * 2 + 0.3, r = 5.6 + (i % 2) * 1.0;
    add({ id: 'idea-' + it.id, kind: 'idea', data: it, name: it.name, pos: new THREE.Vector3(Math.cos(a) * r, 1.2 + Math.sin(a) * r * 0.9, Math.sin(a * 2.3) * 4.4), color: new THREE.Color('#F2E9C9'), size: 1.15 });
  });
  two.forEach((it, i) => {
    const c = new THREE.Vector3(); it.fields.forEach(f => c.add(HUB[f])); c.multiplyScalar(0.62 / it.fields.length);
    const r = rng(it.id); c.x += (r() - .5) * 2.4; c.y += (r() - .5) * 2.4; c.z = (i % 2 ? 1 : -1) * (2.2 + r() * 2.5);
    add({ id: 'idea-' + it.id, kind: 'idea', data: it, name: it.name, pos: c, color: new THREE.Color('#F2E9C9'), size: 1.15 });
  });
  for (const p of T.people) {
    const r = rng(p.id), w = p.w, s = w.k + w.p + w.f;
    const v = new THREE.Vector3().addScaledVector(HUB.k, w.k / s).addScaledVector(HUB.p, w.p / s).addScaledVector(HUB.f, w.f / s).multiplyScalar(0.9);
    v.x += (r() - .5) * 3.4; v.y += (r() - .5) * 3.4; v.z = (r() - .5) * 13;
    const flat = Math.hypot(v.x, v.y); { const cy = v.y - 1.2, fl = Math.hypot(v.x, cy); if (fl < 4.4 && Math.abs(v.z) < 3) { const k = 4.4 / Math.max(fl, .01); v.x *= k; v.y = 1.2 + cy * k; } }
    const col = new THREE.Color(COL.k.r * w.k / s + COL.p.r * w.p / s + COL.f.r * w.f / s, COL.k.g * w.k / s + COL.p.g * w.p / s + COL.f.g * w.f / s, COL.k.b * w.k / s + COL.p.b * w.p / s + COL.f.b * w.f / s);
    col.lerp(new THREE.Color('#ffffff'), 0.25);
    add({ id: p.id, kind: 'person', data: p, name: p.name, pos: v, color: col, size: 0.62 });
  }

  // ---------- links ----------
  const edges = []; const nb = {}; const seen = new Set();
  const link = (a, b, type) => {
    const key = a < b ? a + '|' + b : b + '|' + a; if (seen.has(key) || !byId[a] || !byId[b]) return; seen.add(key);
    edges.push({ a: byId[a], b: byId[b], type }); (nb[a] = nb[a] || new Set()).add(b); (nb[b] = nb[b] || new Set()).add(a);
  };
  for (const p of T.people) {
    p.ideas.forEach(i => link(p.id, 'idea-' + i, 'idea'));
    p.links.forEach(l => link(p.id, l, 'person'));
    const s = p.w.k + p.w.p + p.w.f; for (const f of ['k', 'p', 'f']) if (p.w[f] / s >= 0.3) link(p.id, 'hub-' + f, 'hub');
  }
  for (const it of T.ideas) { it.fields.forEach(f => link('idea-' + it.id, 'hub-' + f, 'ideahub')); if (it.fields.length === 3) link('idea-' + it.id, 'you', 'you'); }
  for (const f of ['k', 'p', 'f']) link('hub-' + f, 'you', 'core');
  link('hub-k', 'hub-p', 'tri'); link('hub-p', 'hub-f', 'tri'); link('hub-f', 'hub-k', 'tri');

  // curved edge points (gentle arcs read better in 3D than straight lines)
  const SEG = 14;
  for (const e of edges) {
    const mid = e.a.pos.clone().add(e.b.pos).multiplyScalar(0.5); const d = e.a.pos.distanceTo(e.b.pos);
    mid.add(mid.clone().normalize().multiplyScalar(e.type === 'tri' ? d * 0.12 : d * 0.06)); mid.z += e.type === 'tri' ? 0 : d * 0.05;
    e.curve = new THREE.QuadraticBezierCurve3(e.a.pos, mid, e.b.pos); e.pts = e.curve.getPoints(SEG);
  }
  const ALPHA = { tri: .6, core: .3, hub: .0, ideahub: .1, idea: .0, person: .26, you: .07 };
  const lineGeo = new THREE.BufferGeometry();
  const lp = new Float32Array(edges.length * SEG * 6), lc = new Float32Array(edges.length * SEG * 6);
  edges.forEach((e, i) => {
    for (let s = 0; s < SEG; s++) {
      const o = (i * SEG + s) * 6, p0 = e.pts[s], p1 = e.pts[s + 1];
      lp.set([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z], o);
    }
  });
  lineGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lineGeo.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  world.add(lines);
  function paintEdges() {
    const tmp = new THREE.Color();
    edges.forEach((e, i) => {
      let a = ALPHA[e.type]; const on = edgeOn(e);
      if (on === 1) a = Math.max(.75, a * 3); else if (on === -1) a *= .1;
      for (let s = 0; s < SEG; s++) {
        const t0 = s / SEG, t1 = (s + 1) / SEG, o = (i * SEG + s) * 6;
        tmp.copy(e.a.color).lerp(e.b.color, t0).multiplyScalar(a); lc.set([tmp.r, tmp.g, tmp.b], o);
        tmp.copy(e.a.color).lerp(e.b.color, t1).multiplyScalar(a); lc.set([tmp.r, tmp.g, tmp.b], o + 3);
      }
    });
    lineGeo.attributes.color.needsUpdate = true;
  }

  // ---------- nodes ----------
  for (const n of nodes) {
    if (n.kind === 'you') continue;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: n.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: n.kind === 'hub' ? .9 : .7 }));
    halo.scale.setScalar(n.size * (n.kind === 'hub' ? 2.6 : 2.2)); halo.position.copy(n.pos);
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: n.kind === 'idea' ? RING : CORE, color: n.color.clone().lerp(new THREE.Color('#fff'), .5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    core.scale.setScalar(n.size * (n.kind === 'idea' ? 1.25 : 0.9)); core.position.copy(n.pos);
    world.add(halo, core); n.halo = halo; n.core = core; n.phase = Math.random() * 6.28;
  }
  // hub orbs with fresnel glow and two orbit rings
  const fres = col => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: col }, k: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(vN,vV)),2.2); gl_FragColor=vec4(c*(0.25+f*1.6)*k, (0.12+f)*k); }' });
  const rings = [];
  for (const f of ['k', 'p', 'f']) {
    const n = byId['hub-' + f];
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.05, 48, 32), fres(COL[f].clone())); orb.position.copy(n.pos); world.add(orb); n.orb = orb;
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7 + i * .55, .018, 8, 120), new THREE.MeshBasicMaterial({ color: COL[f], transparent: true, opacity: .55 - i * .2, blending: THREE.AdditiveBlending, depthWrite: false }));
      ring.position.copy(n.pos); ring.rotation.set(1.1 + i * .6, i * .8, 0); ring.userData.spin = (i ? -1 : 1) * (0.55 + i * .3); world.add(ring); rings.push(ring);
      for (let e = 0; e < 2; e++) { const el = new THREE.Sprite(new THREE.SpriteMaterial({ map: CORE, color: COL[f].clone().lerp(new THREE.Color('#fff'), .55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); const a = e * Math.PI + i; el.position.set(Math.cos(a) * (1.7 + i * .55), Math.sin(a) * (1.7 + i * .55), 0); el.scale.setScalar(.34); ring.add(el);
        const tr = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: COL[f], transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); tr.position.copy(el.position); tr.scale.setScalar(.9); ring.add(tr); }
    }
  }
  // hub hearts: a bright core that breathes inside each orb
  const hearts = [];
  for (const f of ['k', 'p', 'f']) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: CORE, color: COL[f].clone().lerp(new THREE.Color('#fff'), .7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.copy(HUB[f]); h.scale.setScalar(1.3); world.add(h); hearts.push(h);
    const cor = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: COL[f], transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); cor.position.copy(HUB[f]); cor.scale.setScalar(9); world.add(cor); hearts.push(cor); }
  // the atom: three great orbits around the whole map, one per field, each carrying light
  const orbits = [];
  [['k', 16.5, [1.25, .2, 0]], ['p', 17.5, [.35, 1.15, .4]], ['f', 18.5, [-.9, -.5, .9]]].forEach(([f, R, rot], i) => {
    const g = new THREE.Group(); g.position.set(0, 1.6, 0); g.rotation.set(rot[0], rot[1], rot[2]); world.add(g);
    const pts = []; for (let a = 0; a <= 256; a++) { const th = a / 256 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(th) * R, Math.sin(th) * R * .62, 0)); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: COL[f], transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(ln);
    const tail = []; for (let j = 0; j < 18; j++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: j ? GLOW : CORE, color: j ? COL[f] : COL[f].clone().lerp(new THREE.Color('#fff'), .6), transparent: true, opacity: j ? .5 * (1 - j / 18) : 1, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(j ? 1.1 * (1 - j / 22) : .55); g.add(sp); tail.push(sp); }
    orbits.push({ g, R, tail, ln, ph: i * 2.1, v: .16 + i * .03, spin: (i % 2 ? -1 : 1) * .025 });
  });
  // nebulae and stars
  for (const [f, s] of [['k', 26], ['p', 26], ['f', 26]]) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTex('neb' + f), color: COL[f], transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.scale.setScalar(s); m.position.copy(HUB[f]).multiplyScalar(1.05); m.position.z = -6; world.add(m);
  }
  const deep = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTex('deep'), color: new THREE.Color('#3B2752'), transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
  deep.scale.setScalar(60); deep.position.set(0, 0, -30); scene.add(deep);
  {
    const N = TOUCH ? 1400 : 2400, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), c = new Float32Array(N * 3); const r = rng('stars');
    const pal = [new THREE.Color('#ffffff'), COL.k, COL.p, COL.f, new THREE.Color('#F2E9C9')];
    for (let i = 0; i < N; i++) {
      const u = r() * 2 - 1, th = r() * Math.PI * 2, rad = 40 + r() * 90, s = Math.sqrt(1 - u * u);
      p.set([Math.cos(th) * s * rad, u * rad, Math.sin(th) * s * rad], i * 3);
      const col = pal[r() < .7 ? 0 : 1 + Math.floor(r() * 4)].clone().multiplyScalar(.35 + r() * .65); c.set([col.r, col.g, col.b], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    var stars = new THREE.Points(g, new THREE.PointsMaterial({ size: .55, map: CORE, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
    scene.add(stars);
  }
  // dust: fine particles drifting inside the triangle
  const dustN = TOUCH ? 260 : 520, dg = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3), dv = []; {
    const r = rng('dust');
    for (let i = 0; i < dustN; i++) { dp.set([(r() - .5) * 26, (r() - .5) * 24, (r() - .5) * 14], i * 3); dv.push((r() - .5) * .004, (r() - .5) * .004, (r() - .5) * .004); }
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    world.add(new THREE.Points(dg, new THREE.PointsMaterial({ size: .09, color: '#C9D6EE', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })));
  }

  // shooting stars
  const shoot = []; for (let i = 0; i < 3; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#F2E9C9', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(l); shoot.push({ l, t: 1 + Math.random() * 6, a: new THREE.Vector3(), d: new THREE.Vector3() }); }

  // the machine at the centre: our own body as a hologram
  const holo = new THREE.Group(); world.add(holo);
  const youN = byId.you;
  loadBody().then(b => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', b.geo.getAttribute('position')); g.setAttribute('normal', b.geo.getAttribute('normal')); g.setIndex(b.geo.getIndex());
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { t: { value: 0 }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f }, k: { value: 1 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vY=position.y; gl_Position=projectionMatrix*mv; }',
      fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){ float f=pow(1.-abs(dot(vN,vV)),2.0); float h=clamp(vY/1.78,0.,1.);
          vec3 col = mix(h<0.5 ? mix(a, c, h*2.) : mix(c, b, (h-.5)*2.), vec3(1.), .25);
          float scan = smoothstep(.0,.02,abs(fract(vY*14.-t*.6)-.5)-.44);
          float sweep = exp(-pow((h-fract(t*.12))*18.,2.));
          gl_FragColor = vec4(col*(f*2.6+.22+scan*.45+sweep*1.3)*k, 1.); }` });
    const m = new THREE.Mesh(g, mat); const s = 6.4 / 1.78; m.scale.setScalar(s); m.position.y = -2.0; holo.add(m); holo.userData.mat = mat;
  }).catch(() => {});
  const base = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.26, 96), new THREE.MeshBasicMaterial({ color: '#C9D6EE', transparent: true, opacity: .45, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
  base.rotation.x = -Math.PI / 2; base.position.y = -2.02; base.scale.setScalar(1.35); holo.add(base);
  const base2 = base.clone(); base2.material = base.material.clone(); base2.material.opacity = .2; base2.scale.setScalar(1.6); holo.add(base2);
  youN.pos.set(0, 1.2, 0); const HEAD = new THREE.Vector3(0, 4.75, 0);

  // pulses travelling along lines
  const PULSE = TOUCH ? 70 : 130; const pulses = [];
  for (let i = 0; i < PULSE; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CORE, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(.32); world.add(s); pulses.push({ s, e: null, t: Math.random(), v: .15 + Math.random() * .25 });
  }
  function pickEdge() {
    const hot = edges.filter(e => edgeOn(e) === 1);
    const pool = hot.length && Math.random() < .8 ? hot : edges.filter(e => e.type !== 'hub');
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ---------- labels ----------
  for (const n of nodes) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'tri-lab ' + n.kind; el.tabIndex = -1;
    el.innerHTML = n.kind === 'hub' ? `<b>${esc(n.name)}</b>` : esc(n.name);
    if (n.kind === 'hub') el.style.setProperty('--c', '#' + n.color.getHexString());
    el.onclick = e => { e.stopPropagation(); select(n.id, true); };
    labels.appendChild(el); n.el = el;
  }

  // ---------- state ----------
  const st = { sel: null, filter: null, names: false, hover: null, thread: null, step: 0, auto: false, autoT: 0 };
  function related(id) { return nb[id] || new Set(); }
  function nodeState(n) {
    if (st.sel) { if (n.id === st.sel) return 2; if (related(st.sel).has(n.id)) return 1; if (st.thread && st.thread.stops.includes(n.id)) return 1; return -1; }
    if (st.thread) return st.thread.stops.includes(n.id) ? 1 : -1;
    if (st.filter) {
      if (n.kind === 'hub') return n.field === st.filter ? 2 : -1;
      if (n.kind === 'person') { const w = n.data.w, s = w.k + w.p + w.f; return w[st.filter] / s >= 0.4 ? 1 : -1; }
      if (n.kind === 'idea') return n.data.fields.includes(st.filter) ? 1 : -1;
      return 0;
    }
    return 0;
  }
  function edgeOn(e) {
    if (st.thread && !st.sel) { const s = st.thread.stops, i = s.indexOf(e.a.id), j = s.indexOf(e.b.id); return i >= 0 && j >= 0 && Math.abs(i - j) === 1 ? 1 : -1; }
    if (st.sel) return e.a.id === st.sel || e.b.id === st.sel ? 1 : -1;
    if (st.filter) { const h = 'hub-' + st.filter; return e.a.id === h || e.b.id === h ? 1 : (nodeState(e.a) > 0 && nodeState(e.b) > 0 ? 0 : -1); }
    return 0;
  }
  // thread path drawn as its own bright line
  const pathLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#F2E9C9', transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false }));
  world.add(pathLine); pathLine.visible = false;
  function drawPath() {
    if (!st.thread) { pathLine.visible = false; return; }
    const pts = []; const s = st.thread.stops;
    for (let i = 0; i < s.length - 1; i++) { const a = byId[s[i]].pos, b = byId[s[i + 1]].pos; const m = a.clone().add(b).multiplyScalar(.5); m.z += a.distanceTo(b) * .18; pts.push(...new THREE.QuadraticBezierCurve3(a, m, b).getPoints(24)); }
    pathLine.geometry.setFromPoints(pts); pathLine.visible = true; st.pathCurve = new THREE.CatmullRomCurve3(pts);
  }
  function refresh() { paintEdges(); renderPanel(); syncControls(); }

  // ---------- camera ----------
  const view = { yaw: 0.0, pitch: 0.06, d: 30, t: new THREE.Vector3(0, 2.6, 0), ty: null, tp: null, td: 30, tt: new THREE.Vector3(0, 2.6, 0), vy: 0, vp: 0 };
  function baseDist() { const a = canvas.clientWidth / Math.max(canvas.clientHeight, 1), m = root.classList.contains('tri-full') && canvas.clientWidth < 700 ? 1.02 : 1; return (a < 1.05 ? 30 / Math.max(a * 1.02, .5) : 30) * m; }
  function flyTo(n) {
    if (!n || n.kind === 'hub' && false) return;
    view.tt.copy(n.pos).multiplyScalar(n.kind === 'you' ? 0 : .55); view.td = n.kind === 'hub' ? baseDist() * .62 : n.kind === 'you' ? baseDist() * .45 : baseDist() * .55;
    const ang = Math.atan2(n.pos.x, n.pos.z + 18); view.ty = ang * .5;
  }
  function home() { view.tt.set(0, 2.6, 0); view.td = baseDist(); view.ty = view.yaw + Math.atan2(Math.sin(0.32 - view.yaw), Math.cos(0.32 - view.yaw)); view.tp = .1; }

  // ---------- selection ----------
  function select(id, fly) {
    if (id && !byId[id]) return;
    st.sel = id; if (st.thread && id && !st.thread.stops.includes(id)) stopThread(false);
    if (id && st.thread) st.step = st.thread.stops.indexOf(id);
    if (id && fly) flyTo(byId[id]); if (!id) home();
    refresh(); if (id && panel) panel.scrollTop = 0;
  }
  function startThread(th) {
    st.thread = th; st.step = 0; st.auto = true; st.autoT = performance.now(); st.filter = null; drawPath(); select(th.stops[0], true);
  }
  function stopThread(r = true) { st.thread = null; st.auto = false; pathLine.visible = false; if (r) refresh(); }
  function stepThread(d) { if (!st.thread) return; st.step = Math.min(st.thread.stops.length - 1, Math.max(0, st.step + d)); st.autoT = performance.now(); select(st.thread.stops[st.step], true); }

  // ---------- panel ----------
  const fieldChip = f => `<span class="tri-f" style="--c:${T.FIELDS[f].color}">${T.FIELDS[f].name}</span>`;
  const nodeBtn = id => { const n = byId[id]; return n ? `<button type="button" class="tri-chip ${n.kind}" data-go="${id}">${esc(n.name)}</button>` : ''; };
  function renderPanel() {
    if (!panel) return;
    let h = '';
    const th = st.thread;
    if (th) h += `<div class="tri-thread"><p class="tri-k">Thread · stop ${st.step + 1} of ${th.stops.length}</p><h4>${esc(th.title)}</h4><p>${esc(th.line)}</p>
      <div class="tri-steps">${th.stops.map((s, i) => `<button type="button" data-go="${s}" aria-current="${i === st.step}"><i></i>${esc(byId[s].name.replace(/ \(.*\)/, ''))}</button>`).join('')}</div>
      <div class="tri-nav"><button type="button" data-step="-1" ${st.step === 0 ? 'disabled' : ''}>Back</button><button type="button" data-auto>${st.auto ? 'Pause' : 'Play'}</button><button type="button" data-step="1" ${st.step === th.stops.length - 1 ? 'disabled' : ''}>Next</button><button type="button" data-endthread>End thread</button></div></div>`;
    const n = st.sel && byId[st.sel];
    if (!n) {
      h += `<p class="tri-k">How to use it</p><h3>Three fields, one machine.</h3><p>Every point is a thinker, every ring is an idea, and every line is a real connection. Tap anything to see how it ties the body, the mind and the big questions together, or follow a thread below.</p>
        <div class="tri-legend"><span><i class="dot"></i>Thinker</span><span><i class="ring"></i>Idea that bridges fields</span><span><i class="you"></i>You, at the centre</span></div>
        <p class="tri-k" style="margin-top:18px">Follow a thread</p><div class="tri-threads">${T.threads.map(t => `<button type="button" data-thread="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.line)}</small></button>`).join('')}</div>`;
    } else if (n.kind === 'person') {
      const p = n.data, s = p.w.k + p.w.p + p.w.f;
      h += `<p class="tri-k">${esc(p.years)}</p><h3>${esc(p.name)}</h3>
        <div class="tri-bars">${['k', 'p', 'f'].map(f => `<div style="--c:${T.FIELDS[f].color}"><span>${T.FIELDS[f].name}</span><i><b style="width:${Math.round(p.w[f] / s * 100)}%"></b></i></div>`).join('')}</div>
        <h5>Big idea</h5><p class="tri-big">${esc(p.idea)}</p><h5>How they connect the three</h5><p>${esc(p.bridge)}</p>
        <h5>Ideas</h5><div class="tri-chips">${p.ideas.map(i => nodeBtn('idea-' + i)).join('')}</div>
        <h5>Connected thinkers</h5><div class="tri-chips">${[...related(n.id)].filter(i => byId[i].kind === 'person').map(nodeBtn).join('')}</div>`;
    } else if (n.kind === 'idea') {
      const it = n.data;
      h += `<p class="tri-k">Idea that bridges ${it.fields.length === 3 ? 'all three fields' : 'two fields'}</p><h3>${esc(it.name)}</h3>
        <dl class="tri-three"><div style="--c:${T.FIELDS.k.color}"><dt>In the body</dt><dd>${esc(it.k)}</dd></div><div style="--c:${T.FIELDS.p.color}"><dt>In the mind</dt><dd>${esc(it.p)}</dd></div><div style="--c:${T.FIELDS.f.color}"><dt>In philosophy</dt><dd>${esc(it.f)}</dd></div></dl>
        <h5>Thinkers on this idea</h5><div class="tri-chips">${[...related(n.id)].filter(i => byId[i].kind === 'person').map(nodeBtn).join('')}</div>`;
    } else if (n.kind === 'hub') {
      const f = n.field, ppl = T.people.filter(p => p.w[f] / (p.w.k + p.w.p + p.w.f) >= 0.4);
      h += `<p class="tri-k">Field</p><h3 style="color:${T.FIELDS[f].color}">${esc(n.name)}</h3><p>${esc(T.FIELDS[f].line)}</p>
        <h5>Ideas it shares</h5><div class="tri-chips">${T.ideas.filter(i => i.fields.includes(f)).map(i => nodeBtn('idea-' + i.id)).join('')}</div>
        <h5>Thinkers rooted here (${ppl.length})</h5><div class="tri-chips">${ppl.map(p => nodeBtn(p.id)).join('')}</div>`;
    } else if (n.kind === 'you') {
      h += `<p class="tri-k">The centre</p><h3>You, the machine.</h3><p>Every line in this map ends in one place: a person. Your muscles move because your brain decides to, your brain decides because of what you believe, and what you believe shapes how you train, heal and live. Kinesiology, psychology and philosophy are three ways of looking at the same machine.</p>
        <h5>Ideas that run through all three</h5><div class="tri-chips">${T.ideas.filter(i => i.fields.length === 3).map(i => nodeBtn('idea-' + i.id)).join('')}</div>
        <p style="margin-top:18px"><a class="btn" href="#mentorship">Work on yours</a></p>`;
    }
    if (n) h += `<button type="button" class="tri-close" data-clear aria-label="Close">Back to the map</button>`;
    panel.innerHTML = h;
    panel.querySelectorAll('[data-go]').forEach(b => b.onclick = () => select(b.dataset.go, true));
    panel.querySelectorAll('[data-thread]').forEach(b => b.onclick = () => startThread(T.threads.find(t => t.id === b.dataset.thread)));
    panel.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { st.auto = false; stepThread(+b.dataset.step); });
    const au = panel.querySelector('[data-auto]'); if (au) au.onclick = () => { st.auto = !st.auto; st.autoT = performance.now(); renderPanel(); };
    const et = panel.querySelector('[data-endthread]'); if (et) et.onclick = () => { stopThread(false); select(null); };
    const cl = panel.querySelector('[data-clear]'); if (cl) cl.onclick = () => { if (st.thread) stopThread(false); select(null); };
  }

  // ---------- controls ----------
  const ctl = $('.tri-ctl', root);
  function syncControls() { if (!ctl) return; ctl.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.filter || null) === (st.filter || null) && !st.sel && !st.thread)); const nm = ctl.querySelector('[data-names]'); if (nm) nm.setAttribute('aria-pressed', st.names); }
  if (ctl) {
    ctl.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { stopThread(false); st.sel = null; st.filter = b.dataset.filter || null; if (st.filter) flyTo(byId['hub-' + st.filter]); else home(); refresh(); });
    const nm = ctl.querySelector('[data-names]'); if (nm) nm.onclick = () => { st.names = !st.names; syncControls(); };
    const rs = ctl.querySelector('[data-reset]'); if (rs) rs.onclick = () => { stopThread(false); st.filter = null; select(null); };
    const q = ctl.querySelector('input'); const dl = $('#triNames');
    if (dl) dl.innerHTML = nodes.filter(n => n.kind !== 'you').map(n => `<option value="${esc(n.name)}"></option>`).join('');
    if (q) q.addEventListener('change', () => { const v = q.value.trim().toLowerCase(); const n = nodes.find(n => n.name.toLowerCase() === v) || nodes.find(n => n.name.toLowerCase().includes(v)); if (n) { select(n.id, true); q.value = ''; q.blur(); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
  }
  const idx = $('.tri-index', root);
  if (idx) {
    idx.innerHTML = Object.entries(ERA).map(([era, ids]) => `<div><h5>${esc(era)}</h5>${ids.map(id => { const n = byId[id]; const w = n.data.w, s = w.k + w.p + w.f; const top = ['k', 'p', 'f'].sort((a, b) => w[b] - w[a])[0]; return `<button type="button" data-go="${id}"><i style="background:${T.FIELDS[top].color}"></i>${esc(n.name)}<small>${esc(n.data.years)}</small></button>`; }).join('')}</div>`).join('');
    idx.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { select(b.dataset.go, true); stage.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }

  // ---------- input ----------
  const ptrs = new Map(); let down = null, moved = 0, pinch0 = 0, d0 = 0, idle = 0;
  canvas.addEventListener('pointerdown', e => { st.engaged = true; canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); down = { x: e.clientX, y: e.clientY }; moved = 0; idle = 0; view.ty = null; view.tp = null; st.auto = false;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); d0 = view.td; } });
  canvas.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) { hoverAt(e.clientX, e.clientY); return; }
    const p = ptrs.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) view.td = Math.min(baseDist() * 1.6, Math.max(5, d0 * pinch0 / d)); return; }
    view.vy = -dx * 0.005; view.vp = dy * 0.004; view.yaw += view.vy; view.pitch = Math.max(-1.1, Math.min(1.1, view.pitch + view.vp));
  });
  const up = e => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size) return;
    if (moved < 8 && down) { const n = pickAt(down.x, down.y, TOUCH ? 30 : 20); if (n) select(n.id, true); else if (st.sel) select(null); }
    down = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { st.hover = null; canvas.style.cursor = 'grab'; st.engaged = false; });
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !st.engaged && !root.classList.contains('tri-full')) return; e.preventDefault(); view.td = Math.min(baseDist() * 1.6, Math.max(5, view.td * (1 + Math.sign(e.deltaY) * .08))); idle = 0; }, { passive: false });
  const proj = new THREE.Vector3();
  function screenOf(n) { proj.copy(n.pos).applyMatrix4(world.matrixWorld).project(cam); return { x: (proj.x * .5 + .5) * canvas.clientWidth, y: (-proj.y * .5 + .5) * canvas.clientHeight, z: proj.z }; }
  function pickAt(cx, cy, rad) {
    const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; let best = null, bd = rad;
    for (const n of nodes) { const s = screenOf(n); if (s.z > 1) continue; const hit = n.kind === 'hub' ? rad * 1.6 : n.kind === 'you' ? rad * 2.2 : rad; const d = Math.hypot(s.x - x, s.y - y); if (d < hit && d < bd + (n.kind === 'person' ? 0 : 6)) { best = n; bd = d; } }
    return best;
  }
  function hoverAt(cx, cy) { if (TOUCH) return; const n = pickAt(cx, cy, 16); const id = n ? n.id : null; if (id !== st.hover) { st.hover = id; canvas.style.cursor = id ? 'pointer' : 'grab'; } }
  document.addEventListener('keydown', e => { if (!root.contains(document.activeElement) && document.activeElement !== document.body) return; if (e.key === 'Escape' && (st.sel || st.thread)) { stopThread(false); select(null); } });

  if (TOUCH) { const h = $('.tri-hint', root); if (h) h.textContent = 'Swipe sideways to turn. Tap any point.'; }
  const zm = $('.tri-zoom', root);
  if (zm) zm.querySelectorAll('button').forEach(b => b.onclick = () => { view.td = Math.min(baseDist() * 1.6, Math.max(5, view.td * (b.dataset.z === 'in' ? .8 : 1.25))); idle = 0; });
  addEventListener('resize', () => { if (!st.sel && !st.filter && !st.thread) view.td = baseDist(); });

  // ---------- loop ----------
  let visible = false, last = performance.now();
  new IntersectionObserver(es => es.forEach(x => { visible = x.isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(loop); } }), { rootMargin: '120px' }).observe(stage);
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); cam.aspect = w / Math.max(h, 1); cam.updateProjectionMatrix(); } }
  const tmpC = new THREE.Color();
  function loop(now) {
    if (!visible) return; requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000; idle += dt;
    resize();
    // auto-advance a thread
    if (st.thread && st.auto && now - st.autoT > 5200) { if (st.step < st.thread.stops.length - 1) stepThread(1); else { st.auto = false; renderPanel(); } }
    if (!ptrs.size) { view.yaw += view.vy; view.pitch = Math.max(-1.1, Math.min(1.1, view.pitch + view.vp)); view.vy *= .92; view.vp *= .92; }
    if (view.ty != null) view.yaw += (view.ty - view.yaw) * .05; if (view.tp != null) view.pitch += (view.tp - view.pitch) * .05;
    if (idle > 4 && view.ty == null && !st.sel && !st.thread) view.yaw += dt * .05;
    view.t.lerp(view.tt, .06); view.d += (view.td - view.d) * .06;
    cam.position.set(view.t.x + Math.sin(view.yaw) * Math.cos(view.pitch) * view.d, view.t.y + Math.sin(view.pitch) * view.d, view.t.z + Math.cos(view.yaw) * Math.cos(view.pitch) * view.d);
    cam.lookAt(view.t);
    // nodes
    for (const n of nodes) {
      if (!n.halo) continue; const s = nodeState(n), tw = 1 + Math.sin(t * 1.6 + n.phase) * .08;
      const hov = st.hover === n.id; const k = s === -1 ? .16 : s === 2 ? 1.5 : s === 1 ? 1.15 : 1;
      n.halo.material.opacity += (((n.kind === 'hub' ? .9 : .7) * (s === -1 ? .25 : 1)) - n.halo.material.opacity) * .12;
      n.core.material.opacity += ((s === -1 ? .3 : 1) - n.core.material.opacity) * .12;
      const sc = n.size * (hov ? 1.35 : 1) * (s === 2 ? 1.45 : 1) * tw;
      n.halo.scale.setScalar(sc * (n.kind === 'hub' ? 2.6 : 2.2)); n.core.scale.setScalar(sc * (n.kind === 'idea' ? 1.25 : .9));
      if (n.orb) n.orb.material.uniforms.k.value += ((s === -1 ? .3 : 1) - n.orb.material.uniforms.k.value) * .1;
      if (n.kind === 'idea') n.core.material.rotation = t * .4 + n.phase;
      n._k = k;
    }
    rings.forEach(r => { r.rotation.z += dt * r.userData.spin; });
    hearts.forEach((h, i) => { const b = 1 + Math.sin(t * 1.4 + i) * .12; h.scale.setScalar((i % 2 ? 9 : 1.3) * b); });
    for (const o of orbits) { o.g.rotation.z += dt * o.spin; const dim = st.sel || st.thread ? .35 : 1; o.ln.material.opacity += (.32 * dim - o.ln.material.opacity) * .05;
      o.tail.forEach((sp, j) => { const th = o.ph + t * o.v - j * .022; sp.position.set(Math.cos(th) * o.R, Math.sin(th) * o.R * .62, 0); }); }
    for (const q of shoot) { q.t += dt; if (q.t > 1.2) { if (Math.random() < dt * .25) { q.t = 0; q.a.set((Math.random() - .5) * 120, 30 + Math.random() * 40, -60 - Math.random() * 40); q.d.set(-20 - Math.random() * 30, -12 - Math.random() * 10, 0); } q.l.material.opacity = 0; continue; }
      const u = q.t / 1.2, h = q.a.clone().addScaledVector(q.d, u), tl = h.clone().addScaledVector(q.d, -.22); q.l.geometry.attributes.position.array.set([h.x, h.y, h.z, tl.x, tl.y, tl.z]); q.l.geometry.attributes.position.needsUpdate = true; q.l.material.opacity = Math.sin(Math.PI * u) * .9; }
    world.position.y = Math.sin(t * .4) * .25;
    if (holo.userData.mat) { holo.userData.mat.uniforms.t.value = t; const ys = nodeState(youN); holo.userData.mat.uniforms.k.value += ((ys === -1 ? .35 : ys === 2 ? 1.4 : 1) - holo.userData.mat.uniforms.k.value) * .08; }
    holo.rotation.y = t * .25;
    // dust
    for (let i = 0; i < dustN; i++) { for (let j = 0; j < 3; j++) { const o = i * 3 + j; dp[o] += dv[o]; if (Math.abs(dp[o]) > (j === 2 ? 7 : 13)) dv[o] *= -1; } } dg.attributes.position.needsUpdate = true;
    stars.rotation.y = t * .004;
    // pulses
    for (const p of pulses) {
      if (!p.e || p.t >= 1) { p.e = pickEdge(); p.t = 0; p.v = .18 + Math.random() * .3; if (edgeOn(p.e) === 1) p.v *= 1.6; }
      p.t += dt * p.v; const pos = p.e.curve.getPoint(Math.min(1, p.t)); p.s.position.copy(pos);
      const on = edgeOn(p.e); const fade = Math.sin(Math.PI * Math.min(1, p.t));
      p.s.material.color.copy(tmpC.copy(p.e.a.color).lerp(p.e.b.color, p.t)); p.s.material.opacity = fade * (on === 1 ? 1 : on === -1 ? .05 : .55); p.s.scale.setScalar(on === 1 ? .42 : .26);
    }
    if (st.pathCurve && pathLine.visible) pathLine.material.opacity = .65 + Math.sin(t * 3) * .25;
    world.updateMatrixWorld(); renderer.render(scene, cam);
    // labels
    const W = canvas.clientWidth, H = canvas.clientHeight; const boxes = [];
    const pri = n => (n.id === st.sel ? 0 : n.kind === 'hub' ? 1 : st.hover === n.id ? 2 : nodeState(n) >= 1 ? 3 : n.kind === 'you' ? 4 : n.kind === 'idea' ? 5 : 6);
    const order = nodes.slice().sort((x, y) => pri(x) - pri(y));
    for (const n of order) {
      const s = n.kind === 'you' ? screenOf({ pos: HEAD }) : screenOf(n), ns = nodeState(n), el = n.el;
      let show = n.kind === 'hub' || n.kind === 'idea' || n.kind === 'you' || st.names || ns >= 1 || st.hover === n.id;
      if (n.kind === 'idea' && (st.sel || st.thread || st.filter) && ns === -1) show = false;
      if (n.kind === 'person' && TOUCH && !st.names && ns < 1) show = false;
      if (s.z > 1 || s.x < -40 || s.x > W + 40 || s.y < -20 || s.y > H + 20) show = false;
      if (!show) { if (el._v) { el.style.opacity = 0; el.style.pointerEvents = 'none'; el._v = false; } continue; }
      const depth = n.pos.clone().applyMatrix4(world.matrixWorld).distanceTo(cam.position);
      const op = n.kind === 'hub' ? 1 : Math.max(.35, Math.min(1, 1.6 - depth / 40)) * (ns === 2 ? 1 : ns === 1 ? .95 : .8);
      const off = n.kind === 'hub' ? -54 : n.kind === 'you' ? -8 : -16 - n.size * 8 * (30 / view.d);
      const lw = n.name.length * (n.kind === 'hub' ? 12 : n.kind === 'idea' ? 7.8 : n.kind === 'you' ? 8.6 : 6.8) + 14, lh = n.kind === 'hub' ? 30 : 24, bx = s.x - lw / 2, by = s.y + off - lh;
      if (n.kind !== 'hub' && boxes.some(q => bx < q[2] && bx + lw > q[0] && by < q[3] && by + lh > q[1])) { if (el._v) { el.style.opacity = 0; el.style.pointerEvents = 'none'; el._v = false; } continue; }
      boxes.push([bx, by, bx + lw, by + lh]);
      el.style.transform = `translate(${s.x.toFixed(1)}px,${(s.y + off).toFixed(1)}px) translate(-50%,-100%)`;
      el.style.opacity = op.toFixed(2); el.style.pointerEvents = 'auto'; el.classList.toggle('on', ns === 2 || st.hover === n.id); el._v = true;
      el.style.zIndex = n.kind === 'hub' ? 5 : ns === 2 ? 6 : 1;
    }
  }
  paintEdges(); renderPanel(); syncControls(); home(); view.d = view.td * 1.35;
  return { select, startThread };
}
