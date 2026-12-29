import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';

export const REGIONS = ['Neck & head', 'Shoulder', 'Elbow', 'Wrist & hand', 'Upper back & ribs', 'Lower back', 'Hip, pelvis & thigh', 'Knee', 'Lower leg', 'Foot & ankle'];
const BASE = new URL('../model/', import.meta.url).href;

let MAN = null;
async function manifest() { return MAN || (MAN = fetch(BASE + 'manifest.json').then(r => r.json())); }
async function fetchPacked(name) {
  const m = await manifest();
  const bufs = await Promise.all(Array.from({ length: m[name] }, (_, i) => fetch(BASE + name + '.' + i).then(r => { if (!r.ok) throw new Error('model ' + r.status); return r.arrayBuffer(); })));
  const blob = new Blob(bufs);
  const ds = blob.stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(ds).arrayBuffer();
}
async function parseMo(buf) {
  await MeshoptDecoder.ready;
  const dv = new DataView(buf); const hl = dv.getUint32(0, true);
  const H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); const base = 4 + hl;
  const u8 = new Uint8Array(buf);
  return H.map(e => {
    const v = new Uint8Array(e.n * 8); MeshoptDecoder.decodeVertexBuffer(v, e.n, 8, u8.subarray(base + e.v[0], base + e.v[0] + e.v[1]));
    const ix = new Uint32Array(e.i); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(ix.buffer), e.i, 4, u8.subarray(base + e.x[0], base + e.x[0] + e.x[1]));
    const q = new Uint16Array(v.buffer); const p = new Float32Array(e.n * 3);
    for (let k = 0; k < e.n; k++) for (let c = 0; c < 3; c++) p[k * 3 + c] = e.lo[c] + q[k * 4 + c] / 65535 * e.sc[c];
    let ao = null, reg = null;
    if (e.a) { const a = new Uint8Array(e.n * 4); MeshoptDecoder.decodeVertexBuffer(a, e.n, 4, u8.subarray(base + e.a[0], base + e.a[0] + e.a[1])); ao = new Uint8Array(e.n); reg = new Uint8Array(e.n); for (let k = 0; k < e.n; k++) { ao[k] = a[k * 4]; reg[k] = a[k * 4 + 1]; } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setIndex(new THREE.BufferAttribute(e.n < 65536 ? Uint16Array.from(ix) : ix, 1));
    g.computeVertexNormals();
    return { name: e.name, geo: g, n: e.n, ao, reg };
  });
}
let bodyP = null, anatP = null;
export function loadBody() { return bodyP || (bodyP = fetchPacked('body').then(parseMo).then(a => a[0])); }
export function loadAnatomy() {
  return anatP || (anatP = Promise.all([fetchPacked('anatomy').then(parseMo), fetch(BASE + 'anatomy_paths.json').then(r => r.json())])
    .then(([meshes, paths]) => {
      const tubes = {};
      for (const t of paths.tubes) {
        const curve = new THREE.CatmullRomCurve3(t.p.map(p => new THREE.Vector3(p[0], p[1], p[2])));
        const g = new THREE.TubeGeometry(curve, Math.max(12, t.p.length * 10), t.r, 8, false);
        (tubes[t.n] = tubes[t.n] || []).push(g);
      }
      const nodes = {};
      const sph = new THREE.SphereGeometry(1, 14, 10);
      for (const n of paths.nodes) (nodes[n.n] = nodes[n.n] || []).push(n);
      return { meshes, tubes, nodes, sph };
    }));
}

