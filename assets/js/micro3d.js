// Close-up 3D views for structures too small to see on the whole body: alveoli, nephron, capillaries,
// bone tissue, muscle, skin, blood and a synovial joint. Built from our own procedural geometry.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const MAP = { alveoli: 'alveoli', pleura: 'alveoli', nephrons: 'nephron', capillaries: 'capillaries', 'bone-tissue': 'bone', 'skeletal-muscle': 'muscle', 'cardiac-muscle': 'muscle', 'smooth-muscle': 'muscle', fascia: 'muscle',
  epidermis: 'skin', dermis: 'skin', hypodermis: 'skin', 'hair-follicles': 'skin', 'skin-glands': 'skin', blood: 'blood', 'white-blood-cells': 'blood', joints: 'joint', cartilage: 'joint', 'tendons-ligaments': 'joint' };
export const hasMicro = id => !!MAP[id];

let R = null, cssReady = null; // shared renderer state
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = {}) => { const { clearcoat, sheen, ...rest } = o; return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: 0 }, rest)); };
const tube = (pts, r, m, seg) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg || Math.max(24, pts.length * 12), r, 10, false), m);
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const flowers = [];   // things that move each frame: {t, fn}

function label(text, pos, sub) { R.labels.push({ text, sub, pos: pos.clone() }); }

