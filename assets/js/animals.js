// Smooth, organic animals sculpted from blended shapes (signed distance fields), meshed once,
// then skinned to a small skeleton so they walk, graze and run. All generated in code.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const V = THREE.Vector3;
// --- distance primitives ---
function capsule(a, b, ra, rb) { const ab = new V().subVectors(b, a), L2 = ab.lengthSq();
  return { bone: null, f(x, y, z) { const px = x - a.x, py = y - a.y, pz = z - a.z; let h = (px * ab.x + py * ab.y + pz * ab.z) / L2; h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - ab.x * h, dy = py - ab.y * h, dz = pz - ab.z * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h); },
    seg(x, y, z) { const px = x - a.x, py = y - a.y, pz = z - a.z; let h = (px * ab.x + py * ab.y + pz * ab.z) / L2; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - ab.x * h, dy = py - ab.y * h, dz = pz - ab.z * h; return Math.sqrt(dx * dx + dy * dy + dz * dz); } }; }
function ellipsoid(c, r) { return { bone: null, f(x, y, z) { const qx = (x - c.x) / r.x, qy = (y - c.y) / r.y, qz = (z - c.z) / r.z, k0 = Math.sqrt(qx * qx + qy * qy + qz * qz), k1 = Math.sqrt(qx * qx / (r.x * r.x) + qy * qy / (r.y * r.y) + qz * qz / (r.z * r.z)); return k1 > 1e-6 ? k0 * (k0 - 1) / k1 : -Math.min(r.x, r.y, r.z); },
  seg(x, y, z) { return Math.hypot(x - c.x, y - c.y, z - c.z); } }; }
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