const COLORS = {
  skeleton: '#E7E0CD', brain: '#D7A3AE', cerebellum: '#C88E9B', brainstem: '#C88E9B', heart: '#A8323E', lung_l: '#E0AEB3', lung_r: '#E0AEB3',
  liver: '#7E3B34', gallbladder: '#6F8C3E', stomach: '#D9A27E', spleen: '#7A3048', pancreas: '#E2C08D', kidney_l: '#8E3B3B', kidney_r: '#8E3B3B',
  adrenal_l: '#E3B23C', adrenal_r: '#E3B23C', bladder: '#E6C46A', reproductive: '#C48FB0', thyroid: '#B5546A', thymus: '#D9B8C4', larynx: '#C9C2E3', diaphragm: '#B86A72',
  arteries: '#B4323F', veins: '#3F63A8', 'spinal-cord': '#E5CA4F', 'peripheral-nerves': '#E5CA4F', 'cranial-nerves': '#E5CA4F', autonomic: '#C9D86B',
  'lymph-vessels': '#7FB069', 'lymph-nodes': '#7FB069', tonsils: '#7FB069', trachea: '#9EC3DD', bronchi: '#9EC3DD', 'nasal-cavity': '#9EC3DD',
  esophagus: '#D9A27E', 'oral-cavity': '#D98F8F', 'small-intestine': '#E3A98F', 'large-intestine': '#C4876A', ureters: '#E6C46A', urethra: '#E6C46A',
  'salivary-glands': '#E2C08D', pituitary: '#9A86B8', hypothalamus: '#9A86B8', pineal: '#9A86B8', parathyroid: '#9A86B8', 'pancreatic-islets': '#9A86B8', gonads: '#C48FB0',
};
const FOCUS = {
  full: { t: [0, 0.9, 0.04], d: 4.7, yaw: null }, head: { t: [0, 1.64, 0.06], d: 1.2, yaw: 0.5 }, neck: { t: [0, 1.52, 0.03], d: 1.05, yaw: 0.4 },
  chest: { t: [0, 1.3, 0.04], d: 1.5, yaw: 0.25 }, abdomen: { t: [0, 1.08, 0.04], d: 1.45, yaw: 0.25 }, pelvis: { t: [0, 0.92, 0.03], d: 1.45, yaw: 0.25 },
  arm: { t: [0.3, 1.22, 0.06], d: 1.75, yaw: 0.75 }, hand: { t: [0.5, 1.03, 0.26], d: 0.85, yaw: 0.95 }, leg: { t: [0.12, 0.48, 0.02], d: 2.4, yaw: 0.35 },
  knee: { t: [0.15, 0.52, 0.02], d: 1.0, yaw: 0.45 }, foot: { t: [0.2, 0.07, 0.1], d: 0.85, yaw: 0.7 }, spine: { t: [0, 1.2, -0.02], d: 2.1, yaw: Math.PI * 0.85 },
};
const REGION_FOCUS = ['head', 'arm', 'arm', 'hand', 'chest', 'abdomen', 'pelvis', 'knee', 'leg', 'foot'];

function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(10,18,36,.38)'); g.addColorStop(1, 'rgba(10,18,36,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const ghostMat = (col, op) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(col) }, op: { value: op } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'uniform vec3 c; uniform float op; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(vN,vV)),2.4); gl_FragColor=vec4(c, f*op+0.03); }'
});


// Porcelain-statue skin: soft sheen, lilac shadow tint and a pistachio rim light.
function skinMat(dark) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, metalness: 0, sheen: 0.55, sheenRoughness: 0.6, sheenColor: new THREE.Color(dark ? '#C9B8E6' : '#D9CCEB'), clearcoat: 0.12, clearcoatRoughness: 0.5 });
  m.onBeforeCompile = sh => {
    sh.uniforms.rimC = { value: new THREE.Color(dark ? '#9DC183' : '#557E44') };
    sh.uniforms.rimK = { value: dark ? 0.55 : 0.22 };
    sh.fragmentShader = 'uniform vec3 rimC; uniform float rimK;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);\n totalEmissiveRadiance += rimC * rimF * rimK;');
  };
  return m;
}