/* ---------- scenes ---------- */
const SCENES = {
  alveoli(g, it) {
    const sacM = mat('#e9a6ad', { transparent: true, opacity: .82, roughness: .35, sheen: .8, side: THREE.DoubleSide });
    const ductM = mat('#dc8e98', { roughness: .4 });
    const art = new THREE.Color('#c0262f'), ven = new THREE.Color('#3a4fa8');
    g.add(tube([V(0, -3.4, 0), V(0, -2.2, 0), V(0, -1.3, 0)], .34, ductM));
    label('Bronchiole', V(0, -3, 0), 'smallest airway');
    const ends = [V(-1.5, .6, .3), V(1.4, .7, -.2), V(.1, 1.6, -.6)];
    ends.forEach((e, k) => {
      g.add(tube([V(0, -1.3, 0), V(e.x * .4, -.6, e.z * .4), e.clone().multiplyScalar(.75)], .2, ductM));
      const n = 8 + k;
      for (let i = 0; i < n; i++) {
        const u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1), rr = .78;
        const c = e.clone().add(V(Math.sin(v) * Math.cos(u) * rr, Math.cos(v) * rr * .9 + .15, Math.sin(v) * Math.sin(u) * rr));
        const s = new THREE.Mesh(new THREE.SphereGeometry(.42 + rnd() * .12, 28, 20), sacM); s.position.copy(c); g.add(s);
        // capillaries wrapping each sac: arcs coloured from oxygen-poor blue to oxygen-rich red
        for (let a = 0; a < 3; a++) {
          const ax = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), perp = V(1, 0, 0).cross(ax).normalize(), pts = [];
          for (let t = 0; t <= 1.001; t += .1) { const ang = -1.2 + t * 2.4, q = perp.clone().applyAxisAngle(ax, ang).multiplyScalar(.5); pts.push(c.clone().add(q)); }
          const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .028, 5, false), cols = [], pc = geo.attributes.position.count;
          for (let j = 0; j < pc; j++) { const f = Math.floor(j / 6) / 20; const cc = ven.clone().lerp(art, f); cols.push(cc.r, cc.g, cc.b); }
          geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
          g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 })));
          if (a === 0 && i % 2 === 0) flowers.push({ curve: new THREE.CatmullRomCurve3(pts), t: rnd() });
        }
      }
    });
    // gas particles: O2 (red) moving into the blood, CO2 (blue) moving out
    const pg = new THREE.SphereGeometry(.05, 8, 6), O = new THREE.MeshBasicMaterial({ color: '#ff5a5a' }), Cb = new THREE.MeshBasicMaterial({ color: '#6fa8ff' });
    for (let i = 0; i < 70; i++) { const e = ends[i % 3], o2 = i % 2 === 0, m = new THREE.Mesh(pg, o2 ? O : Cb); g.add(m);
      const a = e.clone().add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.6)), b = a.clone().add(a.clone().sub(e).normalize().multiplyScalar(.7));
      flowers.push({ m, a: o2 ? a : b, b: o2 ? b : a, t: rnd(), sp: .25 + rnd() * .2 }); }
    label('Alveoli', ends[0].clone().add(V(-.6, .8, 0)), 'about 480 million air sacs');
    label('Capillary', ends[1].clone().add(V(.8, .6, 0)), 'one cell thick');
    label('O₂ in, CO₂ out', ends[2].clone().add(V(0, 1.2, 0)));
    R.note = 'Oxygen (red dots) crosses the paper-thin wall into the blood; carbon dioxide (blue dots) moves out into the air to be breathed away.';
  },

  nephron(g) {
    const red = mat('#c3313b'), yel = mat('#e6c36a'), pur = mat('#8b78b8'), cap = mat('#f0d2c4', { transparent: true, opacity: .38, side: THREE.DoubleSide });
    // glomerulus: a ball of tangled capillary loops inside Bowman's capsule
    const pts = []; let p = V(0, 2.2, 0);
    for (let i = 0; i < 90; i++) { p = p.clone().add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.35)); const d = p.clone().sub(V(0, 2.2, 0)); if (d.length() > .62) p = V(0, 2.2, 0).add(d.setLength(.62)); pts.push(p); }
    g.add(tube(pts, .055, red, 600));
    const cup = new THREE.Mesh(new THREE.SphereGeometry(.85, 32, 20, 0, Math.PI * 2, .55, Math.PI - .55), cap); cup.position.set(0, 2.2, 0); cup.rotation.z = Math.PI; g.add(cup);
    g.add(tube([V(-2.2, 3.4, 0), V(-1.2, 3, 0), V(-.35, 2.6, 0)], .09, red)); g.add(tube([V(.35, 2.65, 0), V(1.2, 3.1, 0), V(2.2, 3.4, 0)], .07, red));
    // proximal convoluted tubule, loop of Henle, distal tubule, collecting duct
    const pct = []; for (let t = 0; t <= 1; t += .02) pct.push(V(.4 + t * 1.6 + Math.sin(t * 22) * .25, 1.6 - t * .9 + Math.cos(t * 17) * .2, Math.sin(t * 13) * .35));
    g.add(tube([V(0, 1.45, 0), ...pct], .11, yel, 300));
    const e = pct[pct.length - 1];
    const loop = [e, V(e.x + .1, -1, 0), V(e.x + .15, -3.2, 0), V(e.x + .6, -3.5, 0), V(e.x + 1, -3.2, 0), V(e.x + .95, -1, 0), V(e.x + .7, .8, .3)];
    g.add(tube(loop, .09, mat('#e4a85a'), 220));
    const dct = []; const s0 = loop[loop.length - 1]; for (let t = 0; t <= 1; t += .03) dct.push(V(s0.x + t * 1.2 + Math.sin(t * 18) * .2, s0.y + .4 + Math.cos(t * 15) * .2, .3 + Math.sin(t * 11) * .3));
    g.add(tube([s0, ...dct], .1, mat('#d9b04f'), 200));
    const cd = dct[dct.length - 1]; g.add(tube([cd, V(cd.x + .4, cd.y, 0), V(cd.x + .5, -1.5, 0), V(cd.x + .5, -4, 0)], .17, pur));
    label('Glomerulus', V(0, 2.2, .9), 'filters blood'); label("Bowman's capsule", V(-.9, 1.5, 0)); label('Proximal tubule', pct[20], 'reabsorbs ~65%');
    label('Loop of Henle', V(e.x + .6, -3.4, 0), 'concentrates urine'); label('Distal tubule', dct[12]); label('Collecting duct', V(cd.x + .5, -3.2, 0));
    R.note = 'About a million nephrons per kidney filter roughly 180 litres of fluid a day and send back almost all of it, leaving 1–2 litres of urine.';
  },

  capillaries(g) {
    const A = new THREE.Color('#c62d36'), Vn = new THREE.Color('#3c4fae'), curves = [];
    g.add(tube([V(-4, .2, 0), V(-3, .1, 0), V(-2.2, 0, 0)], .32, mat('#c62d36'))); g.add(tube([V(2.2, 0, 0), V(3, .1, 0), V(4, .2, 0)], .36, mat('#3c4fae')));
    for (let i = 0; i < 16; i++) {
      const y0 = (rnd() - .5) * 2.6, z0 = (rnd() - .5) * 2.2, pts = [V(-2.2, 0, 0)];
      for (let k = 1; k < 6; k++) pts.push(V(-2.2 + k * .73, y0 * Math.sin(k / 6 * Math.PI) + (rnd() - .5) * .3, z0 * Math.sin(k / 6 * Math.PI) + (rnd() - .5) * .3));
      pts.push(V(2.2, 0, 0)); const cv = new THREE.CatmullRomCurve3(pts); curves.push(cv);
      const geo = new THREE.TubeGeometry(cv, 60, .05, 6, false), cols = [], n = geo.attributes.position.count;
      for (let j = 0; j < n; j++) { const f = Math.floor(j / 7) / 60, c = A.clone().lerp(Vn, f); cols.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .85, roughness: .35 })));
    }
    const rbc = rbcGeo(.09), rm = mat('#b31e28', { roughness: .5 });
    for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(rbc, rm); g.add(m); flowers.push({ m, curve: curves[i % curves.length], t: rnd(), sp: .08 + rnd() * .05, spin: rnd() * 6 }); }
    label('Arteriole', V(-3.4, .6, 0), 'oxygen-rich'); label('Capillary bed', V(0, 1.9, 0), '5–10 µm wide'); label('Venule', V(3.4, .7, 0), 'oxygen-poor');
    R.note = 'Capillaries are so narrow that red blood cells pass in single file, giving oxygen time to diffuse out to the tissues.';
  },

  bone(g) {
    const lam = [mat('#efe4cc'), mat('#e2d3b2')], canal = mat('#b8323a'), spongy = mat('#e8d9ba'), marrow = mat('#b4454b', { roughness: .7 });
    const peri = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 3, 64, 1, true, 0, Math.PI * 1.5), mat('#d9a7a0', { side: THREE.DoubleSide })); g.add(peri);
    // osteons in the compact ring
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 1.5 + .06, r = 2.45 + (i % 2) * .3, x = Math.cos(a) * r, z = Math.sin(a) * r;
      for (let k = 4; k >= 1; k--) { const c = new THREE.Mesh(new THREE.CylinderGeometry(k * .1, k * .1, 3 - (4 - k) * .12, 24), lam[k % 2]); c.position.set(x, 0, z); g.add(c); }
      const v = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3.2, 8), canal); v.position.set(x, 0, z); g.add(v); }
    // spongy bone: a lattice of trabeculae, red marrow between
    const mr = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 2.9, 48, 1, false, 0, Math.PI * 1.5), marrow); g.add(mr);
    for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 1.5, r = rnd() * 1.9, p = V(Math.cos(a) * r, (rnd() - .5) * 2.8, Math.sin(a) * r), q = p.clone().add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.9));
      const d = q.clone().sub(p), len = d.length(), cyl = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, len, 6), spongy); cyl.position.copy(p).add(q).multiplyScalar(.5); cyl.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(cyl); }
    label('Osteon', V(2.6, 1.7, .5), 'rings of bone around a canal'); label('Central canal', V(-.6, 1.8, 2.6), 'blood vessels and nerves'); label('Spongy bone', V(.3, 1.7, .6), 'light, strong lattice'); label('Periosteum', V(-3.2, -1, 0), 'outer skin of bone');
    R.note = 'Compact bone is built from osteons, tiny tubes of rings laid down along the lines of load. Spongy bone inside is a light lattice filled with marrow.';
  },

  muscle(g, it) {
    const red = mat('#b8424a'), red2 = mat('#c95a60'), sheath = mat('#f1e2d6', { transparent: true, opacity: .35, side: THREE.DoubleSide });
    const bundle = (x, R0, n, r, len, m) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = Math.sqrt((i + .5) / n) * R0, c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), m); c.position.set(x, Math.cos(a) * rr, Math.sin(a) * rr); c.rotation.z = Math.PI / 2; g.add(c); } };
    bundle(-3.4, .9, 18, .2, 2.2, red); { const s = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.3, 32, 1, true), sheath); s.position.x = -3.4; s.rotation.z = Math.PI / 2; g.add(s); }
    bundle(-.9, .55, 22, .1, 1.8, red2);
    bundle(1.2, .32, 16, .07, 1.5, mat('#d06a6e'));
    // myofibril with sarcomeres: dark A bands, light I bands, Z lines
    for (let i = 0; i < 10; i++) { const x = 2.3 + i * .32, aBand = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .17, 20), mat('#7e2a33')), iBand = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .15, 20), mat('#f0c8c4')), z = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .02, 20), mat('#2a1a20'));
      [aBand, iBand, z].forEach((m, k) => { m.rotation.z = Math.PI / 2; m.position.x = x + [0, .16, .235][k]; g.add(m); }); }
    label('Muscle', V(-3.4, 1.4, 0), 'wrapped in epimysium'); label('Fascicle', V(-.9, 1, 0), 'bundle of fibres'); label('Muscle fibre', V(1.2, .7, 0), 'one long cell'); label('Myofibril · sarcomeres', V(3.7, .5, 0), 'actin and myosin');
    R.note = it === 'cardiac-muscle' ? 'Cardiac muscle is striped like this too, but its cells branch and lock together with intercalated discs so the heart beats as one.' : it === 'smooth-muscle' ? 'Smooth muscle lacks these stripes: its spindle-shaped cells contract slowly and steadily in vessels, gut and airways.' : 'From whole muscle to the sarcomere: the light and dark stripes are where actin and myosin overlap. This is what shortens when you contract.';
  },

  skin(g, it) {
    const focus = { epidermis: 0, dermis: 1, hypodermis: 2 }[it];
    const L = [['#e9c3a4', .3, 1.8], ['#e7a9a2', 1.6, .85], ['#f2dc9a', 1.8, -.88]];
    L.forEach(([c, h, y], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(5, h, 3.2), mat(c, { transparent: true, opacity: focus == null || focus === i ? .92 : .35 })); m.position.y = y; g.add(m); });
    for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.28 + rnd() * .1, 14, 10), mat('#f5e3a6')); f.position.set((rnd() - .5) * 4.4, -.9 - rnd() * 1.2, (rnd() - .5) * 2.6); g.add(f); }
    // hair follicles with sebaceous glands
    for (const x of [-1.4, .4, 1.8]) { g.add(tube([V(x, -.5, .2), V(x + .15, .6, .2), V(x + .3, 1.95, .2)], .13, mat('#c98e70'))); g.add(tube([V(x + .3, 1.6, .2), V(x + .45, 2.4, .2), V(x + .8, 3, .3)], .04, mat('#3a2a22'))); const sg = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), mat('#f0d070')); sg.position.set(x + .35, 1, .45); g.add(sg); }
    // sweat gland coil and duct
    const coil = []; for (let t = 0; t < 1; t += .01) coil.push(V(-.4 + Math.cos(t * 30) * .25, -.3 + t * .3, -.6 + Math.sin(t * 30) * .25)); coil.push(V(-.4, .5, -.6), V(-.35, 1.95, -.6));
    g.add(tube(coil, .05, mat('#7fb0d8'), 400));
    g.add(tube([V(-2.5, .7, -1), V(-1, .9, -1.1), V(.5, .7, -1), V(2.5, .9, -1)], .08, mat('#c62d36'))); g.add(tube([V(-2.5, .3, -.8), V(-1, .4, -.6), V(.5, .3, -.9), V(2.5, .4, -.7)], .08, mat('#3c4fae')));
    g.add(tube([V(-2.5, .1, 1.2), V(-.5, .2, 1.1), V(1.5, .3, 1.3), V(2.5, .2, 1.2)], .05, mat('#e8d24a')));
    label('Epidermis', V(-2.6, 1.9, 1.7), 'protective outer layer'); label('Dermis', V(-2.6, 1, 1.7), 'collagen, vessels, nerves'); label('Hypodermis', V(-2.6, -1, 1.7), 'fat and connective tissue');
    label('Hair follicle', V(.4, -.6, .2)); label('Sebaceous gland', V(2.3, 1, .5)); label('Sweat gland', V(-.4, -.5, -.6));
    R.note = 'Skin has three layers: a renewing outer epidermis, a tough dermis full of vessels, nerves, follicles and glands, and a fatty hypodermis that insulates and cushions.';
  },

  blood(g, it) {
    const vessel = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 9, 48, 1, true), mat('#d98f8f', { transparent: true, opacity: .2, side: THREE.DoubleSide })); vessel.rotation.z = Math.PI / 2; g.add(vessel);
    const rbc = rbcGeo(.32), rm = mat('#b91f2a', { roughness: .45 }), wm = mat('#c9b8e6', { roughness: .6 }), pm = mat('#e8c46a');
    const wg = new THREE.IcosahedronGeometry(.42, 3); { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + .08 * Math.sin(v.x * 18) * Math.sin(v.y * 15)); p.setXYZ(i, v.x, v.y, v.z); } wg.computeVertexNormals(); }
    for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(rbc, rm); g.add(m); flowers.push({ m, x: (rnd() - .5) * 9, y: (rnd() - .5) * 2.2, z: (rnd() - .5) * 2.2, sp: .6 + rnd() * .4, spin: rnd() * 6 }); }
    for (let i = 0; i < (it === 'white-blood-cells' ? 6 : 3); i++) { const m = new THREE.Mesh(wg, wm); g.add(m); flowers.push({ m, x: (rnd() - .5) * 9, y: (rnd() - .5) * 1.6, z: (rnd() - .5) * 1.6, sp: .35, spin: rnd() }); }
    for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 6), pm); m.scale.y = .4; g.add(m); flowers.push({ m, x: (rnd() - .5) * 9, y: (rnd() - .5) * 2.4, z: (rnd() - .5) * 2.4, sp: .7, spin: rnd() * 6 }); }
    label('Red blood cell', V(-2.4, 1.9, 0), 'carries oxygen on haemoglobin'); label('White blood cell', V(1, 1.9, 0), 'immune defence'); label('Platelets', V(3.2, -1.9, 0), 'start clotting');
    R.note = 'A drop of blood holds about 5 million red cells per microlitre, a few thousand white cells and hundreds of thousands of platelets, all carried in plasma.';
  },

  joint(g) {
    const bone = mat('#eee3c8'), cart = mat('#cfe4f0', { roughness: .25, clearcoat: .8 }), cap = mat('#d8a6a0', { transparent: true, opacity: .3, side: THREE.DoubleSide }), lig = mat('#f3eee2');
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.7, .9, 3, 32), bone); top.position.y = 2.2; g.add(top);
    const tc = new THREE.Mesh(new THREE.SphereGeometry(1.1, 40, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bone); tc.position.y = .75; g.add(tc);
    const tcart = new THREE.Mesh(new THREE.SphereGeometry(1.14, 40, 24, 0, Math.PI * 2, Math.PI * .62, Math.PI * .38), cart); tcart.position.y = .75; g.add(tcart);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(.9, .7, 3, 32), bone); bot.position.y = -2.3; g.add(bot);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1, .35, 40), bone); plate.position.y = -.65; g.add(plate);
    const pcart = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, .12, 40), cart); pcart.position.y = -.42; g.add(pcart);
    const capsule = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.4, 40, 1, true), cap); capsule.position.y = .1; g.add(capsule);
    for (const s of [-1, 1]) { g.add(tube([V(s * 1.05, 1.4, 0), V(s * 1.45, .2, 0), V(s * 1.15, -1.1, 0)], .1, lig)); }
    label('Articular cartilage', V(1.4, .1, .8), 'smooth, low friction'); label('Joint capsule', V(-1.9, .9, 0), 'lined by synovial membrane'); label('Ligament', V(1.9, -.6, 0), 'bone to bone'); label('Bone', V(0, 3.2, .8));
    R.note = 'In a synovial joint, slippery cartilage caps the bone ends, a capsule holds synovial fluid, and ligaments limit movement. Cartilage has no blood supply, which is why it heals slowly.';
  }
};

