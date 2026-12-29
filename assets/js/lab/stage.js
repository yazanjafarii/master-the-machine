// Shared 3D stage for the Trilogy prototypes: renderer, orbit camera, tap picking, labels.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
export { THREE };
export const T = window.TRILOGY;
export const COL = { k: new THREE.Color(T.FIELDS.k.color), p: new THREE.Color(T.FIELDS.p.color), f: new THREE.Color(T.FIELDS.f.color) };
export const byId = Object.fromEntries(T.people.map(p => [p.id, p]));
export const ideaById = Object.fromEntries(T.ideas.map(i => [i.id, i]));
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function top(p) { return ['k', 'p', 'f'].sort((a, b) => p.w[b] - p.w[a])[0]; }
export function mix(w) { const s = w.k + w.p + w.f; return new THREE.Color(COL.k.r * w.k / s + COL.p.r * w.p / s + COL.f.r * w.f / s, COL.k.g * w.k / s + COL.p.g * w.p / s + COL.f.g * w.f / s, COL.k.b * w.k / s + COL.p.b * w.p / s + COL.f.b * w.f / s); }
export function year(p) {
  const s = p.years, bc = / BC/.test(s.split('–')[0] + (s.includes('–') ? '' : s));
  const cen = s.match(/(\d+)(st|nd|rd|th) century/); if (cen) return (bc ? -1 : 1) * (+cen[1] * 100 - 50);
  const n = s.match(/\d{1,4}/); if (!n) return 1990; let y = +n[0];
  if (/born/.test(s)) return y; if (/theory/.test(s)) return 1925;
  return bc ? -y : y;
}
export function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
export function glowTex(hard) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  if (hard) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(.6, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const GLOW = () => (glowTex._g = glowTex._g || glowTex(false)), CORE = () => (glowTex._c = glowTex._c || glowTex(true));
export function sprite(color, size, hard, op = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hard ? CORE() : GLOW(), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size); return s;
}
export function stars(scene, n = 1600, r0 = 60, r1 = 150) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), r = rng('st' + n);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, th = r() * 6.283, rad = r0 + r() * (r1 - r0), s = Math.sqrt(1 - u * u); p.set([Math.cos(th) * s * rad, u * rad, Math.sin(th) * s * rad], i * 3); const k = .3 + r() * .7; c.set([k, k, k * 1.05], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: .6, map: CORE(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m); return m;
}