export function createBody(canvas, opts = {}) {
  const o = Object.assign({ theme: 'light', autoRotate: true, interactive: false, multi: true, distance: 4.6, target: [0, 0.93, 0], yaw: 0.35 }, opts);
  const dark = o.theme === 'dark';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = dark ? 1.05 : 1.0;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.02, 30);
  const rig = new THREE.Group(); scene.add(rig);
  scene.add(new THREE.HemisphereLight(0xffffff, dark ? 0x1b2a4a : 0xb8c2b0, dark ? 0.9 : 1.05));
  const key = new THREE.DirectionalLight(0xffffff, dark ? 2.0 : 2.2); key.position.set(2.2, 3.2, 3.0); scene.add(key);
  const rim = new THREE.DirectionalLight(dark ? 0xb9d79a : 0x9fb6e0, dark ? 1.6 : 1.1); rim.position.set(-2.6, 1.8, -2.4); scene.add(rim);
  const fill = new THREE.DirectionalLight(dark ? 0x8e7bb8 : 0xd6cbe6, 0.55); fill.position.set(-2.5, 0.6, 2.0); scene.add(fill);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.001; rig.add(shadow);

  const st = { sel: new Set(), hint: new Set(), hover: -1, ready: false, system: null, sysColor: '#9DC183', focusKeys: null };
  const view = { yaw: o.yaw, vYaw: 0, t: new THREE.Vector3(...o.target), d: o.distance, tt: new THREE.Vector3(...o.target), td: o.distance, tyaw: null };
  let body = null, bodyMesh = null, solidMat = null, ghost = null, baseCol = new THREE.Color(dark ? '#D9B59B' : '#DDBBA2');
  const SEL = new THREE.Color('#9DC183'), HOV = new THREE.Color('#B9A8D6'), HINT = new THREE.Color('#C7DBB4');
  let anat = null; const parts = {};          // name -> [Object3D]

  function paint() {
    if (!body) return;
    const col = bodyMesh.geometry.getAttribute('color'); const a = col.array;
    const sysBody = st.system && st.bodyColor; const bc = sysBody ? new THREE.Color(st.bodyColor) : baseCol;
    for (let i = 0; i < body.n; i++) {
      const r = body.reg[i]; let c = bc;
      if (!st.system) { if (st.sel.has(r)) c = SEL; else if (r === st.hover) c = HOV; else if (st.hint.has(r)) c = HINT; }
      const ao = body.ao[i] / 255; const k = 0.2 + 0.8 * ao;
      a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k;
    }
    col.needsUpdate = true;
  }

  loadBody().then(b => {
    body = b;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', b.geo.getAttribute('position')); g.setAttribute('normal', b.geo.getAttribute('normal')); g.setIndex(b.geo.getIndex());
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b.n * 3), 3));
    solidMat = skinMat(dark);
    bodyMesh = new THREE.Mesh(g, solidMat); rig.add(bodyMesh);
    ghost = ghostMat(dark ? '#AFC4E6' : '#3F63A8', dark ? 0.75 : 0.55);
    paint(); st.ready = true; canvas.classList.add('ready'); o.onReady && o.onReady();
  }).catch(e => { console.error(e); canvas.parentElement && canvas.parentElement.classList.add('no3d'); });

  // ---------- systems ----------
  async function ensureAnatomy() {
    if (anat) return anat;
    anat = await loadAnatomy();
    const mk = (name, geo) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COLORS[name] || '#C9B6D9', roughness: 0.5, metalness: 0.0, transparent: true, opacity: 1 })); m.userData.st = name; m.visible = false; rig.add(m); (parts[name] = parts[name] || []).push(m); };
    for (const m of anat.meshes) mk(m.name, m.geo);
    for (const [n, gs] of Object.entries(anat.tubes)) for (const g of gs) mk(n, g);
    for (const [n, list] of Object.entries(anat.nodes)) for (const nd of list) { const m = new THREE.Mesh(anat.sph, new THREE.MeshStandardMaterial({ color: COLORS[n] || '#9A86B8', roughness: 0.4, transparent: true })); m.position.set(...nd.c); m.scale.setScalar(nd.r); m.userData.st = n; m.visible = false; rig.add(m); (parts[n] = parts[n] || []).push(m); }
    return anat;
  }
  async function setSystem(sys) {
    st.system = sys ? sys.id : null; st.sysStructs = sys ? new Set(sys.st) : null;
    if (!sys) { for (const arr of Object.values(parts)) arr.forEach(m => m.visible = false); if (bodyMesh) { bodyMesh.material = solidMat; } st.bodyColor = null; paint(); return; }
    if (sys.st.includes('body')) {
      st.bodyColor = sys.id === 'muscular' ? '#C77A80' : '#EAD8CB';
      if (bodyMesh) bodyMesh.material = solidMat; paint();
      for (const arr of Object.values(parts)) arr.forEach(m => m.visible = false);
      return;
    }
    await ensureAnatomy();
    st.bodyColor = null; if (bodyMesh) bodyMesh.material = ghost;
    for (const [n, arr] of Object.entries(parts)) arr.forEach(m => { m.visible = st.sysStructs.has(n) || (sys.ghostSkeleton && n === 'skeleton'); m.material.opacity = (sys.ghostSkeleton && n === 'skeleton' && !st.sysStructs.has(n)) ? 0.18 : 1; m.material.depthWrite = m.material.opacity > 0.9; });
    paint();
  }
  function focusItem(structs, focusKey) {
    if (structs && st.sysStructs) {
      const S = new Set(structs);
      for (const [n, arr] of Object.entries(parts)) arr.forEach(m => { if (!m.visible) return; const on = S.has(n) || S.has('body'); m.material.opacity = on ? 1 : 0.16; m.material.depthWrite = on; m.material.emissive && m.material.emissive.set(on && S.size < 4 ? '#2a2a10' : '#000000'); });
    } else if (st.sysStructs) {
      for (const arr of Object.values(parts)) arr.forEach(m => { if (m.visible) { m.material.opacity = 1; m.material.depthWrite = true; m.material.emissive && m.material.emissive.set('#000000'); } });
    }
    focus(focusKey || 'full');
  }
  function focus(key) {
    const f = FOCUS[key] || FOCUS.full;
    view.tt.set(...f.t); view.td = f.d * (o.zoomScale || 1);
    if (f.yaw != null) view.tyaw = f.yaw; else view.tyaw = null;
  }

  // ---------- sizing / loop ----------
  let W = 0, Hh = 0, visible = true, raf = 0, last = performance.now(), idle = 0;
  let dragging = false, downX = 0, downY = 0, lastX = 0, moved = 0, pid = null;
  function resize() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); Hh = Math.max(1, r.height);
    renderer.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }, { rootMargin: '100px' }).observe(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop() {
    raf = 0; if (!visible) return;
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; idle += dt;
    if (!dragging) {
      if (view.tyaw != null) { let d = view.tyaw - view.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); view.yaw += d * Math.min(1, dt * 3); if (Math.abs(d) < 0.002) view.tyaw = null; }
      else { view.yaw += view.vYaw * dt; view.vYaw *= Math.pow(0.04, dt); if (o.autoRotate && !reduce && idle > 2.5) view.yaw += dt * 0.22; }
    }
    view.t.lerp(view.tt, Math.min(1, dt * 3.2)); view.d += (view.td - view.d) * Math.min(1, dt * 3.2);
    rig.rotation.y = view.yaw;
    const elev = o.elev != null ? o.elev : 0.06;
    cam.position.set(view.t.x, view.t.y + view.d * Math.sin(elev), view.t.z + view.d * Math.cos(elev));
    cam.lookAt(view.t);
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  }
  loop();

  // ---------- interaction ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(ev) {
    const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    if (st.system && st.sysStructs && !st.bodyColor) {
      const vis = []; for (const arr of Object.values(parts)) arr.forEach(m => m.visible && vis.push(m));
      const h = ray.intersectObjects(vis, false)[0]; return h ? { st: h.object.userData.st } : null;
    }
    if (!bodyMesh) return null;
    const h = ray.intersectObject(bodyMesh, false)[0]; if (!h) return null;
    return { reg: body.reg[h.face.a] };
  }
  canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; downX = lastX = e.clientX; downY = e.clientY; pid = e.pointerId; canvas.setPointerCapture(pid); idle = 0; view.tyaw = null; });
  canvas.addEventListener('pointermove', e => {
    if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); view.yaw += dx * 0.009; view.vYaw = dx * 0.009 * 60; idle = 0; return; }
    if (!o.interactive || st.system || !st.ready) return;
    const p = pick(e); const h = p ? p.reg : -1;
    if (h !== st.hover) { st.hover = h; paint(); canvas.style.cursor = h >= 0 ? 'pointer' : 'grab'; o.onHover && o.onHover(h >= 0 ? REGIONS[h] : null); }
  });
  const up = e => {
    if (!dragging) return; dragging = false; try { canvas.releasePointerCapture(pid); } catch (_) { }
    if (moved < 6 && Math.abs(e.clientY - downY) < 6 && o.interactive) {
      const p = pick(e); if (!p) return;
      if (p.st != null) { o.onPickStructure && o.onPickStructure(p.st); return; }
      const r = p.reg; if (r == null) return;
      if (o.multi) { st.sel.has(r) ? st.sel.delete(r) : st.sel.add(r); } else { st.sel = new Set(st.sel.has(r) ? [] : [r]); }
      st.hint = new Set(); paint(); o.onChange && o.onChange([...st.sel].map(i => REGIONS[i]));
    }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (st.hover !== -1 && !dragging) { st.hover = -1; paint(); o.onHover && o.onHover(null); } });
  if (o.zoom) canvas.addEventListener('wheel', e => { e.preventDefault(); view.td = Math.min(6, Math.max(0.6, view.td * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });

  return {
    regions: REGIONS,
    setSelected(names) { st.hint = new Set(); st.sel = new Set((names || []).map(n => REGIONS.indexOf(n)).filter(i => i >= 0)); paint(); },
    highlight(names) { st.hint = new Set((names || []).map(n => REGIONS.indexOf(n)).filter(i => i >= 0)); paint(); if (names && names.length === 1 && o.focusOnHighlight) focus(REGION_FOCUS[REGIONS.indexOf(names[0])]); },
    setSystem, focusItem, focus,
    reset() { focus('full'); },
  };
}