// --- naive surface nets: smooth mesh from a distance field ---
function surfaceNet(F, lo, hi, step) {
  const nx = Math.ceil((hi.x - lo.x) / step) + 1, ny = Math.ceil((hi.y - lo.y) / step) + 1, nz = Math.ceil((hi.z - lo.z) / step) + 1;
  const val = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, k)] = F(lo.x + i * step, lo.y + j * step, lo.z + k * step);
  const cell = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k), pos = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { cv[c] = val[id(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]; if (cv[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { const va = cv[a], vb = cv[b]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; n++; }
    cell[cid(i, j, k)] = pos.length / 3; pos.push(lo.x + (i + sx / n) * step, lo.y + (j + sy / n) * step, lo.z + (k + sz / n) * step); }
  const idx = [], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = val[id(i, j, k)] < 0, b = val[id(i + 1, j, k)] < 0; if (a !== b) quad(cell[cid(i, j - 1, k - 1)], cell[cid(i, j, k - 1)], cell[cid(i, j, k)], cell[cid(i, j - 1, k)], a); }
  for (let k = 1; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = val[id(i, j, k)] < 0, b = val[id(i, j + 1, k)] < 0; if (a !== b) quad(cell[cid(i - 1, j, k - 1)], cell[cid(i - 1, j, k)], cell[cid(i, j, k)], cell[cid(i, j, k - 1)], a); }
  for (let k = 0; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = val[id(i, j, k)] < 0, b = val[id(i, j, k + 1)] < 0; if (a !== b) quad(cell[cid(i - 1, j - 1, k)], cell[cid(i, j - 1, k)], cell[cid(i, j, k)], cell[cid(i - 1, j, k)], a); }
  // orient every triangle outward using the field gradient
  const P = pos, g = (x, y, z) => { const e = step * .5; return new V(F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)); };
  const A = new V(), B = new V(), Cc = new V(), nrm = new V();
  for (let t = 0; t < idx.length; t += 3) { A.fromArray(P, idx[t] * 3); B.fromArray(P, idx[t + 1] * 3); Cc.fromArray(P, idx[t + 2] * 3);
    nrm.subVectors(B, A).cross(new V().subVectors(Cc, A)); const c = A.clone().add(B).add(Cc).multiplyScalar(1 / 3); if (nrm.dot(g(c.x, c.y, c.z)) < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; } }
  const N = new Float32Array(P.length); for (let v = 0; v < P.length; v += 3) { const n = g(P[v], P[v + 1], P[v + 2]).normalize(); N[v] = n.x; N[v + 1] = n.y; N[v + 2] = n.z; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setIndex(idx); return geo;
}

// --- skinned creature from parts: each part is tied to a bone; weights blend smoothly by distance ---
function creature(parts, bonesDef, K, lo, hi, step, colorFn) {
  const F = (x, y, z) => { let d = 1e9; for (const p of parts) d = smin(d, p.f(x, y, z), p.k || K); return d; };
  const geo = surfaceNet(F, lo, hi, step), P = geo.attributes.position, n = P.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), col = new Float32Array(n * 3), bc = bonesDef.length;
  for (let v = 0; v < n; v++) { const x = P.getX(v), y = P.getY(v), z = P.getZ(v), acc = new Float32Array(bc);
    for (const p of parts) { const d = Math.max(0, p.f(x, y, z)); acc[p.bone] += Math.exp(-d * d / (2 * .035 * .035)) + 1e-9; }
    const order = [...acc.keys()].sort((a, b) => acc[b] - acc[a]).slice(0, 4), tot = order.reduce((s, b) => s + acc[b], 0);
    order.forEach((b, j) => { si[v * 4 + j] = b; sw[v * 4 + j] = acc[b] / tot; }); const c = colorFn(x, y, z); col.set(c, v * 3); }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
function skeletonFrom(bonesDef) { const bones = bonesDef.map(b => { const o = new THREE.Bone(); o.name = b.name; return o; });
  bonesDef.forEach((b, i) => { const par = b.parent < 0 ? null : bonesDef[b.parent]; bones[i].position.set(b.at[0] - (par ? par.at[0] : 0), b.at[1] - (par ? par.at[1] : 0), b.at[2] - (par ? par.at[2] : 0)); if (par) bones[b.parent].add(bones[i]); });
  return bones; }

const c3 = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const nz = (x, y, z) => Math.sin(x * 31.7 + y * 17.3) * Math.sin(z * 23.1 - x * 11.9) * .5 + .5;

// ---------------- deer ----------------
const DEER_BONES = [
  { name: 'root', at: [0, 0, 0], parent: -1 }, { name: 'spine', at: [0, 1.02, 0], parent: 0 },
  { name: 'neck', at: [.52, 1.2, 0], parent: 1 }, { name: 'head', at: [.8, 1.62, 0], parent: 2 }, { name: 'tail', at: [-.66, 1.16, 0], parent: 1 },
  { name: 'fl1', at: [.44, .98, .13], parent: 1 }, { name: 'fl2', at: [.47, .54, .13], parent: 5 },
  { name: 'fr1', at: [.44, .98, -.13], parent: 1 }, { name: 'fr2', at: [.47, .54, -.13], parent: 7 },
  { name: 'bl1', at: [-.44, 1.0, .13], parent: 1 }, { name: 'bl2', at: [-.4, .5, .13], parent: 9 },
  { name: 'br1', at: [-.44, 1.0, -.13], parent: 1 }, { name: 'br2', at: [-.4, .5, -.13], parent: 11 }];
function deerParts(buck) {
  const P = [], add = (o, bone, k) => { o.bone = bone; if (k) o.k = k; P.push(o); return o; };
  add(ellipsoid(new V(0, 1.02, 0), new V(.6, .27, .21)), 1); add(ellipsoid(new V(.38, 1.05, 0), new V(.3, .3, .2)), 1); add(ellipsoid(new V(-.42, 1.08, 0), new V(.3, .28, .21)), 1);
  add(ellipsoid(new V(-.05, .9, 0), new V(.42, .14, .17)), 1);
  add(capsule(new V(.5, 1.12, 0), new V(.76, 1.6, 0), .15, .085), 2, .12);
  add(ellipsoid(new V(.84, 1.66, 0), new V(.15, .11, .095)), 3, .08); add(capsule(new V(.9, 1.64, 0), new V(1.07, 1.57, 0), .07, .045), 3, .07);
  [-1, 1].forEach(s => { add(ellipsoid(new V(.76, 1.86, s * .1), new V(.035, .1, .045)), 3, .04); });
  add(ellipsoid(new V(-.68, 1.18, 0), new V(.05, .1, .045)), 4, .05);
  [[.44, .13, 5, 6], [.44, -.13, 7, 8]].forEach(([x, z, b1, b2]) => { add(capsule(new V(x, 1.0, z), new V(x + .03, .55, z), .085, .052), b1, .1); add(capsule(new V(x + .03, .55, z), new V(x + .02, .05, z), .042, .032), b2, .05); add(ellipsoid(new V(x + .035, .04, z), new V(.045, .04, .035)), b2, .03); });
  [[-.44, .13, 9, 10], [-.44, -.13, 11, 12]].forEach(([x, z, b1, b2]) => { add(capsule(new V(x, 1.04, z), new V(x + .06, .55, z), .14, .065), b1, .12); add(capsule(new V(x + .06, .55, z), new V(x - .05, .3, z), .05, .042), b2, .05); add(capsule(new V(x - .05, .3, z), new V(x - .03, .05, z), .036, .03), b2, .04); add(ellipsoid(new V(x - .025, .04, z), new V(.045, .04, .035)), b2, .03); });
  if (buck) [-1, 1].forEach(s => { const b = new V(.78, 1.76, s * .05), t1 = new V(.72, 2.08, s * .2), t2 = new V(.62, 2.3, s * .17);
    add(capsule(b, t1, .036, .026), 3, .025); add(capsule(t1, t2, .026, .016), 3, .02); add(capsule(t1, new V(.88, 2.2, s * .25), .022, .014), 3, .016); add(capsule(new V(.75, 1.95, s * .14), new V(.9, 2.03, s * .19), .022, .013), 3, .016); });
  return P;
}
const FUR = c3('#8c5a36'), FURD = c3('#5e3a22'), BELLY = c3('#efe3d2'), DARK = c3('#1b1410'), ANT = c3('#d9ccb4');
function deerColor(buck) { return (x, y, z) => {
  let c = lerp3(FUR, FURD, sm(1.05, 1.3, y) * .6 + (x > .7 ? sm(1.6, 1.75, y) * .3 : 0));
  c = lerp3(c, BELLY, sm(.88, .79, y) * sm(.7, .3, Math.abs(x + .05)) * (y > .7 ? .9 : 0));            // pale belly
  c = lerp3(c, BELLY, sm(.06, 0, Math.hypot(x - .72, y - 1.42) - .02) * .45 * (z * z < .004 ? 1 : .6));                             // throat patch
  c = lerp3(c, BELLY, sm(.14, .05, Math.hypot(x + .66, y - 1.12, z * 1.5)) * .9);                         // white rump and tail
  c = lerp3(c, DARK, sm(.06, .02, Math.hypot(x - 1.08, y - 1.57)) * 1.);                                  // nose
  c = lerp3(c, lerp3(FURD, DARK, .5), sm(.3, .12, y) * .55); c = lerp3(c, DARK, sm(.09, .05, y));         // dark lower legs, hooves
  if (y > 1.95 || (buck && y > 1.78 && Math.abs(z) > .06 && x < .95 && x > .55 && y > 1.8)) c = ANT;
  const k = .9 + nz(x, y, z) * .2; return [c[0] * k, c[1] * k, c[2] * k]; }; }

let DEER_GEO = null;
export function makeDeer(buck) {
  DEER_GEO = DEER_GEO || {}; const key = buck ? 'b' : 'd';
  if (!DEER_GEO[key]) DEER_GEO[key] = creature(deerParts(buck), DEER_BONES, .1, new V(-.95, -.02, -.34), new V(1.18, buck ? 2.42 : 2.02, .34), .022, deerColor(buck));
  const bones = skeletonFrom(DEER_BONES), sk = new THREE.Skeleton(bones);
  const m = new THREE.SkinnedMesh(DEER_GEO[key], DEER_MAT); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(sk); m.frustumCulled = false;
  const g = new THREE.Group(); g.add(m);
  const B = n => bones[DEER_BONES.findIndex(b => b.name === n)];
  return { g, body: B('spine'), neck: B('neck'), head: B('head'), tail: B('tail'),
    legs: [[B('fl1'), B('fl2'), 0], [B('fr1'), B('fr2'), Math.PI], [B('bl1'), B('bl2'), Math.PI * .5], [B('br1'), B('br2'), Math.PI * 1.5]].map(([up, lo, ph]) => ({ up, lo, ph })) };
}
const DEER_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 });