/* Stage: one canvas + label layer. nodes: [{id, pos(Vector3), name, kind, el}] picked by screen distance. */
export class Stage {
  constructor(root, opts = {}) {
    this.root = root; this.canvas = root.querySelector('canvas'); this.labels = root.querySelector('.lab-labels');
    this.touch = matchMedia('(pointer: coarse)').matches;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(opts.bg || '#060A14');
    this.scene = new THREE.Scene(); if (opts.fog) this.scene.fog = new THREE.FogExp2(opts.bg || '#060A14', opts.fog);
    this.cam = new THREE.PerspectiveCamera(opts.fov || 45, 1, .05, 600);
    this.view = Object.assign({ yaw: 0, pitch: .08, d: 30, t: new THREE.Vector3(), minD: 4, maxD: 80, pitchMin: -1.2, pitchMax: 1.2 }, opts.view || {});
    this.goal = { yaw: null, pitch: null, d: this.view.d, t: this.view.t.clone() };
    this.nodes = []; this.hover = null; this.sel = null; this.onPick = null; this.onFrame = null; this.pan = opts.pan || null; this.autoSpin = opts.autoSpin ?? .04;
    this._input(); this.active = false; this.idle = 0; this.vy = 0; this.vp = 0;
  }
  addNode(n) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'lab-lab ' + (n.kind || ''); el.tabIndex = -1; el.innerHTML = esc(n.label || n.name);
    if (n.color) el.style.setProperty('--c', '#' + n.color.getHexString());
    el.onclick = e => { e.stopPropagation(); this.onPick && this.onPick(n); };
    this.labels.appendChild(el); n.el = el; this.nodes.push(n); return n;
  }
  flyTo(p, d) { this.goal.t.copy(p); if (d) this.goal.d = d; }
  screen(p) { const v = p.clone().project(this.cam); return { x: (v.x * .5 + .5) * this.canvas.clientWidth, y: (-v.y * .5 + .5) * this.canvas.clientHeight, z: v.z }; }
  pickAt(cx, cy) {
    const rc = this.canvas.getBoundingClientRect(), x = cx - rc.left, y = cy - rc.top; let best = null, bd = this.touch ? 30 : 20;
    for (const n of this.nodes) { if (n.hidden) continue; const s = this.screen(n.world ? n.world() : n.pos); if (s.z > 1) continue; const d = Math.hypot(s.x - x, s.y - y) - (n.hit || 0); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  _input() {
    const c = this.canvas, ptr = new Map(); let down = null, moved = 0, p0 = 0, d0 = 0;
    c.addEventListener('pointerdown', e => { this.engaged = true; c.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); down = { x: e.clientX, y: e.clientY }; moved = 0; this.idle = 0; this.goal.yaw = this.goal.pitch = null; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; p0 = Math.hypot(a.x - b.x, a.y - b.y); d0 = this.goal.d; } });
    c.addEventListener('pointermove', e => {
      if (!ptr.has(e.pointerId)) { if (!this.touch) { const n = this.pickAt(e.clientX, e.clientY); this.hover = n; c.style.cursor = n ? 'pointer' : 'grab'; } return; }
      const p = ptr.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); this.goal.d = Math.min(this.view.maxD, Math.max(this.view.minD, d0 * p0 / Math.max(d, 1))); return; }
      if (this.pan) { this.pan(dx, dy); return; }
      this.vy = -dx * .005; this.vp = dy * .004; this.view.yaw += this.vy; this.view.pitch = Math.max(this.view.pitchMin, Math.min(this.view.pitchMax, this.view.pitch + this.vp));
    });
    const up = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (ptr.size) return; if (moved < 8 && down) { const n = this.pickAt(down.x, down.y); this.onPick && this.onPick(n); } down = null; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => { this.hover = null; this.engaged = false; });
    c.addEventListener('wheel', e => { if (!this.engaged && !e.ctrlKey) return; e.preventDefault(); this.goal.d = Math.min(this.view.maxD, Math.max(this.view.minD, this.goal.d * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });
  }
  start() { if (this.active) return; this.active = true; this.last = performance.now(); const loop = now => { if (!this.active) return; requestAnimationFrame(loop); this.frame(now); }; requestAnimationFrame(loop); }
  stop() { this.active = false; }
  frame(now) {
    const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; this.idle += dt; const v = this.view, g = this.goal, c = this.canvas;
    const w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.floor(w * this.renderer.getPixelRatio())) { this.renderer.setSize(w, h, false); this.cam.aspect = w / Math.max(h, 1); this.cam.updateProjectionMatrix(); }
    v.yaw += this.vy; v.pitch = Math.max(v.pitchMin, Math.min(v.pitchMax, v.pitch + this.vp)); this.vy *= .9; this.vp *= .9;
    if (g.yaw != null) v.yaw += (g.yaw - v.yaw) * .05; if (g.pitch != null) v.pitch += (g.pitch - v.pitch) * .05;
    if (this.idle > 4 && this.autoSpin && !this.sel) v.yaw += dt * this.autoSpin;
    v.t.lerp(g.t, .06); v.d += (g.d - v.d) * .06;
    this.cam.position.set(v.t.x + Math.sin(v.yaw) * Math.cos(v.pitch) * v.d, v.t.y + Math.sin(v.pitch) * v.d, v.t.z + Math.cos(v.yaw) * Math.cos(v.pitch) * v.d); this.cam.lookAt(v.t);
    this.onFrame && this.onFrame(now / 1000, dt);
    this.renderer.render(this.scene, this.cam);
    // labels: collision-avoided
    const boxes = [];
    const pri = n => (n === this.sel ? 0 : n.always ? 1 : n === this.hover ? 2 : n.lit ? 3 : 5);
    for (const n of this.nodes.slice().sort((a, b) => pri(a) - pri(b))) {
      const el = n.el, show = !n.hidden && (n.always || n === this.hover || n === this.sel || n.lit || this.showAll);
      const p = n.world ? n.world() : n.pos, s = this.screen(p);
      if (!show || s.z > 1 || s.x < -30 || s.x > w + 30 || s.y < -10 || s.y > h + 10) { if (el._v) { el.style.opacity = 0; el.style.pointerEvents = 'none'; el._v = 0; } continue; }
      const lw = (n.label || n.name).length * 7 + 14, lh = 22, bx = s.x - lw / 2, by = s.y - (n.off || 14) - lh;
      if (!n.always && boxes.some(q => bx < q[2] && bx + lw > q[0] && by < q[3] && by + lh > q[1])) { if (el._v) { el.style.opacity = 0; el.style.pointerEvents = 'none'; el._v = 0; } continue; }
      boxes.push([bx, by, bx + lw, by + lh]);
      el.style.transform = `translate(${s.x.toFixed(1)}px,${(s.y - (n.off || 14)).toFixed(1)}px) translate(-50%,-100%)`;
      el.style.opacity = n === this.sel ? 1 : n.dim ? .35 : .92; el.style.pointerEvents = 'auto'; el.classList.toggle('on', n === this.sel || n === this.hover); el._v = 1;
    }
  }
}

/* Info card for a thinker, shared by the prototypes */
export function personCard(p, extra = '') {
  const s = p.w.k + p.w.p + p.w.f;
  return `<p class="lab-k">${esc(p.years)}</p><h3>${esc(p.name)}</h3>
  <div class="lab-bars">${['k', 'p', 'f'].map(f => `<div style="--c:${T.FIELDS[f].color}"><span>${T.FIELDS[f].name}</span><i><b style="width:${Math.round(p.w[f] / s * 100)}%"></b></i></div>`).join('')}</div>
  <p class="lab-big">${esc(p.idea)}</p><p>${esc(p.bridge)}</p>
  <div class="lab-chips">${p.ideas.map(i => `<span class="idea">${esc(ideaById[i].name)}</span>`).join('')}</div>
  ${p.links.length ? `<p class="lab-k" style="margin-top:14px">Connected</p><div class="lab-chips">${p.links.map(l => byId[l] ? `<button type="button" data-go="${l}">${esc(byId[l].name)}</button>` : '').join('')}</div>` : ''}${extra}`;
}