function rbcGeo(r) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = Math.sin(t * Math.PI) * r, y = Math.cos(t * Math.PI) * r * .42 * (.55 + .45 * Math.abs(Math.cos(t * Math.PI))); pts.push(new THREE.Vector2(Math.max(0.001, x), y)); } return new THREE.LatheGeometry(pts, 24); }

/* ---------- viewer ---------- */
export function openMicro(stage, id, title) {
  const key = MAP[id]; if (!key) return false;
  if (!cssReady) cssReady = new Promise(res => { const l = document.createElement('link'); l.id = 'micro-css'; l.rel = 'stylesheet'; l.href = new URL('../css/micro.css', import.meta.url).href; l.onload = l.onerror = res; document.head.appendChild(l); });
  closeMicro();
  const wrap = document.createElement('div'); wrap.className = 'micro'; wrap.style.visibility = 'hidden'; wrap.innerHTML = `<canvas></canvas><div class="micro-labels"></div><div class="micro-top"><b>${title}: close-up</b><span>Drag to turn · pinch or scroll to zoom</span></div><button type="button" class="micro-close">Back to the body</button><p class="micro-note"></p>`;
  stage.appendChild(wrap);
  const canvas = wrap.querySelector('canvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, devicePixelRatio || 1)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 100), g = new THREE.Group(); scene.add(g);
  scene.add(new THREE.HemisphereLight('#ffffff', '#c9b8b0', 1.6)); const d1 = new THREE.DirectionalLight('#fff4ea', 2.4); d1.position.set(4, 6, 5); scene.add(d1); const d2 = new THREE.DirectionalLight('#cfe0ff', 1); d2.position.set(-5, -2, -4); scene.add(d2);
  R = { renderer, scene, cam, g, wrap, labels: [], note: '', yaw: .35, pitch: .22, dist: 0, zoom: 1, raf: 0, alive: true };
  flowers.length = 0; SCENES[key](g, id);
  // frame the whole model: centre it and pick a distance that fits it on any screen shape
  const box = new THREE.Box3().setFromObject(g), ctr = box.getCenter(new THREE.Vector3()), sph = box.getBoundingSphere(new THREE.Sphere());
  g.position.sub(ctr); R.corners = []; for (let i = 0; i < 8; i++) R.corners.push(V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(ctr));
  const noteEl = wrap.querySelector('.micro-note');
  wrap.querySelector('.micro-note').textContent = R.note;
  const lab = wrap.querySelector('.micro-labels'); lab.innerHTML = R.labels.map(l => `<span><b>${l.text}</b>${l.sub ? `<small>${l.sub}</small>` : ''}</span>`).join('');
  const els = [...lab.children];
  wrap.querySelector('.micro-close').onclick = closeMicro;
  // controls
  let down = null, pinch = 0; const pts = new Map();
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) R.zoom = Math.max(.35, Math.min(1.8, R.zoom * pinch / d)); pinch = d; return; }
    R.yaw -= (e.clientX - prev[0]) * .008; R.pitch = Math.max(-1.2, Math.min(1.2, R.pitch + (e.clientY - prev[1]) * .006)); R.idle = 0; });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); R.zoom = Math.max(.35, Math.min(1.8, R.zoom * (1 + e.deltaY * .001))); }, { passive: false });
  const size = () => { const r = wrap.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); return r; };
  let last = performance.now(); R.idle = 3;
  const v = new THREE.Vector3();
  const loop = now => { if (!R || !R.alive) return; R.raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; R.idle += dt; if (R.idle > 2.5) { R.sway = (R.sway || 0) + dt * .35; const tgt = .35 + Math.sin(R.sway) * .55; R.yaw += (tgt - R.yaw) * Math.min(1, dt * .8); }
    const r = size(); const top = 72, bot = (noteEl.offsetHeight || 60) + 22, useH = Math.max(80, r.height - top - bot);
    const cu = top + useH / 2; cam.setViewOffset(r.width, r.height, 0, r.height / 2 - cu, r.width, r.height);
    const tV = Math.tan(cam.fov * Math.PI / 360) * useH / r.height * .95, tH = Math.tan(cam.fov * Math.PI / 360) * cam.aspect * .92;
    const cy = Math.cos(R.yaw), sy = Math.sin(R.yaw), cp = Math.cos(R.pitch), sp = Math.sin(R.pitch);
    const w = V(sy * cp, sp, cy * cp), u = V(cy, 0, -sy), vv = new THREE.Vector3().crossVectors(w, u); let need = 0;
    for (const c of R.corners) need = Math.max(need, c.dot(w) + Math.abs(c.dot(u)) / tH, c.dot(w) + Math.abs(c.dot(vv)) / tV);
    R.dist = R.dist ? R.dist + (need * R.zoom - R.dist) * Math.min(1, dt * 4) : need * R.zoom;
    cam.position.set(Math.sin(R.yaw) * Math.cos(R.pitch) * R.dist, Math.sin(R.pitch) * R.dist, Math.cos(R.yaw) * Math.cos(R.pitch) * R.dist); cam.lookAt(0, 0, 0);
    for (const f of flowers) {
      if (f.curve && f.m) { f.t = ((f.t + dt * f.sp) % 1 + 1) % 1; f.m.position.copy(f.curve.getPoint(f.t)); f.m.rotation.set(f.spin + now * .001, f.t * 6, 0); }
      else if (f.a) { f.t = (f.t + dt * f.sp) % 1; f.m.position.copy(f.a).lerp(f.b, f.t); f.m.scale.setScalar(Math.sin(Math.PI * f.t) + .2); }
      else if (f.m && f.x != null) { f.x += dt * f.sp; if (f.x > 4.5) f.x = -4.5; f.m.position.set(f.x, f.y + Math.sin(now * .001 + f.spin) * .1, f.z); f.m.rotation.set(f.spin + now * .0007, now * .0005, f.spin); }
    }
    renderer.render(scene, cam);
    const placed = [];
    R.labels.forEach((l, i) => { v.copy(l.pos).applyMatrix4(g.matrixWorld).project(cam); const el = els[i]; if (v.z > 1) { el.style.opacity = 0; return; }
      if (!l.w) { l.w = el.offsetWidth; l.h = el.offsetHeight; }
      let x = (v.x * .5 + .5) * r.width, y = (-v.y * .5 + .5) * r.height - l.h * 1.2;
      x = Math.max(l.w / 2 + 6, Math.min(r.width - l.w / 2 - 6, x)); y = Math.max(64, Math.min(r.height - l.h - bot, y));
      for (let k = 0; k < 6; k++) { const hit = placed.find(q => Math.abs(q.x - x) < (q.w + l.w) / 2 + 4 && Math.abs(q.y - y) < (q.h + l.h) / 2 + 3); if (!hit) break; y = hit.y + (y >= hit.y ? 1 : -1) * ((hit.h + l.h) / 2 + 4); }
      placed.push({ x, y, w: l.w, h: l.h }); el.style.opacity = 1; el.style.transform = `translate(${x - l.w / 2}px, ${y}px)`; });
  };
  R.raf = requestAnimationFrame(loop);
  cssReady.then(() => requestAnimationFrame(() => { wrap.style.visibility = ''; wrap.classList.add('in'); }));
  return true;
}
window.__closeMicro = () => closeMicro();
export function closeMicro() {
  if (!R) return; R.alive = false; cancelAnimationFrame(R.raf);
  R.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); R.renderer.dispose(); R.wrap.remove(); R = null;
}