// ---------------- rabbit ----------------
const RAB_BONES = [{ name: 'root', at: [0, 0, 0], parent: -1 }, { name: 'body', at: [0, .16, 0], parent: 0 }, { name: 'head', at: [.17, .27, 0], parent: 1 }, { name: 'ears', at: [.16, .36, 0], parent: 2 }];
let RAB_GEO = null;
export function makeRabbit() {
  if (!RAB_GEO) { const P = [], add = (o, b, k) => { o.bone = b; if (k) o.k = k; P.push(o); };
    add(ellipsoid(new V(-.02, .15, 0), new V(.19, .14, .12)), 1); add(ellipsoid(new V(-.09, .1, 0), new V(.13, .1, .13)), 1);
    add(ellipsoid(new V(.17, .27, 0), new V(.09, .08, .07)), 2, .06); add(ellipsoid(new V(.24, .25, 0), new V(.045, .04, .04)), 2, .04);
    [-1, 1].forEach(s => { add(capsule(new V(.15, .32, s * .03), new V(.09, .52, s * .06), .03, .022), 3, .03); add(ellipsoid(new V(-.06, .05, s * .09), new V(.1, .045, .04)), 1, .05); add(ellipsoid(new V(.11, .04, s * .05), new V(.05, .03, .025)), 1, .04); });
    add(ellipsoid(new V(-.21, .16, 0), new V(.05, .05, .05)), 1, .04);
    const BR = c3('#8d7766'), BRD = c3('#5f4c40'), WH = c3('#f1ebe2');
    RAB_GEO = creature(P, RAB_BONES, .07, new V(-.3, -.02, -.18), new V(.32, .58, .18), .012, (x, y, z) => { let c = lerp3(BR, BRD, sm(.2, .3, y) * .5); c = lerp3(c, WH, sm(.09, .03, y) * sm(.2, 0, Math.abs(x))); c = lerp3(c, WH, sm(.07, .03, Math.hypot(x + .22, y - .16))); if (y > .4) c = lerp3(c, c3('#c9a8a0'), .3); const k = .9 + nz(x * 3, y * 3, z * 3) * .2; return [c[0] * k, c[1] * k, c[2] * k]; }); }
  const bones = skeletonFrom(RAB_BONES), sk = new THREE.Skeleton(bones), m = new THREE.SkinnedMesh(RAB_GEO, DEER_MAT); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(sk); m.frustumCulled = false;
  const g = new THREE.Group(); g.add(m); return { g, body: bones[1], head: bones[2], ears: bones[3] };
}

