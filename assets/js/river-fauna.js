// Free-roaming wildlife for the river: deer, foxes, bears and peacocks that wander on their own,
// flying fish that leap at random, and smooth birds that drift and swoop. None of it follows the scroll.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { makeDeer, makeFox, makeBear, makePeacock, makeFish, makeBird, makeDolphin, makeTurtle } from './animals.js';

export function buildFauna({ scene, root, rng, TOUCH, C, NRM, TAN, HALF, L0, SMAX, bankH, onBank }) {
  const R = rng('fauna'), rnd = (a, b) => a + R() * (b - a), wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
  const tmpF = new THREE.Vector3(), tmpN = new THREE.Vector3();

  /* ---------- walkers: each has a home, picks random spots to go to, turns smoothly, rests, grazes, runs ---------- */
  const walkers = [];
  const KIND = {
    deer: { make: () => makeDeer(R() < .4), sc: [.85, 1.1], walk: 1.1, run: 6.2, d: [2, 13], range: 26, rate: 4.2, shy: 15 },
    fox: { make: makeFox, sc: [.95, 1.1], walk: 1.5, run: 7, d: [1.5, 12], range: 30, rate: 6.5, shy: 11, fox: true },
    wolf: { make: () => makeFox(true), sc: [1.4, 1.6], walk: 1.4, run: 6.8, d: [2, 14], range: 34, rate: 5.6, shy: 13, fox: true },
    bear: { make: makeBear, sc: [1.15, 1.45], walk: .9, run: 4.5, d: [2, 12], range: 22, rate: 3.2, shy: 0 },
    peacock: { make: makePeacock, sc: [.95, 1.15], walk: .55, run: 2.4, d: [1.2, 8], range: 14, rate: 7, shy: 6, bird: true } };
  function addWalker(kind, home, side, d0) {
    const K = KIND[kind], a = K.make(); a.g.scale.setScalar(rnd(K.sc[0], K.sc[1])); a.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(a.g);
    const w = Object.assign(a, { kind, K, home, side, s: home + rnd(-8, 8), d: d0 ?? rnd(K.d[0], K.d[1]), phi: rnd(-3.1, 3.1), ts: 0, td: 0, state: 'idle', timer: rnd(0, 4), speed: 0, p: rnd(0, 6), fan: 0, look: 0, wob: rnd(0, 6) });
    pickTarget(w); walkers.push(w); return w; }
  function pickTarget(w) { for (let i = 0; i < 8; i++) { const ts = w.home + rnd(-w.K.range, w.K.range), td = rnd(w.K.d[0], w.K.d[1]);
      if (ts > 12 && ts < SMAX + 4 && bankH(ts, td, w.side) < 6.5 && Math.abs(bankH(ts, td + 1.2, w.side) - bankH(ts, td - 1.2, w.side)) < 1.1) { w.ts = ts; w.td = td; return; } } w.ts = w.home; w.td = w.K.d[0] + 1; }
  const along = (n, kind, s0, s1, extra) => { for (let i = 0; i < n; i++) addWalker(kind, s0 + (i + R()) * (s1 - s0) / n, R() < .5 ? -1 : 1, extra); };
  along(TOUCH ? 20 : 32, 'deer', 30, SMAX - 90); along(TOUCH ? 5 : 9, 'wolf', 60, SMAX - 90); along(TOUCH ? 6 : 10, 'fox', 50, SMAX - 80); along(TOUCH ? 6 : 10, 'bear', 50, SMAX - 100); along(TOUCH ? 5 : 8, 'peacock', 60, SMAX - 90);
  // the lake shore at the end, where the camera rests: a little gathering of everyone
  [['deer', -1], ['deer', 1], ['deer', 1], ['bear', -1], ['bear', 1], ['peacock', -1], ['peacock', 1], ['fox', -1], ...(TOUCH ? [] : [['deer', -1], ['peacock', 1], ['bear', -1]])]
    .forEach(([k, side], i) => { const w = addWalker(k, L0 - 9 - (i * 7.3) % 24, side, rnd(1.5, 6)); w.K = Object.assign({}, w.K, { range: 9, d: [1.2, 7], shy: Math.min(w.K.shy, 7) }); if (k === 'peacock') w.g.scale.multiplyScalar(1.3); pickTarget(w); });

  /* ---------- flying fish: leap from the water at random spots and glide, then skip or splash back in ---------- */
  const ringGeo = new THREE.RingGeometry(.55, .68, 40); ringGeo.rotateX(-Math.PI / 2);
  const rings = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#fff3e6', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; root.add(m); rings.push({ m, t: 1 }); }
  const dropG = new THREE.SphereGeometry(.035, 6, 4), dropM = new THREE.MeshBasicMaterial({ color: '#fff6ee', transparent: true, opacity: .85 });
  const drops = []; for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(dropG, dropM); m.visible = false; root.add(m); drops.push({ m, v: new THREE.Vector3(), t: 1 }); }
  let ri = 0, di = 0;
  function splash(p, big) { const r = rings[ri++ % rings.length]; r.t = 0; r.m.position.set(p.x, -.27, p.z); r.m.visible = true; r.big = big;
    for (let k = 0; k < (big ? 9 : 5); k++) { const d = drops[di++ % drops.length]; d.t = 0; d.m.position.set(p.x, -.25, p.z); d.m.visible = true; const a = R() * 6.28, sp = rnd(.6, 1.8); d.v.set(Math.cos(a) * sp, rnd(1.6, 3.4), Math.sin(a) * sp); } }
  const fish = []; for (let i = 0; i < (TOUCH ? 6 : 10); i++) { const f = makeFish(); f.g.rotation.order = 'YZX'; f.g.visible = false; f.g.scale.setScalar(rnd(1.4, 1.9)); root.add(f.g); fish.push(Object.assign(f, { wait: rnd(.5, 5), fly: -1 })); }
  const fishLaunch = (f, camS) => { const nearEnd = camS > SMAX - 70;
    const s = nearEnd && R() < .7 ? rnd(L0 - 55, L0 + 6) : camS + rnd(-6, 70); if (s < 8 || s > L0 + 12) { f.wait = rnd(.3, 1.5); return; }
    f.s0 = s; f.lat = rnd(-1, 1) * (HALF(s) - 2.5); f.p0 = C(s).add(NRM(s).multiplyScalar(f.lat)); const ang = rnd(-3.14, 3.14); f.dir = TAN(s).multiplyScalar(Math.cos(ang)).add(NRM(s).multiplyScalar(Math.sin(ang))).setY(0).normalize();
    f.curve = rnd(-.5, .5); f.v = rnd(11, 16); f.dur = rnd(.7, 1.3); f.h = rnd(.7, 2.1); f.skips = R() < .35 ? 1 + Math.floor(R() * 2) : 0; f.fly = 0; f.g.visible = true; splash(f.p0, true); };

  /* ---------- dolphins: pods that travel and leap in turn; turtles paddling at the surface ---------- */
  const pods = []; for (let k = 0; k < (TOUCH ? 2 : 3); k++) { const ms = []; for (let j = 0; j < 2 + (k % 2) + 1; j++) { const d = makeDolphin(); d.g.visible = false; d.g.rotation.order = 'YZX'; d.g.scale.setScalar(rnd(.85, 1.05)); d.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(d.g); ms.push(Object.assign(d, { off: (j - 1) * 1.4 + rnd(-.3, .3), lag: j * .28 + rnd(0, .12), was: false })); }
    pods.push({ ms, s: 0, lat: 0, ang: 0, v: rnd(5, 6.5), t: 0, gap: rnd(1, 4), dur: rnd(1.2, 1.5), h: rnd(1.4, 2.3), leaps: 0, init: false }); }
  const podPlace = (pd, camS) => { pd.s = camS + rnd(18, 80); if (pd.s > L0 - 6) pd.s = L0 - rnd(10, 50); pd.lat = rnd(-.5, .5) * (HALF(pd.s) - 3); pd.ang = rnd(-.5, .5) + (R() < .3 ? Math.PI : 0); pd.leaps = 0; pd.init = true; };
  const turtles = []; for (let k = 0; k < (TOUCH ? 5 : 8); k++) { const t = makeTurtle(); t.g.scale.setScalar(rnd(1.2, 1.5)); root.add(t.g); turtles.push(Object.assign(t, { s: 0, lat: 0, phi: rnd(-3, 3), dive: 0, dT: rnd(6, 20), ph: rnd(0, 6), init: false })); }
  /* ---------- birds: smooth swallows that swoop low and random, flocks that meander across the sky, hawks circling ---------- */
  const swallows = []; for (let i = 0; i < (TOUCH ? 5 : 9); i++) { const b = makeBird(); b.g.scale.setScalar(rnd(1.1, 1.4)); b.g.rotation.order = 'YXZ'; scene.add(b.g);
    swallows.push(Object.assign(b, { pos: new THREE.Vector3(), vel: new THREE.Vector3(1, 0, 0), ph: rnd(0, 6), seed: rnd(0, 100), init: false })); }
  const flocks = []; for (let f = 0; f < (TOUCH ? 4 : 7); f++) { const fl = { g: new THREE.Group(), birds: [], c: new THREE.Vector3(), head: rnd(0, 6.28), alt: 0, seed: rnd(0, 100), life: 1e9, max: 0, sp: rnd(11, 15) }; scene.add(fl.g);
    for (let b = 0; b < 4 + (f * 3) % 7; b++) { const bd = makeBird(); bd.g.scale.setScalar(rnd(2.6, 3.2)); bd.g.rotation.order = 'YXZ'; fl.g.add(bd.g); fl.birds.push(Object.assign(bd, { off: new THREE.Vector3(rnd(-5, 5), rnd(-1.5, 1.5), rnd(-5, 5)), ph: rnd(0, 6), j: rnd(0, 100) })); }
    flocks.push(fl); }
  const hawks = []; for (let i = 0; i < 2; i++) { const b = makeBird('#5a4a3e'); b.g.scale.setScalar(7 + i); b.g.rotation.order = 'YXZ'; scene.add(b.g); hawks.push(Object.assign(b, { a: i * 3, r: 26 + i * 10, h: 40 + i * 9, c: new THREE.Vector3(), seed: rnd(0, 50) })); }
  const nse = (t, s) => Math.sin(t * .37 + s) * .6 + Math.sin(t * .83 + s * 2.1) * .3 + Math.sin(t * 1.9 + s * 3.7) * .1;
  const camFwd = new THREE.Vector3(), side = new THREE.Vector3(), tv3 = new THREE.Vector3();

  function update(t, dt, cam, camS) {
    dt = Math.min(dt, .05);
    // walkers
    for (const w of walkers) { const p = onBank(w.s, w.d, w.side), dc = p.distanceTo(cam.position); if (dc > (TOUCH ? 85 : 170)) { w.g.visible = false; continue; } w.g.visible = true;
      const K = w.K; w.timer -= dt;
      if (K.shy && dc < K.shy && w.state !== 'run' && w.state !== 'display') { w.state = 'run'; w.timer = rnd(2, 3.5); tmpF.subVectors(p, cam.position); const T = TAN(w.s), N = NRM(w.s).multiplyScalar(w.side); w.flee = Math.atan2(tmpF.dot(N), tmpF.dot(T)); }
      if (w.timer < 0) { const r = R(); const prev = w.state;
        if (prev === 'display') { w.state = 'idle'; w.timer = rnd(1, 3); }
        else if (prev === 'run' || prev === 'idle' || prev === 'graze' || prev === 'sit') { w.state = 'walk'; pickTarget(w); w.timer = rnd(6, 14); }
        else { w.state = K.bird ? (r < .3 ? 'display' : r < .7 ? 'graze' : 'idle') : w.kind === 'bear' ? (r < .35 ? 'graze' : r < .55 ? 'sit' : 'idle') : (r < .55 ? 'graze' : r < .9 ? 'idle' : 'run'); w.timer = w.state === 'display' ? rnd(5, 9) : w.state === 'run' ? rnd(1.5, 3) : rnd(2.5, 7); if (w.state === 'run') w.flee = rnd(-3.1, 3.1); } }
      let want = w.phi, tvel = 0;
      if (w.state === 'walk') { const ds = w.ts - w.s, dd = w.td - w.d; if (ds * ds + dd * dd < 1.2) { w.state = 'idle'; w.timer = rnd(1.5, 5); } else { want = Math.atan2(dd, ds) + nse(t * .6, w.wob) * .35; tvel = K.walk; } }
      else if (w.state === 'run') { want = w.flee + nse(t, w.wob) * .4; tvel = K.run; }
      else if (w.state === 'display') { want = w.phi + Math.sin(t * .7 + w.wob) * .02; }
      const turn = (w.state === 'run' ? 2.6 : 1.3) * dt; w.phi += Math.max(-turn, Math.min(turn, wrapA(want - w.phi)));
      w.speed += (tvel - w.speed) * Math.min(1, dt * (w.state === 'run' ? 3 : 1.8));
      const ns = w.s + Math.cos(w.phi) * w.speed * dt, nd = w.d + Math.sin(w.phi) * w.speed * dt;
      if (nd < K.d[0] * .7 || nd > K.d[1] + 4 || bankH(ns, nd, w.side) > 7 || ns < 10 || ns > SMAX + 6 || Math.abs(bankH(ns, nd + 1.2, w.side) - bankH(ns, nd - 1.2, w.side)) > 1.1 || Math.abs(bankH(ns + 1.2, nd, w.side) - bankH(ns - 1.2, nd, w.side)) > 1.1) { w.phi += Math.PI * .6 * (R() < .5 ? 1 : -1); if (w.state === 'walk') pickTarget(w); }
      else { w.s = ns; w.d = nd; }
      const q = onBank(w.s, w.d, w.side); if (ground) { const gy = ground(q); if (gy > q.y) q.y = gy; } w.g.position.set(q.x, q.y - .05, q.z);
      const T = TAN(w.s), N = NRM(w.s).multiplyScalar(w.side); tmpF.copy(T).multiplyScalar(Math.cos(w.phi)).addScaledVector(N, Math.sin(w.phi)); w.g.rotation.y = Math.atan2(-tmpF.z, tmpF.x);
      const mv = Math.min(1, w.speed / Math.max(.01, K.walk)), runK = w.state === 'run' ? 1 : 0; w.p += dt * K.rate * (runK ? 2.4 : 1) * Math.min(1, w.speed / Math.max(.01, K.walk) * .9 + .1) * (w.speed > .05 ? 1 : 0);
      if (K.bird) { // peacock: stepping legs, bobbing head, pecking, fan display
        const step = Math.sin(w.p), lim = Math.min(1, w.speed / K.walk);
        w.ll.rotation.z = step * .45 * lim; w.lr.rotation.z = -step * .45 * lim; w.body.position.y = .62 + Math.abs(Math.cos(w.p)) * .02 * lim;
        const peck = w.state === 'graze' ? Math.max(0, Math.sin(t * 2.2 + w.wob)) ** 3 : 0;
        w.neck.rotation.z += ((-peck * 1.1 + Math.cos(w.p * 2) * .12 * lim) - w.neck.rotation.z) * Math.min(1, dt * 8);
        w.fan += ((w.state === 'display' ? 1 : 0) - w.fan) * Math.min(1, dt * (w.state === 'display' ? .9 : 1.4)); w.setFan(w.fan * w.fan * (3 - 2 * w.fan), t);
        w.body.rotation.z = w.fan * .08 + Math.sin(t * 24) * .006 * w.fan; continue; }
      const amp = runK ? .78 : .38;
      for (const L of w.legs) { L.up.rotation.z = Math.sin(w.p + L.ph) * amp * mv; L.lo.rotation.z = Math.max(0, Math.sin(w.p + L.ph + 1.1)) * amp * 1.3 * mv; }
      const sit = w.state === 'sit' ? 1 : 0; w.sitK = (w.sitK || 0) + (sit - (w.sitK || 0)) * Math.min(1, dt * 1.5);
      w.body.position.y = (w.baseY || 1.02) * (1 - w.sitK * .32) + Math.abs(Math.sin(w.p)) * (runK ? .12 : .025) * (K.fox ? .45 : 1) * mv; w.body.rotation.z = runK ? Math.sin(w.p) * .05 : w.sitK * .35;
      if (w.sitK > .02) { w.legs[2].up.rotation.z = -w.sitK * 1.2; w.legs[3].up.rotation.z = -w.sitK * 1.2; w.legs[2].lo.rotation.z = w.sitK * 1.6; w.legs[3].lo.rotation.z = w.sitK * 1.6; w.legs[0].up.rotation.z = -w.sitK * .35; w.legs[1].up.rotation.z = -w.sitK * .35; }
      const graze = w.state === 'graze' ? 1 : 0; w.neck.rotation.z += ((graze ? -1.15 : Math.sin(t * .45 + w.wob) * .1) - w.neck.rotation.z) * Math.min(1, dt * 2.2);
      w.head.rotation.z = graze ? .35 + Math.sin(t * 3 + w.wob) * .06 : Math.sin(t * .3 + w.wob * 2) * .1; w.head.rotation.y = graze ? 0 : Math.sin(t * .23 + w.wob) * .35;
      w.tail.rotation.z = Math.sin(t * 5 + w.wob) * .3; }
    // flying fish
    for (const f of fish) {
      if (f.fly < 0) { f.wait -= dt; if (f.wait < 0) fishLaunch(f, camS); continue; }
      f.fly += dt / f.dur; const u = Math.min(1, f.fly); f.dir.applyAxisAngle(tv3.set(0, 1, 0), f.curve * dt);
      f.p0.addScaledVector(f.dir, f.v * dt); const y = -.3 + 4 * f.h * u * (1 - u), vy = 4 * f.h * (1 - 2 * u) / f.dur;
      f.g.position.set(f.p0.x, y, f.p0.z); f.g.rotation.set(0, Math.atan2(-f.dir.z, f.dir.x), Math.atan2(vy, f.v) * .8 + Math.sin(t * 30) * .03 * (1 - u));
      if (u >= 1) { splash(f.p0, f.skips === 0); if (f.skips > 0) { f.skips--; f.fly = 0; f.h *= .55; f.dur *= .7; f.curve = rnd(-.6, .6); } else { f.fly = -1; f.g.visible = false; f.wait = rnd(1.2, 6); } } }
    for (const r of rings) { if (r.t >= 1) continue; r.t = Math.min(1, r.t + dt / 1.4); r.m.scale.setScalar((.3 + r.t * (r.big ? 3.2 : 2)) ); r.m.material.opacity = (1 - r.t) * .45; if (r.t >= 1) r.m.visible = false; }
    for (const d of drops) { if (d.t >= 1) continue; d.t += dt / .8; d.v.y -= 9.8 * dt; d.m.position.addScaledVector(d.v, dt); if (d.t >= 1 || d.m.position.y < -.3) { d.t = 1; d.m.visible = false; } }
    // dolphins
    for (const pd of pods) { if (!pd.init || Math.abs(pd.s - camS) > 130) podPlace(pd, camS);
      const sp = pd.v * dt; pd.s += Math.cos(pd.ang) * sp; pd.lat += Math.sin(pd.ang) * sp; const lim = HALF(pd.s) - 3; if (Math.abs(pd.lat) > lim) { pd.lat = Math.sign(pd.lat) * lim; pd.ang = -pd.ang; } if (pd.s < 6 || pd.s > L0 + 8) pd.ang = Math.PI - pd.ang;
      pd.ang += Math.sin(t * .3 + pd.v) * .1 * dt; const C0 = C(pd.s), T = TAN(pd.s), N = NRM(pd.s), dir = tmpF.copy(T).multiplyScalar(Math.cos(pd.ang)).addScaledVector(N, Math.sin(pd.ang)).normalize(), yaw = Math.atan2(-dir.z, dir.x);
      if (pd.gap > 0) { pd.gap -= dt; if (pd.gap <= 0) { pd.t = 0; pd.h = rnd(1.3, 2.4); pd.dur = rnd(1.15, 1.5); } }
      else pd.t += dt;
      let done = true;
      for (const m of pd.ms) { const tm = pd.t - m.lag, u = tm / pd.dur, on = pd.gap <= 0 && u > 0 && u < 1; if (pd.gap <= 0 && u < 1) done = false;
        if (on) { const back = -m.lag * pd.v, p = tmpN.copy(C0).addScaledVector(N, pd.lat + m.off).addScaledVector(dir, back + (u - .5) * pd.v * pd.dur * .4);
          const y = -.75 + 4 * (pd.h + .45) * u * (1 - u), vy = 4 * (pd.h + .45) * (1 - 2 * u) / pd.dur; m.g.position.set(p.x, y, p.z); m.g.rotation.set(0, yaw, Math.atan2(vy, pd.v * 1.4) * .95); m.g.visible = true;
          if (!m.was) splash(p, true); m.was = true; }
        else { if (m.was) splash(m.g.position, true); m.was = false; m.g.visible = false; } }
      if (pd.gap <= 0 && done) { pd.gap = rnd(1.2, 3.2); pd.leaps++; if (pd.leaps > 5 + R() * 4) pd.init = false; } }
    // turtles
    for (const tt of turtles) { if (!tt.init || Math.abs(tt.s - camS) > 100) { tt.s = Math.min(L0 - 4, camS + rnd(8, 75)); tt.lat = rnd(-1, 1) * (HALF(tt.s) - 2.5); tt.init = true; tt.dive = 1; }
      tt.dT -= dt; if (tt.dT < 0) { tt.dT = rnd(8, 22); tt.diving = !tt.diving; }
      tt.dive += ((tt.diving ? 1 : 0) - tt.dive) * Math.min(1, dt * .6); tt.phi += Math.sin(t * .2 + tt.ph) * .25 * dt;
      const v = .55 * dt; tt.s += Math.cos(tt.phi) * v; tt.lat += Math.sin(tt.phi) * v; const lim = HALF(tt.s) - 2.5; if (Math.abs(tt.lat) > lim) { tt.lat = Math.sign(tt.lat) * lim; tt.phi = -tt.phi; }
      const p = C(tt.s).addScaledVector(NRM(tt.s), tt.lat), F = tmpF.copy(TAN(tt.s)).multiplyScalar(Math.cos(tt.phi)).addScaledVector(NRM(tt.s), Math.sin(tt.phi));
      tt.g.position.set(p.x, -.44 - tt.dive * 1.1 + Math.sin(t * 1.3 + tt.ph) * .02, p.z); tt.g.rotation.y = Math.atan2(-F.z, F.x); tt.g.visible = tt.dive < .85 && tt.g.position.distanceTo(cam.position) < 160;
      tt.ph += dt * 2.2; for (const f of tt.flips) { const st2 = Math.sin(tt.ph + (f.front ? 0 : 1.6)); f.piv.rotation.x = f.side * st2 * (f.front ? .55 : .3); f.piv.rotation.z = (f.front ? .25 : .1) * Math.cos(tt.ph); } }
    // swallows: fast, erratic swoops over the water near the camera
    cam.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize(); side.set(-camFwd.z, 0, camFwd.x);
    for (const b of swallows) {
      if (!b.init || b.pos.distanceTo(cam.position) > 95) { b.init = true; b.pos.copy(cam.position).addScaledVector(camFwd, rnd(15, 55)).addScaledVector(side, rnd(-30, 30)); b.pos.y = rnd(1.5, 6); b.vel.copy(side).multiplyScalar(R() < .5 ? -1 : 1); }
      const head = Math.atan2(b.vel.z, b.vel.x) + (nse(t * 1.3, b.seed) * 2.4 + Math.sin(t * 3.1 + b.seed) * .6) * dt; const sp = 15 + nse(t, b.seed + 5) * 5;
      tv3.subVectors(cam.position, b.pos).setY(0); const toC = tv3.length() > 60 ? Math.atan2(tv3.z, tv3.x) : null; const h2 = toC === null ? head : head + wrapA(toC - head) * dt * 1.5;
      b.vel.set(Math.cos(h2), 0, Math.sin(h2)); b.pos.addScaledVector(b.vel, sp * dt); tv3.subVectors(b.pos, cam.position); const dcam = tv3.length(); if (dcam < 12) b.pos.addScaledVector(tv3.normalize(), (12 - dcam) * dt * 3); b.pos.y += (1.2 + Math.abs(nse(t * .9, b.seed + 9)) * 5 - b.pos.y) * dt * .8;
      b.g.position.copy(b.pos); b.g.rotation.set(nse(t * 2, b.seed) * .7, -h2, 0); b.ph += dt * 16; const fl = Math.sin(b.ph) * (.5 + .5 * Math.max(0, Math.sin(t * 1.7 + b.seed))) + .1; b.wl.rotation.x = -fl; b.wr.rotation.x = fl; }
    // flocks: meander across the sky, no fixed line
    for (const fl of flocks) { fl.life += dt;
      if (fl.life > fl.max || fl.c.distanceTo(cam.position) > 260) { const dist = rnd(60, 160); fl.c.copy(cam.position).addScaledVector(camFwd, dist).addScaledVector(side, rnd(-90, 90)); fl.c.y = rnd(16, 40); fl.head = rnd(0, 6.28); fl.max = rnd(25, 45); fl.life = 0; }
      fl.head += nse(t * .5, fl.seed) * .5 * dt; fl.alt = Math.sin(t * .2 + fl.seed) * 4;
      fl.c.x += Math.cos(fl.head) * fl.sp * dt; fl.c.z += Math.sin(fl.head) * fl.sp * dt; fl.g.position.set(fl.c.x, fl.c.y + fl.alt, fl.c.z); fl.g.rotation.y = -fl.head;
      for (const b of fl.birds) { b.ph += dt * (7 + Math.sin(t * .4 + b.j) * 2); const glide = Math.max(0, Math.sin(t * .5 + b.j)); const f2 = Math.sin(b.ph) * .8 * (1 - glide * .85) + .12; b.wl.rotation.x = -f2; b.wr.rotation.x = f2;
        b.g.position.set(b.off.x + nse(t * .7, b.j) * 1.6, b.off.y + nse(t * .9, b.j + 3) * .8, b.off.z + nse(t * .6, b.j + 7) * 1.6); b.g.rotation.x = nse(t, b.j) * .25; } }
    for (const h of hawks) { h.c.copy(cam.position).addScaledVector(camFwd, 70); h.a += dt * (14 / h.r) * (1 + nse(t * .2, h.seed) * .3);
      const rr = h.r + nse(t * .15, h.seed + 2) * 8; h.g.position.set(h.c.x + Math.cos(h.a) * rr, h.h + nse(t * .3, h.seed) * 4, h.c.z + Math.sin(h.a) * rr); h.g.rotation.set(-.3, -h.a - Math.PI / 2, 0);
      const fl = Math.sin(t * .25 + h.seed) > .7 ? Math.sin(t * 7) * .6 : .1; h.wl.rotation.x = -fl; h.wr.rotation.x = fl; }
  }
  let ground = null;
  return { update, walkers, setGround(f) { ground = f; } };
}
