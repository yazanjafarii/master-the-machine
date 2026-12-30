// Sunset scenery for the river: sky, sun, clouds, distant ranges, trees, grass, flowers, rocks, deer, rabbits, birds.
// Everything here is generated in code (no outside models or images).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { makeDeer, makeRabbit, makeFox, makeDuck, makeSwan } from './animals.js';

export const SUN = new THREE.Vector3(.1, .118, -1).normalize();

function merge(parts) {
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
  for (const [g, colFn] of parts) { const p = g.attributes.position, nn = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); P[(o + i) * 3] = x; P[(o + i) * 3 + 1] = y; P[(o + i) * 3 + 2] = z;
      N[(o + i) * 3] = nn.getX(i); N[(o + i) * 3 + 1] = nn.getY(i); N[(o + i) * 3 + 2] = nn.getZ(i); const c = colFn(x, y, z); Cc[(o + i) * 3] = c[0]; Cc[(o + i) * 3 + 1] = c[1]; Cc[(o + i) * 3 + 2] = c[2]; }
    o += p.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); return g;
}
const n3 = (x, y, z) => Math.sin(x * 3.1 + y * 1.7) * Math.cos(z * 2.9 - x * 1.3) * .5 + Math.sin(y * 5.3 + z * 4.1) * .25;
function blob(cx, cy, cz, r, seed) { // a lumpy leaf clump with smooth normals
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, nn = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const k = 1 + .22 * n3(v.x * 2 + seed, v.y * 2, v.z * 2) + .08 * n3(v.x * 6, v.y * 6 + seed, v.z * 6);
    nn.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, cx + v.x * r * k, cy + v.y * r * k * .85, cz + v.z * r * k); }
  return g;
}
const hexc = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function windMaterial(opts, uni, amp) {
  const m = new THREE.MeshStandardMaterial(opts);
  m.onBeforeCompile = sh => { sh.uniforms.uTime = uni; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
     #ifdef USE_INSTANCING
       vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
     #else
       vec3 ip = vec3(0.);
     #endif
     float hh = max(position.y - ${amp[1].toFixed(2)}, 0.);
     float gust = .6 + .4 * sin(uTime * .35 + ip.x * .02 + ip.z * .015);
     transformed.x += sin(uTime * 1.6 + ip.x * .35 + ip.z * .2) * ${amp[0].toFixed(3)} * hh * hh * gust;
     transformed.z += cos(uTime * 1.25 + ip.z * .3) * ${amp[0].toFixed(3)} * .7 * hh * hh * gust;`); };
  return m;
}

export function buildNature({ scene, rng, TOUCH, C, NRM, TAN, HALF, LEN, L0, SMAX, bankH }) {
  const time = { value: 0 }, root = new THREE.Group(); scene.add(root);
  const onBank = (s, d, side) => { const p = C(s).add(NRM(s).multiplyScalar(side * (HALF(s) + d))); p.y = bankH(s, d, side) - .3; return p; };
  const nearLake = (s, d) => (s > L0 - 140 && s < L0 - 22 && d < 24) || (Math.abs(s - L0) < 30 && d < 6);

  /* ---------- sky dome: sunset gradient, sun glow, drifting lit clouds, soft rays, first stars ---------- */
  const skyG = new THREE.Group(); scene.add(skyG);
  const domeMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, sun: { value: SUN } },
    vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `uniform float t; uniform vec3 sun; varying vec3 vD;
      float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float v2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<6;i++){ v+=a*v2(p); p=p*2.02+vec2(3.1,1.7); a*=.5; } return v; }
      void main(){ vec3 d=normalize(vD); float y=d.y, sd=max(dot(d,sun),0.);
        float az=max(dot(normalize(d.xz+1e-4),normalize(sun.xz)),0.);
        vec3 c=mix(vec3(1.0,.56,.26),vec3(.93,.42,.36),smoothstep(-.02,.08,y));
        c=mix(c,vec3(.55,.33,.52),smoothstep(.05,.2,y)); c=mix(c,vec3(.2,.2,.45),smoothstep(.16,.42,y)); c=mix(c,vec3(.05,.07,.2),smoothstep(.4,.95,y));
        c=mix(c,c*vec3(.75,.7,1.05),(1.-az)*smoothstep(0.,.3,y)*.6);                    // cooler sky away from the sun
        c+=vec3(1.,.5,.2)*exp(-max(y,0.)*14.)*pow(az,4.)*.55;                              // hot horizon under the sun
        c+=vec3(1.,.55,.25)*pow(sd,6.)*.5+vec3(1.,.7,.42)*pow(sd,48.)*.4;
        { vec3 rt=normalize(cross(sun,vec3(0,1,0))), up=cross(rt,sun); float w=dot(d,sun);
          vec2 q=vec2(dot(d,rt),dot(d,up))/max(w,.01); q.y*=1.16+.06*sin(q.x*40.+t*.7);                 // flattened by the low atmosphere
          float a=atan(q.y,q.x), R=.03+.00022*sin(a*7.+t*2.3)+.00014*sin(a*13.-t*3.7)+.00012*sin(q.y*700.+t*6.);  // shimmering limb
          float r=length(q), disk=(1.-smoothstep(R-.0012,R+.0006,r))*step(0.,w);
          float mu=sqrt(max(0.,1.-r*r/(R*R)));
          vec3 sc=mix(vec3(1.,.36,.1),vec3(1.,.93,.74),pow(mu,.55))*(.55+.45*pow(mu,.4));
          sc*=1.-.07*smoothstep(.3,1.,-q.y/R)*(.5+.5*sin(q.y*1400.));                                   // faint refraction bands near the bottom
          c=mix(c,sc*1.3,disk);
          c+=vec3(1.,.62,.3)*exp(-max(r-R,0.)*70.)*.35*step(0.,w)*(1.-disk); }
        float ang=atan(dot(d,cross(sun,vec3(0,1,0))),d.y-sun.y);                           // soft moving rays
        float rays=pow(.5+.5*sin(ang*22.+sin(ang*7.+t*.15)*2.+t*.05),6.)*pow(sd,10.)*smoothstep(-.02,.06,y);
        c+=vec3(1.,.7,.4)*rays*.12;
        // clouds: a thin deck of cumulus and wispy streaks lit from below by the sun
        if(y>0.){ vec2 uv=d.xz/(y+.09)*.55+vec2(t*.006,t*.002);
          float cu=fbm(uv*1.3), wi=fbm(uv*vec2(.5,3.)+vec2(t*.01,0.));
          float den=smoothstep(.52,.78,cu)*smoothstep(.0,.06,y)*(1.-smoothstep(.35,.7,y));
          float st=smoothstep(.55,.72,wi)*smoothstep(.02,.1,y)*(1.-smoothstep(.2,.45,y))*.7;
          float lit=pow(az,2.)*.8+pow(sd,3.)*1.1+.15;
          vec3 cc=mix(vec3(.32,.2,.35),vec3(1.,.55,.38),clamp(lit,0.,1.)); cc+=vec3(1.,.72,.45)*pow(sd,12.)*smoothstep(.55,.65,cu)*.8;
          float rim=smoothstep(.5,.56,cu)-smoothstep(.56,.7,cu); cc+=vec3(1.,.6,.3)*rim*lit*.6;
          c=mix(c,cc,clamp(den*.92+st*.5,0.,.95)); }
        float stars=step(.9975,h2(floor(d.xz/(y+.3)*240.)))*smoothstep(.45,.85,y)*.6;
        c+=stars*vec3(.9,.9,1.);
        c=mix(c,vec3(.45,.3,.38),smoothstep(0.,-.12,y));
        gl_FragColor=vec4(c,1.); }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(480, 64, 40), domeMat); dome.renderOrder = -10; dome.frustumCulled = false; skyG.add(dome);
  const glowTex = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, s]) => g.addColorStop(o, s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,252,240,1)'], [.36, 'rgba(255,240,200,1)'], [.42, 'rgba(255,190,120,.55)'], [.6, 'rgba(255,140,80,.12)'], [1, 'rgba(255,120,60,0)']]), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,200,140,.75)'], [.2, 'rgba(255,150,90,.32)'], [.5, 'rgba(255,110,80,.08)'], [1, 'rgba(255,90,80,0)']]), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sunCore.renderOrder = sunGlow.renderOrder = -8; skyG.add(sunGlow, sunCore);
  const streak = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,220,170,.5)'], [.3, 'rgba(255,170,110,.18)'], [1, 'rgba(255,140,90,0)']]), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: .55 }));
  streak.renderOrder = -7; skyG.add(streak);

  /* ---------- distant ranges: real 3D mountains in a ring, ridged peaks, snow, lit by the sun, fading into haze ---------- */
  const ranges = new THREE.Group(); scene.add(ranges);
  const vh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return (vh(i, j) * (1 - ux) + vh(i + 1, j) * ux) * (1 - uy) + (vh(i, j + 1) * (1 - ux) + vh(i + 1, j + 1) * ux) * uy; };
  const ridged = (x, y, oct = 6) => { let v = 0, a = .5, f = 1, w = 1; for (let i = 0; i < oct; i++) { let n = 1 - Math.abs(vn(x * f, y * f) * 2 - 1); n *= n * w; w = Math.min(1, n * 2); v += n * a; f *= 2.03; a *= .5; } return v; };
  const hazeMat = (haze, amb = .18) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, fog: false });
    m.onBeforeCompile = sh => { sh.uniforms.uHaze = { value: new THREE.Color(haze) }; sh.vertexShader = 'attribute float aHaze; varying float vHaze;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHaze = aHaze;');
      sh.fragmentShader = 'uniform vec3 uHaze; varying float vHaze;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb += diffuseColor.rgb * ' + amb.toFixed(2) + ';\n gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, vHaze);\n#include <dithering_fragment>'); };
    return m; };
  { const NA = TOUCH ? 420 : 720, NR = 26, R0 = 205, R1 = 440, pos = [], col = [], hz = [], idx = [];
    const ROCK = hexc('#6d5a63'), ROCK2 = hexc('#8a7078'), SNOW = hexc('#f6e6e6'), FOREST = hexc('#2d3a2c');
    for (let i = 0; i <= NA; i++) { const a = i / NA * 6.2832, ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < NR; j++) { const f = j / (NR - 1), r = R0 + (R1 - R0) * f, x = ca * r, z = sa * r;
        const env = Math.sin(Math.PI * Math.min(1, f * 1.15)) ** .7 * (.55 + .45 * f);                 // rises into the ring, falls off at the edge
        const n = ridged(x * .006 + 11, z * .006 - 4, 6), m = vn(x * .0025, z * .0025);
        const h = (-6 + env * (n * n * 150 + m * 40)) * (f < .02 ? 0 : 1);
        pos.push(x, h, z);
        const sn = Math.max(0, Math.min(1, (h - 62 - (vn(x * .05, z * .05) - .5) * 18) / 14));
        let c = h < 16 ? mixc(FOREST, ROCK, Math.max(0, (h - 4) / 12)) : mixc(ROCK, ROCK2, vn(x * .03, z * .03)); c = mixc(c, SNOW, sn);
        col.push(...c); hz.push(Math.min(.82, .12 + f * .55 + Math.max(0, 30 - h) / 260)); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NR - 1; j++) { const a0 = i * NR + j, b0 = (i + 1) * NR + j; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aHaze', new THREE.Float32BufferAttribute(hz, 1)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, hazeMat('#c98a8a')); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = -6; ranges.add(m); }

  /* ---------- the end: a Joffre-style glacier cirque behind the lake ---------- */
  const joffre = new THREE.Group(); scene.add(joffre);
  const JT = TAN(L0 + 40), JN = new THREE.Vector3(-JT.z, 0, JT.x), J0 = C(L0 + 38);
  const jH = (u, v) => { const pk = 92 * Math.exp(-(((u - 92) / 40) ** 2) - ((v + 4) / 50) ** 2) + 66 * Math.exp(-(((u - 76) / 28) ** 2) - ((v + 70) / 30) ** 2) + 60 * Math.exp(-(((u - 82) / 30) ** 2) - ((v - 68) / 28) ** 2);
    const walls = 34 * (1 - Math.exp(-((v / 42) ** 2))) * Math.min(1, Math.max(0, u / 50));    // forested sides of the valley
    const glacierCut = 22 * Math.exp(-((v / 16) ** 2)) * Math.max(0, Math.min(1, (u - 10) / 40)) * Math.exp(-(((u - 55) / 45) ** 2));
    const base = Math.max(0, u) * .16, det = ridged(u * .045 + 3, v * .045 - 7, 5);
    return Math.max(-1, base + pk + walls - glacierCut + det * det * (10 + pk * .25) * Math.min(1, Math.max(0, u / 25)) - 2); };
  { const NU = TOUCH ? 90 : 150, NV = TOUCH ? 100 : 170, U0 = -4, U1 = 210, V0 = -150, V1 = 150, pos = [], col = [], idx = [];
    const FOR = hexc('#20372a'), FOR2 = hexc('#2f4a30'), ROCK = hexc('#7a6d72'), ROCKD = hexc('#4e454c'), SNOW = hexc('#f7f2f2'), ICE = hexc('#cfe8f2');
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = U0 + (U1 - U0) * i / NU, v = V0 + (V1 - V0) * j / NV, eb = Math.min(1, Math.max(0, Math.min(U1 - u, v - V0, V1 - v) / 30)), h = jH(u, v) * eb * eb * (3 - 2 * eb) - 18 * (1 - eb);
      const p = J0.clone().addScaledVector(JT, u).addScaledVector(JN, v); pos.push(p.x, h - .35, p.z);
      const sl = Math.min(1, Math.hypot(jH(u + 1.5, v) - h, jH(u, v + 1.5) - h) / 2.2), nz2 = vn(u * .08, v * .08);
      let c = mixc(FOR, FOR2, nz2); c = mixc(c, mixc(ROCKD, ROCK, nz2), Math.max(0, Math.min(1, (h - 28 + nz2 * 10) / 14)));
      c = mixc(c, ROCKD, Math.max(0, sl - .55) * 1.4);
      const snow = Math.max(0, Math.min(1, (h - 46 - (nz2 - .5) * 18) / 10)) * (1 - Math.max(0, sl - .75) * 2.5);
      const ice = Math.exp(-((v / 15) ** 2)) * Math.max(0, Math.min(1, (u - 18) / 14)) * Math.max(0, Math.min(1, (h - 10) / 8));
      c = mixc(c, SNOW, snow); c = mixc(c, ICE, Math.min(1, ice * 1.2)); col.push(...c); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a0 = i * (NV + 1) + j, b0 = (i + 1) * (NV + 1) + j; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const hz = new Float32Array(pos.length / 3); for (let k = 0; k < hz.length; k++) { const dx = pos[k * 3] - J0.x, dz = pos[k * 3 + 2] - J0.z; hz[k] = Math.min(.45, .06 + Math.hypot(dx, dz) / 600); } g.setAttribute('aHaze', new THREE.BufferAttribute(hz, 1));
    const jmat = hazeMat('#c99098', .5); jmat.side = THREE.DoubleSide; const jm = new THREE.Mesh(g, jmat); joffre.add(jm); }

  // instanced scatter split into chunks along the river so off-screen chunks are culled
  const CH = 110;
  function scatter(geo, mat, N, seed, pick) {
    const r = rng(seed), buckets = new Map(), M = new THREE.Matrix4(), cc = new THREE.Color(); let k = 0;
    for (let i = 0; i < N * 4 && k < N; i++) { const res = pick(r, M, cc); if (!res) continue; const b = Math.floor(res / CH); if (!buckets.has(b)) buckets.set(b, []); buckets.get(b).push([M.clone(), cc.clone()]); k++; }
    for (const list of buckets.values()) { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); root.add(im); } }
  /* ---------- trees: leafy broadleaf trees and layered pines that sway in the wind ---------- */
  const BARK = hexc('#4b3324');
  const broad = merge([
    [new THREE.CylinderGeometry(.09, .17, 2.2, 7).translate(0, 1.1, 0).toNonIndexed(), () => BARK],
    [new THREE.CylinderGeometry(.04, .07, .9, 5).rotateZ(.9).translate(.32, 1.75, 0).toNonIndexed(), () => BARK],
    ...[[0, 2.75, 0, 1.05, 1], [.62, 2.4, .25, .78, 2], [-.6, 2.45, -.25, .82, 3], [.12, 3.35, -.12, .72, 4], [-.25, 2.2, .6, .66, 5], [.3, 2.3, -.62, .62, 6]].map(([x, y, z, r, sd]) => [blob(x, y, z, r, sd), (px, py) => mixc(hexc('#1f3d1c'), hexc('#6f9a3a'), Math.min(1, Math.max(0, (py - 1.8) / 1.9)) ** 1.2)])]);
  const pineParts = [[new THREE.CylinderGeometry(.06, .12, 1.4, 6).translate(0, .7, 0).toNonIndexed(), () => BARK]];
  for (let i = 0; i < 5; i++) { const r = .95 - i * .17, h = 1.15 - i * .1, y = .9 + i * .62, g = new THREE.ConeGeometry(r, h, 11, 2), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), rad = Math.hypot(x, z); if (rad > .01) { const ang = Math.atan2(z, x), j = 1 + .16 * Math.sin(ang * 7 + i * 2) + .08 * Math.sin(ang * 13); p.setXYZ(k, x * j, yy - (rad / r) * .12 * (1 + Math.sin(ang * 5 + i)), z * j); } }
    g.computeVertexNormals(); g.translate(0, y, 0); pineParts.push([g.toNonIndexed(), (px, py) => mixc(hexc('#14301f'), hexc('#4f7a3c'), Math.min(1, Math.max(0, (py - .6) / 3.4)) * .8)]); }
  const pine = merge(pineParts);
  const treeMat = windMaterial({ vertexColors: true, roughness: .9, metalness: 0 }, time, [.05, 1.4]);
  const plant = (geo, N, seed, dMin, dMax, scaleMin, scaleMax, hMax, avoidLake = true) => { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    scatter(geo, treeMat, N, seed, (r, M, cc) => { const s = r() * LEN, side = r() < .5 ? -1 : 1, d = dMin + Math.pow(r(), 1.4) * (dMax - dMin), h = bankH(s, d, side);
      if (h > hMax || (avoidLake && nearLake(s, d))) return null;
      const p = onBank(s, d, side); p.y -= .15; const z = scaleMin + r() * (scaleMax - scaleMin); q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (.85 + r() * .35), z); M.compose(p, q, sc);
      cc.setHSL(.22 + r() * .1, .3 + r() * .3, .75 + r() * .4); return s; }); };
  plant(broad, TOUCH ? 700 : 1500, 'broad', 3, 40, .75, 1.35, 16);
  plant(pine, TOUCH ? 600 : 1300, 'pine', 8, 60, .9, 1.8, 26);
  { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    scatter(pine, treeMat, TOUCH ? 900 : 2200, 'joffre-pines', (r, M, cc) => { const u = r() * 140, v = (r() - .5) * 280, h = jH(u, v), sl = Math.hypot(jH(u + 1.5, v) - h, jH(u, v + 1.5) - h) / 1.5;
      if (h < .5 || h > 32 || sl > 1.3 || (Math.abs(v) < 20 && u > 10)) return null; const p = J0.clone().addScaledVector(JT, u).addScaledVector(JN, v); p.y = h - .5;
      const z = 1.2 + r() * 1.3; q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (1 + r() * .4), z); M.compose(p, q, sc); cc.setHSL(.3 + r() * .05, .3, .55 + r() * .3); return L0 + u; }); }

  /* ---------- bushes, rocks, grass and flowers along the water ---------- */
  const bushGeo = merge([[blob(0, .35, 0, .5, 9), (x, y) => mixc(hexc('#1d3a1b'), hexc('#5f8a33'), Math.min(1, y / .8))], [blob(.4, .28, .1, .36, 7), (x, y) => mixc(hexc('#1d3a1b'), hexc('#6f9a3a'), Math.min(1, y / .7))]]);
  plant(bushGeo, TOUCH ? 500 : 1100, 'bush', 1.2, 22, .6, 1.4, 12, false);
  const rockGeo = new THREE.DodecahedronGeometry(.45, 1); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .18 * n3(x * 3, y * 3, z * 3); p.setXYZ(i, x * k * 1.2, y * k * .7, z * k); } rockGeo.computeVertexNormals(); }
  { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), e = new THREE.Euler();
    scatter(rockGeo, new THREE.MeshStandardMaterial({ color: '#77707a', roughness: .95 }), TOUCH ? 250 : 500, 'rocks', (r, M, cc) => { const s = r() * LEN, side = r() < .5 ? -1 : 1, d = -.4 + Math.pow(r(), 2) * 12, p = onBank(s, Math.max(0, d), side); p.y = Math.max(-.35, p.y) - .1; const z = .4 + r() * 1.3;
      q.setFromEuler(e.set(r() * .4, r() * 6.28, r() * .4)); sc.set(z, z * (.6 + r() * .5), z); M.compose(p, q, sc); cc.setHSL(.75 + r() * .15, .08, .45 + r() * .2); return s; }); }
  // grass tufts
  const tuft = (() => { const P = [], Cc = [], N = []; const base = hexc('#2b4a1d'), tip = hexc('#a9c45a');
    for (let b = 0; b < 7; b++) { const a = b / 7 * 6.28 + Math.sin(b * 3.1), lean = .12 + (b % 3) * .06, h = .38 + ((b * 37) % 10) / 22, w = .035, dx = Math.cos(a), dz = Math.sin(a), ox = dx * .05, oz = dz * .05;
      const pts = [[ox - dz * w, 0, oz + dx * w], [ox + dz * w, 0, oz - dx * w], [ox + dx * lean * .5 - dz * w * .6, h * .55, oz + dz * lean * .5 + dx * w * .6], [ox + dx * lean * .5 + dz * w * .6, h * .55, oz + dz * lean * .5 - dx * w * .6], [ox + dx * lean, h, oz + dz * lean]];
      [[0, 1, 2], [1, 3, 2], [2, 3, 4]].forEach(tri => tri.forEach(i => { P.push(...pts[i]); Cc.push(...mixc(base, tip, pts[i][1] / h)); N.push(dx * .3, .9, dz * .3); })); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; })();
  const grassMat = windMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }, time, [.22, 0]);
  { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    scatter(tuft, grassMat, TOUCH ? 6000 : 14000, 'grass', (r, M, cc) => { const s = r() * LEN, side = r() < .5 ? -1 : 1, d = .3 + Math.pow(r(), 1.3) * 18; if (bankH(s, d, side) > 9) return null;
      const p = onBank(s, d, side); const z = .8 + r() * 1.1; q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (.8 + r() * .6), z); M.compose(p, q, sc); cc.setHSL(.2 + r() * .08, .5, .5 + r() * .5); return s; }); }
  // flowers
  { const geo = new THREE.IcosahedronGeometry(.07, 0).translate(0, .34, 0), cols = ['#ffd84a', '#ff8fb0', '#ffffff', '#c59bff', '#ff6a4a'];
    scatter(geo, windMaterial({ roughness: .7 }, time, [.2, 0]), TOUCH ? 1200 : 2600, 'flowers', (r, M, cc) => { const s = r() * LEN, side = r() < .5 ? -1 : 1, d = .8 + Math.pow(r(), 1.5) * 16; if (bankH(s, d, side) > 8) return null;
      const p = onBank(s, d, side); M.makeTranslation(p.x, p.y, p.z); cc.set(cols[Math.floor(r() * cols.length)]); return s; }); }

  /* ---------- animals: deer that walk, graze and bolt; rabbits that hop; birds crossing the sunset ---------- */
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
  const deer = [], rabbits = [], dr = rng('deer');
  const nD = TOUCH ? 16 : 26; for (let i = 0; i < nD; i++) { const a = makeDeer(dr() < .35); const sc = .85 + dr() * .3; a.g.scale.setScalar(sc); root.add(a.g);
    deer.push(Object.assign(a, { s: 40 + (i + dr()) * (SMAX - 80) / nD, side: dr() < .5 ? -1 : 1, d: 2.5 + dr() * 9, dir: dr() < .5 ? -1 : 1, state: 'walk', timer: dr() * 6, speed: 0, p: dr() * 6, drift: 0 })); }
  const nR = TOUCH ? 24 : 40; for (let i = 0; i < nR; i++) { const a = makeRabbit(); root.add(a.g); rabbits.push(Object.assign(a, { s: 30 + (i + dr()) * (SMAX - 60) / nR, side: dr() < .5 ? -1 : 1, d: 1.5 + dr() * 8, dir: dr() < .5 ? -1 : 1, hop: 0, rest: dr() * 3, ang: 0 })); }
  const nF = TOUCH ? 6 : 11; for (let i = 0; i < nF; i++) { const a = makeFox(); root.add(a.g);
    deer.push(Object.assign(a, { fox: true, s: 50 + (i + dr()) * (SMAX - 100) / nF, side: dr() < .5 ? -1 : 1, d: 2 + dr() * 10, dir: dr() < .5 ? -1 : 1, state: 'walk', timer: dr() * 5, speed: 0, p: dr() * 6, drift: 0 })); }
  // ducks, ducklings and swans drifting on the river
  const swimmers = [], ringGeo = new THREE.RingGeometry(.6, .7, 40); ringGeo.rotateX(-Math.PI / 2);
  const addSwimmer = (o, s0, lat, dir, sp, kind, lead, off) => { root.add(o.g); const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#ffe8d0', transparent: true, opacity: 0, depthWrite: false })); root.add(ring);
    const w = { ...o, ring, s: s0, lat, dir, sp, kind, lead, off, ph: dr() * 6, rt: dr() * 2, dip: 0 }; swimmers.push(w); return w; };
  const nFam = TOUCH ? 6 : 10; for (let i = 0; i < nFam; i++) { const s0 = 60 + (i + dr()) * (SMAX - 120) / nFam, lat = (dr() - .5) * 10, dir = dr() < .5 ? -1 : 1, sp = .5 + dr() * .4;
    const mom = addSwimmer(makeDuck(dr() < .5), s0, lat, dir, sp, 'duck', null, 0);
    if (dr() < .6) for (let k = 0; k < 2 + Math.floor(dr() * 3); k++) { const ch = addSwimmer(makeDuck(false), s0, lat, dir, sp, 'chick', mom, k + 1); ch.g.scale.setScalar(.45); }
    else addSwimmer(makeDuck(true), s0 - dir * 1.2, lat + 1, dir, sp, 'duck', mom, 0); }
  for (let i = 0; i < (TOUCH ? 4 : 7); i++) { const sw = addSwimmer(makeSwan(), 90 + (i + dr()) * (SMAX - 160) / 7, (dr() - .5) * 9, dr() < .5 ? -1 : 1, .35 + dr() * .25, 'swan', null, 0); sw.g.scale.setScalar(1.25); }
  // birds
  const birdMat = new THREE.MeshBasicMaterial({ color: '#2a1a24', side: THREE.DoubleSide, fog: false });
  const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.35, 0, .05, .1, 0, 1, 0, 0, 0, .1, 0, 1, .4, 0, .55], 3));
  const flocks = []; for (let f = 0; f < (TOUCH ? 5 : 9); f++) { const fl = { g: new THREE.Group(), birds: [], c: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 0 }; scene.add(fl.g);
    for (let b = 0; b < 4 + (f * 3) % 8; b++) { const bg = new THREE.Group(), body = mesh(new THREE.SphereGeometry(.12, 6, 5), birdMat); body.scale.set(2.2, .7, .7); bg.add(body);
      const wl = new THREE.Mesh(wingGeo, birdMat), wr = new THREE.Mesh(wingGeo, birdMat); wr.scale.z = -1; bg.add(wl, wr); const row = Math.ceil(b / 2), sd = b % 2 ? 1 : -1;
      fl.birds.push({ bg, wl, wr, off: new THREE.Vector3(-row * 1.6, (Math.random() - .5) * .6, sd * row * 1.3), ph: Math.random() * 6 }); fl.g.add(bg); }
    fl.life = 1e9; flocks.push(fl); }
  // two hawks circling high on the warm air
  const hawks = []; for (let i = 0; i < 2; i++) { const bg = new THREE.Group(), body = mesh(new THREE.SphereGeometry(.22, 8, 6), birdMat); body.scale.set(2.4, .6, .7); bg.add(body);
    const wl = new THREE.Mesh(wingGeo, birdMat), wr = new THREE.Mesh(wingGeo, birdMat); wl.scale.set(2.2, 1, 2.6); wr.scale.set(2.2, 1, -2.6); bg.add(wl, wr); scene.add(bg); hawks.push({ bg, wl, wr, a: i * 3, r: 26 + i * 9, h: 42 + i * 8, c: new THREE.Vector3(), flap: 0 }); }
  const camFwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  function placeOnBank(o, s, d, side, yOff = 0) { const p = onBank(s, Math.max(.2, d), side); o.position.set(p.x, p.y + yOff, p.z); }

  function update(t, dt, cam, sNow) {
    time.value = t; domeMat.uniforms.t.value = t;
    skyG.position.copy(cam.position); ranges.position.set(cam.position.x, 0, cam.position.z);
    sunCore.position.copy(SUN).multiplyScalar(420); sunGlow.position.copy(SUN).multiplyScalar(410);
    sunCore.visible = false; sunGlow.scale.setScalar(150 * (1 + Math.sin(t * .4) * .04)); sunGlow.material.opacity = .42 + Math.sin(t * .9) * .04; streak.position.copy(SUN).multiplyScalar(405); streak.scale.set(170 * (1 + Math.sin(t * .6) * .05), 5.5, 1);
    // deer
    for (const a of deer) { if (Math.abs(a.s - sNow) > 170) { a.g.visible = false; continue; } a.g.visible = true;
      a.timer -= dt; const p = onBank(a.s, a.d, a.side), dc = p.distanceTo(cam.position);
      if (dc < 16 && a.state !== 'run') { a.state = 'run'; a.timer = 2.5 + Math.random() * 2; a.dir = Math.sign(a.s - sNow) || 1; }
      if (a.timer < 0) { const r = Math.random(); a.state = a.state === 'run' ? 'walk' : r < .45 ? 'graze' : r < .9 ? 'walk' : 'run'; a.timer = a.state === 'graze' ? 3 + Math.random() * 5 : a.state === 'run' ? 2 + Math.random() * 2 : 4 + Math.random() * 6; if (a.state === 'walk' && Math.random() < .3) a.dir *= -1; a.drift = (Math.random() - .5) * .8; }
      const tv = a.state === 'run' ? (a.fox ? 7.5 : 6.5) : a.state === 'walk' ? (a.fox ? 1.5 : 1.1) : 0; a.speed += (tv - a.speed) * Math.min(1, dt * 2.5);
      a.s += a.speed * a.dir * dt; a.d = Math.max(1.8, Math.min(16, a.d + a.drift * a.speed * dt * .3)); if (bankH(a.s, a.d, a.side) > 7) a.d = Math.max(1.8, a.d - dt * 2);
      if (a.s < 20 || a.s > SMAX - 10) a.dir *= -1, a.s = Math.max(20, Math.min(SMAX - 10, a.s));
      placeOnBank(a.g, a.s, a.d, a.side, -.05); const T = TAN(a.s).multiplyScalar(a.dir); a.g.rotation.y = Math.atan2(-T.z, T.x) + a.drift * .3 * a.dir;
      const rate = (a.state === 'run' ? 11 : 4.2) * (a.fox ? 1.6 : 1), amp = a.state === 'run' ? .8 : .38; a.p += dt * rate * Math.min(1, a.speed / Math.max(tv, .01) + (tv ? 0 : 0));
      for (const L of a.legs) { const w = Math.sin(a.p + L.ph) * amp * Math.min(1, a.speed); L.up.rotation.z = w; L.lo.rotation.z = Math.max(0, Math.sin(a.p + L.ph + 1.1)) * amp * 1.3 * Math.min(1, a.speed); }
      a.body.position.y = (a.baseY || 1.02) + Math.abs(Math.sin(a.p)) * (a.state === 'run' ? .14 : .03) * (a.fox ? .45 : 1) * Math.min(1, a.speed); a.body.rotation.z = a.state === 'run' ? Math.sin(a.p) * .06 : 0;
      const graze = a.state === 'graze' ? 1 : 0; a.neck.rotation.z += ((graze ? -1.25 : Math.sin(t * .5 + a.s) * .08) - a.neck.rotation.z) * Math.min(1, dt * 2.5); a.head.rotation.z = graze ? .4 + Math.sin(t * 3) * .05 : 0;
      a.tail.rotation.z = Math.sin(t * 6 + a.s) * .3; }
    // rabbits
    for (const b of rabbits) { if (Math.abs(b.s - sNow) > 120) { b.g.visible = false; continue; } b.g.visible = true;
      if (b.hop > 0) { b.hop += dt * 2.6; if (b.hop >= 1) { b.hop = 0; b.rest = .2 + Math.random() * (Math.random() < .2 ? 4 : 1); } else { b.s += b.dir * dt * 1.9; b.d = Math.max(1, Math.min(12, b.d + Math.sin(b.ang) * dt)); } }
      else { b.rest -= dt; if (b.rest < 0) { b.hop = .001; if (Math.random() < .25) b.dir *= -1; b.ang = (Math.random() - .5) * 2; } }
      const p = onBank(b.s, b.d, b.side); const dc = p.distanceTo(cam.position); if (dc < 9 && b.hop === 0) { b.hop = .001; b.dir = Math.sign(b.s - sNow) || 1; }
      placeOnBank(b.g, b.s, b.d, b.side, Math.sin(Math.PI * b.hop) * .45); const T = TAN(b.s).multiplyScalar(b.dir); b.g.rotation.y = Math.atan2(-T.z, T.x) + b.ang * .3;
      b.body.rotation.z = b.hop > 0 ? Math.cos(Math.PI * b.hop) * .35 : Math.sin(t * 9 + b.s) * .02; }
    // swimmers
    for (const w of swimmers) { if (Math.abs(w.s - sNow) > 160) { w.g.visible = w.ring.visible = false; continue; } w.g.visible = w.ring.visible = true;
      if (w.lead) { w.s = w.lead.s - w.lead.dir * w.off * .55; w.lat = w.lead.lat + Math.sin(t * .8 + w.off) * .25 * w.off; w.dir = w.lead.dir; }
      else { w.s += w.dir * w.sp * dt; w.lat += Math.sin(t * .1 + w.ph) * dt * .15; const lim = HALF(w.s) - 1.5; if (Math.abs(w.lat) > lim) w.lat = Math.sign(w.lat) * lim;
        if (w.s < 30 || w.s > SMAX - 20) w.dir *= -1; }
      const p = C(w.s).add(NRM(w.s).multiplyScalar(w.lat)); w.ph += dt; w.g.position.set(p.x, -.29 + Math.sin(w.ph * 2.1) * .015, p.z);
      const T = TAN(w.s).multiplyScalar(w.dir); w.g.rotation.y = Math.atan2(-T.z, T.x) + Math.sin(w.ph * .4) * .12;
      if (w.kind === 'duck' && w.dip <= 0 && Math.random() < dt * .05) w.dip = 1; w.dip = Math.max(0, w.dip - dt * .8); w.g.rotation.z = -Math.sin(w.dip * Math.PI) * .9;
      w.rt += dt; if (w.rt > 1.8) w.rt = 0; const u = w.rt / 1.8; w.ring.position.set(p.x, -.27, p.z); w.ring.scale.setScalar((.3 + u * 2.2) * (w.kind === 'chick' ? .5 : w.kind === 'swan' ? 1.4 : 1)); w.ring.material.opacity = (1 - u) * .22; }
    // hawks
    for (const h of hawks) { h.c.copy(cam.position).addScaledVector(TAN(sNow + 40), 70); h.a += dt * (9 / h.r);
      h.bg.position.set(h.c.x + Math.cos(h.a) * h.r, h.h + Math.sin(t * .3 + h.r) * 2, h.c.z + Math.sin(h.a) * h.r); h.bg.rotation.set(0, -h.a - Math.PI / 2, Math.cos(h.a) * .1 - .25);
      h.flap = (Math.sin(t * .25 + h.r) > .75) ? Math.sin(t * 7) * .6 : .12; h.wl.rotation.x = -h.flap; h.wr.rotation.x = h.flap; }
    // birds: flocks glide across the sunset in a loose V, wings flapping and gliding
    cam.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize(); const side = tmp.set(-camFwd.z, 0, camFwd.x);
    for (const fl of flocks) { fl.life += dt;
      if (fl.life > fl.max) { const dist = 60 + Math.random() * 120, dirS = Math.random() < .5 ? -1 : 1; fl.c.copy(cam.position).addScaledVector(camFwd, dist).addScaledVector(side, -dirS * (70 + dist * .5)); fl.c.y = 14 + Math.random() * 26;
        fl.v.copy(side).multiplyScalar(dirS * (7 + Math.random() * 4)).addScaledVector(camFwd, (Math.random() - .5) * 3); fl.max = (140 + dist) / fl.v.length(); fl.life = 0; }
      fl.c.addScaledVector(fl.v, dt); fl.g.position.copy(fl.c); fl.g.rotation.y = Math.atan2(-fl.v.z, fl.v.x);
      for (const b of fl.birds) { b.ph += dt * (6 + Math.sin(t * .3 + b.ph) * 1.5); const glide = .5 + .5 * Math.sin(t * .6 + b.off.x); const fl2 = Math.sin(b.ph) * (.9 * (1 - glide * .7)) + .15;
        b.wl.rotation.x = -fl2; b.wr.rotation.x = fl2; b.bg.position.copy(b.off).add(tmp.set(0, Math.sin(t * 1.3 + b.ph * .2) * .2, 0)); } }
  }
  return { update, SUN, root, skyG, ranges, deer, joffre };
}