// ---------------- fox (same skeleton layout as the deer, smaller and lower) ----------------
const FOX_BONES = [
  { name: 'root', at: [0, 0, 0], parent: -1 }, { name: 'spine', at: [0, .42, 0], parent: 0 },
  { name: 'neck', at: [.24, .48, 0], parent: 1 }, { name: 'head', at: [.4, .58, 0], parent: 2 }, { name: 'tail', at: [-.3, .44, 0], parent: 1 },
  { name: 'fl1', at: [.2, .4, .07], parent: 1 }, { name: 'fl2', at: [.21, .2, .07], parent: 5 },
  { name: 'fr1', at: [.2, .4, -.07], parent: 1 }, { name: 'fr2', at: [.21, .2, -.07], parent: 7 },
  { name: 'bl1', at: [-.2, .42, .07], parent: 1 }, { name: 'bl2', at: [-.18, .2, .07], parent: 9 },
  { name: 'br1', at: [-.2, .42, -.07], parent: 1 }, { name: 'br2', at: [-.18, .2, -.07], parent: 11 }];
let FOX_GEO = null;
export function makeFox() {
  if (!FOX_GEO) { const P = [], add = (o, b, k) => { o.bone = b; if (k) o.k = k; P.push(o); };
    add(ellipsoid(new V(0, .43, 0), new V(.3, .12, .1)), 1); add(ellipsoid(new V(.17, .46, 0), new V(.14, .14, .1)), 1); add(ellipsoid(new V(-.17, .44, 0), new V(.14, .13, .1)), 1);
    add(capsule(new V(.24, .48, 0), new V(.37, .58, 0), .085, .065), 2, .06);
    add(ellipsoid(new V(.42, .6, 0), new V(.09, .075, .075)), 3, .05); add(capsule(new V(.46, .58, 0), new V(.6, .54, 0), .045, .016), 3, .04);
    [-1, 1].forEach(s => { add(capsule(new V(.39, .65, s * .045), new V(.37, .75, s * .06), .03, .008), 3, .02); });
    [[.2, .07, 5, 6], [.2, -.07, 7, 8]].forEach(([x, z, b1, b2]) => { add(capsule(new V(x, .42, z), new V(x + .01, .2, z), .04, .026), b1, .05); add(capsule(new V(x + .01, .2, z), new V(x + .01, .02, z), .022, .018), b2, .025); add(ellipsoid(new V(x + .03, .015, z), new V(.03, .016, .02)), b2, .02); });
    [[-.2, .07, 9, 10], [-.2, -.07, 11, 12]].forEach(([x, z, b1, b2]) => { add(capsule(new V(x, .45, z), new V(x + .03, .22, z), .07, .03), b1, .06); add(capsule(new V(x + .03, .22, z), new V(x - .04, .1, z), .024, .02), b2, .025); add(capsule(new V(x - .04, .1, z), new V(x - .03, .02, z), .018, .016), b2, .02); });
    add(capsule(new V(-.3, .45, 0), new V(-.5, .36, 0), .05, .085), 4, .06); add(capsule(new V(-.5, .36, 0), new V(-.68, .3, 0), .085, .045), 4, .05);
    const OR = c3('#c8652b'), ORD = c3('#9a4518'), WH = c3('#f4eee6'), BK = c3('#1d1410');
    FOX_GEO = creature(P, FOX_BONES, .06, new V(-.82, -.02, -.16), new V(.66, .82, .16), .011, (x, y, z) => {
      let c = lerp3(OR, ORD, sm(.45, .56, y) * .5);
      c = lerp3(c, WH, sm(.4, .33, y) * sm(.32, .1, Math.abs(x - .05)) * (x > -.2 ? 1 : 0));               // white chest and belly
      c = lerp3(c, WH, sm(.04, 0, Math.hypot(x - .5, y - .54) - .04) * .9);                                 // white muzzle
      c = lerp3(c, WH, sm(-.6, -.66, x));                                                                    // white tail tip
      c = lerp3(c, BK, sm(.2, .1, y) * (y < .35 ? 1 : 0)); c = lerp3(c, BK, sm(.71, .74, y));               // black socks, ear tips
      c = lerp3(c, BK, sm(.02, 0, Math.hypot(x - .6, y - .54)));
      const k = .9 + nz(x * 2, y * 2, z * 2) * .2; return [c[0] * k, c[1] * k, c[2] * k]; }); }
  const bones = skeletonFrom(FOX_BONES), sk = new THREE.Skeleton(bones), m = new THREE.SkinnedMesh(FOX_GEO, DEER_MAT); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(sk); m.frustumCulled = false;
  const g = new THREE.Group(); g.add(m); const B = n => bones[FOX_BONES.findIndex(b => b.name === n)];
  return { g, baseY: .42, body: B('spine'), neck: B('neck'), head: B('head'), tail: B('tail'),
    legs: [[B('fl1'), B('fl2'), 0], [B('fr1'), B('fr2'), Math.PI], [B('bl1'), B('bl2'), Math.PI * .5], [B('br1'), B('br2'), Math.PI * 1.5]].map(([up, lo, ph]) => ({ up, lo, ph })) };
}

// ---------------- water birds: mallards with ducklings, swans ----------------
const BIRD_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
function smoothMesh(parts, K, lo, hi, step, colorFn) {
  const F = (x, y, z) => { let d = 1e9; for (const p of parts) d = smin(d, p.f(x, y, z), p.k || K); return d; };
  const geo = surfaceNet(F, lo, hi, step), P = geo.attributes.position, col = new Float32Array(P.count * 3);
  for (let v = 0; v < P.count; v++) col.set(colorFn(P.getX(v), P.getY(v), P.getZ(v)), v * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo; }
let DUCK_GEO = null, SWAN_GEO = null;
export function makeDuck(male) {
  DUCK_GEO = DUCK_GEO || {}; const key = male ? 'm' : 'f';
  if (!DUCK_GEO[key]) { const P = [ellipsoid(new V(0, .1, 0), new V(.24, .1, .12)), ellipsoid(new V(-.18, .14, 0), new V(.1, .06, .07)), capsule(new V(.15, .14, 0), new V(.2, .3, 0), .06, .05), ellipsoid(new V(.23, .33, 0), new V(.07, .06, .055)), capsule(new V(.27, .32, 0), new V(.36, .3, 0), .025, .018)];
    P[4].k = .02; const GR = c3('#1f5a3a'), BR = c3('#7a4a2e'), GY = c3('#a9a49c'), WH = c3('#efece6'), YL = c3('#e8b23a'), FB = c3('#8a6a48'), FD = c3('#5e4630');
    DUCK_GEO[key] = smoothMesh(P, .06, new V(-.32, -.02, -.15), new V(.4, .42, .15), .01, (x, y, z) => {
      if (x > .27 && y < .34) return YL;
      if (!male) { const k = .85 + nz(x * 4, y * 4, z * 4) * .3; return lerp3(FB, FD, sm(.12, .2, y) * .5 + (x < -.1 ? .3 : 0)).map(v => v * k); }
      let c = GY; c = lerp3(c, BR, sm(.04, .12, x) * sm(.02, .07, y)); c = lerp3(c, c3('#2a2a2a'), sm(-.08, -.17, x)); c = lerp3(c, WH, sm(.225, .24, y) * (1 - sm(.25, .262, y)) * sm(.1, .14, x)); c = lerp3(c, GR, sm(.245, .27, y)); const k = .9 + nz(x * 4, y * 4, z * 4) * .2; return c.map(v => v * k); }); }
  const m = new THREE.Mesh(DUCK_GEO[key], BIRD_MAT); const g = new THREE.Group(); g.add(m); return { g, m };
}
export function makeSwan() {
  if (!SWAN_GEO) { const P = [ellipsoid(new V(0, .16, 0), new V(.42, .16, .2)), ellipsoid(new V(-.3, .24, 0), new V(.16, .1, .14)), capsule(new V(.3, .2, 0), new V(.36, .5, 0), .07, .045), capsule(new V(.36, .5, 0), new V(.3, .78, 0), .045, .04), ellipsoid(new V(.34, .82, 0), new V(.08, .055, .05)), capsule(new V(.4, .8, 0), new V(.52, .74, 0), .028, .016)];
    P[5].k = .02; const WH = c3('#f4f1ec'), OR = c3('#e2662a'), BK = c3('#1a1714');
    SWAN_GEO = smoothMesh(P, .08, new V(-.5, -.02, -.24), new V(.6, .9, .24), .014, (x, y, z) => { if (x > .43 && y < .82) return OR; if (x > .37 && y > .74 && x < .45) return BK; const k = .93 + nz(x * 3, y * 3, z * 3) * .1; return WH.map(v => v * k); }); }
  const m = new THREE.Mesh(SWAN_GEO, BIRD_MAT); const g = new THREE.Group(); g.add(m); return { g, m };
}
