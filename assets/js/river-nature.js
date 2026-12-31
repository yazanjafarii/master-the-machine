// Sunset scenery for the river: sky, sun, clouds, distant ranges, trees, grass, flowers, rocks, deer, rabbits, birds.
// Everything here is generated in code (no outside models or images).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { makeRabbit, makeDuck, makeSwan } from './animals.js';
import { buildFauna } from './river-fauna.js';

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
  m.onBeforeCompile = sh => { sh.uniforms.uTime = uni; sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n float fogF = (1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth)) * .5;\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * vec3(.8, .92, .8), fogF);\n#endif'); sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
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
  const SEG = TOUCH ? 72 : 96;   // must match the bank strip in river.js (step 1.5, 120 wide, warp 1.4)
  const meshH = (s, d, side) => { if (d <= 0) return bankH(s, d, side) - .3; const fi = s / 1.5, i0 = Math.floor(fi), fs = fi - i0, uj = Math.pow(Math.min(1, d / 120), 1 / 1.4) * SEG, j0 = Math.min(SEG - 1, Math.floor(uj));
    const dj = 120 * Math.pow(j0 / SEG, 1.4), dj1 = 120 * Math.pow((j0 + 1) / SEG, 1.4), fj = Math.min(1, Math.max(0, (d - dj) / (dj1 - dj))), s0 = i0 * 1.5, s1 = s0 + 1.5;
    const h00 = bankH(s0, dj, side), h10 = bankH(s1, dj, side), h01 = bankH(s0, dj1, side), h11 = bankH(s1, dj1, side);
    return (fs + fj <= 1 ? h00 + fs * (h10 - h00) + fj * (h01 - h00) : h11 + (1 - fs) * (h01 - h11) + (1 - fj) * (h10 - h11)) - .3; };
  const onBank = (s, d, side) => { const p = C(s).add(NRM(s).multiplyScalar(side * (HALF(s) + d))); p.y = meshH(s, d, side); return p; };
  const nearLake = (s, d) => (s > L0 - 140 && s < L0 - 22 && d < 7) || (Math.abs(s - L0) < 30 && d < 5);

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
        vec3 c=mix(vec3(1.,.8,.36),vec3(1.,.6,.2),smoothstep(-.02,.05,y));               // golden band on the horizon
        c=mix(c,vec3(.97,.38,.14),smoothstep(.04,.13,y));                                    // orange
        c=mix(c,vec3(.8,.17,.17),smoothstep(.11,.27,y));                                     // red
        c=mix(c,vec3(.46,.14,.27),smoothstep(.25,.5,y));                                     // deep rose
        c=mix(c,vec3(.14,.11,.27),smoothstep(.46,.95,y));                                    // dusk overhead
        c=mix(c,c*vec3(.95,.62,.78),(1.-az)*(1.-smoothstep(.05,.45,y))*.55);                // redder, pinker away from the sun
        c+=vec3(1.,.72,.25)*exp(-max(y,0.)*12.)*pow(az,3.)*.6;                               // yellow glow under the sun
        c+=vec3(1.,.66,.25)*pow(sd,5.)*.5+vec3(1.,.88,.55)*pow(sd,40.)*.5;
        { vec3 rt=normalize(cross(sun,vec3(0,1,0))), up=cross(rt,sun); float w=dot(d,sun);
          vec2 q=vec2(dot(d,rt),dot(d,up))/max(w,.01); q.y*=1.16+.06*sin(q.x*40.+t*.7);                 // flattened by the low atmosphere
          float a=atan(q.y,q.x), R=.03+.00022*sin(a*7.+t*2.3)+.00014*sin(a*13.-t*3.7)+.00012*sin(q.y*700.+t*6.);  // shimmering limb
          float r=length(q), disk=(1.-smoothstep(R-.0012,R+.0006,r))*step(0.,w);
          float mu=sqrt(max(0.,1.-r*r/(R*R)));
          vec3 sc=mix(vec3(1.,.42,.1),vec3(1.,.93,.62),pow(mu,.55))*(.55+.45*pow(mu,.4));
          sc*=1.-.07*smoothstep(.3,1.,-q.y/R)*(.5+.5*sin(q.y*1400.));                                   // faint refraction bands near the bottom
          c=mix(c,sc*1.3,disk);
          c+=vec3(1.,.78,.35)*exp(-max(r-R,0.)*55.)*.45*step(0.,w)*(1.-disk); }
        float ang=atan(dot(d,cross(sun,vec3(0,1,0))),d.y-sun.y);                           // soft moving rays
        float rays=pow(.5+.5*sin(ang*22.+sin(ang*7.+t*.15)*2.+t*.05),6.)*pow(sd,10.)*smoothstep(-.02,.06,y);
        c+=vec3(1.,.8,.45)*rays*.12;
        // clouds: a thin deck of cumulus and wispy streaks lit from below by the sun
        if(y>0.){ vec2 uv=d.xz/(y+.09)*.55+vec2(t*.006,t*.002);
          float cu=fbm(uv*1.3), wi=fbm(uv*vec2(.5,3.)+vec2(t*.01,0.));
          float den=smoothstep(.52,.78,cu)*smoothstep(.0,.06,y)*(1.-smoothstep(.35,.7,y));
          float st=smoothstep(.5,.7,wi)*smoothstep(.02,.1,y)*(1.-smoothstep(.3,.6,y))*.9;
          float lit=pow(az,2.)*.8+pow(sd,3.)*1.1+.15;
          vec3 cc=mix(vec3(.36,.18,.28),vec3(1.,.5,.24),clamp(lit*lit,0.,1.)); cc+=vec3(1.,.85,.5)*pow(sd,12.)*smoothstep(.55,.65,cu)*.8;
          float rim=smoothstep(.5,.56,cu)-smoothstep(.56,.7,cu); cc+=vec3(1.,.42,.22)*rim*lit*.6;
          c=mix(c,cc,clamp(den*.85+st*.7,0.,.95)); }
        float stars=step(.9985,h2(floor(d.xz/(y+.3)*240.)))*smoothstep(.6,.95,y)*.25;
        c+=stars*vec3(.9,.9,1.);
        c=mix(c,vec3(.48,.32,.32),smoothstep(0.,-.12,y));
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
  // snow that reads as snow: broken by wind-scoured rock and gullies, blue in the hollows, bright on the ridges
  const SNOWFN = `float sh3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float sn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
      return mix(mix(mix(sh3(i), sh3(i + vec3(1,0,0)), f.x), mix(sh3(i + vec3(0,1,0)), sh3(i + vec3(1,1,0)), f.x), f.y), mix(mix(sh3(i + vec3(0,0,1)), sh3(i + vec3(1,0,1)), f.x), mix(sh3(i + vec3(0,1,1)), sh3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    float gSnow = 0.;
    float snowRelief(vec3 w){ return sn3(w * .45) * .55 + sn3(vec3(w.x * 1.6 + w.z * .5, w.y * .4, w.z * .6)) * .3 + sn3(w * 3.4) * .15; }
    vec3 snowMix(vec3 base, float s, vec3 w, vec3 n){ gSnow = 0.; if (s <= 0.) return base;
      float n1 = sn3(w * .09), n2 = sn3(w * .35), n3 = sn3(w * 1.7), up = clamp(n.y, 0., 1.);
      float gully = smoothstep(.58, .82, sn3(vec3(w.x * .55, w.y * .05, w.z * .55)));
      float m = smoothstep(.42, .62, s + (n1 - .5) * .55 + (n2 - .5) * .25 - (1. - up) * .55) * (1. - gully * .75);
      float rip = sn3(vec3(w.x * .9 + w.z * .3, w.y * .2, w.z * .12)), sas = sn3(vec3(w.x * 2.6, w.y * .6, w.z * .5));
      vec3 sc = mix(vec3(.55, .63, .77), vec3(.88, .9, .92), smoothstep(.15, .95, up) * (.62 + .38 * n3));
      sc *= .9 + .14 * rip - .07 * smoothstep(.55, .8, sas);
      sc *= .86 + .2 * sn3(w * 5.1) * sn3(w * 1.3);                                            // granular, uneven surface
      sc = mix(sc, vec3(.34, .33, .31), smoothstep(.7, .9, sn3(vec3(w.x * .7, w.y * .9, w.z * .7))) * .55 * m);  // rock breaking through
      gSnow = m; return mix(base, sc, m); }`;
  const hazeMat = (haze, amb = .18) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, fog: false });
    m.onBeforeCompile = sh => { sh.uniforms.uHaze = { value: new THREE.Color(haze) }; sh.vertexShader = 'attribute float aHaze; varying float vHaze;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHaze = aHaze;');
      sh.vertexShader = 'attribute float aSnow; varying float vSnow; varying vec3 vSw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSnow = aSnow; vSw = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = 'uniform vec3 uHaze; varying float vHaze; varying float vSnow; varying vec3 vSw;\n' + SNOWFN + '\n' + sh.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = snowMix(diffuseColor.rgb, vSnow, vSw, normalize(cross(dFdx(vSw), dFdy(vSw))));')
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n if (gSnow > .01) { float fd = clamp(1. - length(cameraPosition - vSw) / 900., 0., 1.); float e = .6, h0 = snowRelief(vSw), hx = snowRelief(vSw + vec3(e, 0., 0.)), hz = snowRelief(vSw + vec3(0., 0., e)), hy = snowRelief(vSw + vec3(0., e, 0.)); vec3 gr = vec3(h0 - hx, h0 - hy, h0 - hz) / e; normal = normalize(normal + (viewMatrix * vec4(gr, 0.)).xyz * 1.6 * gSnow * fd); }')
        .replace('#include <dithering_fragment>', 'gl_FragColor.rgb += diffuseColor.rgb * ' + amb.toFixed(2) + ' * (1. - gSnow * .8);\n gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, vHaze);\n#include <dithering_fragment>'); };
    return m; };
  { const NA = TOUCH ? 480 : 780, NR = 40, R0 = 230, R1 = 460, pos = [], col = [], hz = [], idx = [], snA = [];
    const ROCK = hexc('#77756f'), ROCK2 = hexc('#8f8b84'), SNOW = hexc('#ffffff'), FOREST = hexc('#23502f');
    for (let i = 0; i <= NA; i++) { const a = i / NA * 6.2832, ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < NR; j++) { const f = j / (NR - 1), r = R0 + (R1 - R0) * f, x = ca * r, z = sa * r;
        const env = Math.sin(Math.PI * Math.min(1, f * 1.15)) ** .7 * (.55 + .45 * f);                 // rises into the ring, falls off at the edge
        const n = ridged(x * .0048 + 11, z * .0048 - 4, 4), m = vn(x * .0022, z * .0022), fine = vn(x * .03, z * .03) - .5;
        const h = (-6 + env * (n * n * 145 + m * 42 + fine * 3)) * (f < .02 ? 0 : 1);
        pos.push(x, h, z);
        const sn = Math.max(0, Math.min(1, (h - 80 - (vn(x * .05, z * .05) - .5) * 26) / 18)); snA.push(sn);
        let c = h < 74 ? mixc(mixc(FOREST, hexc('#2f6236'), vn(x * .02, z * .02)), ROCK, Math.max(0, (h - 60) / 14)) : mixc(ROCK, ROCK2, vn(x * .03, z * .03));
        col.push(...c); hz.push(Math.min(.82, .12 + f * .55 + Math.max(0, 30 - h) / 260)); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NR - 1; j++) { const a0 = i * NR + j, b0 = (i + 1) * NR + j; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aHaze', new THREE.Float32BufferAttribute(hz, 1)); g.setAttribute('aSnow', new THREE.Float32BufferAttribute(snA, 1)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, hazeMat('#bc8f86')); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = -6; ranges.add(m); }

  /* ---------- the end: a Joffre-style glacier cirque behind the lake ---------- */
  const joffre = new THREE.Group(); scene.add(joffre);
  const JT = TAN(L0 + 40), JN = new THREE.Vector3(-JT.z, 0, JT.x), J0 = C(L0 + 38);
  const jH = (u, v) => { const pk = 112 * Math.exp(-(((u - 150) / 46) ** 2) - ((v + 6) / 54) ** 2) + 82 * Math.exp(-(((u - 124) / 32) ** 2) - ((v + 80) / 34) ** 2) + 76 * Math.exp(-(((u - 130) / 34) ** 2) - ((v - 76) / 32) ** 2);
    const walls = (20 * (1 - Math.exp(-((v / 42) ** 2))) + 26) * Math.min(1, Math.max(0, u / 55)) ** 1.3;    // forested slopes closing the head of the lake
    const glacierCut = 0;
    const base = Math.max(0, u) * .16, det = ridged(u * .034 + 3, v * .034 - 7, 3);
    return Math.max(-1, base + pk + walls - glacierCut + det * det * (7 + pk * .16) * Math.min(1, Math.max(0, u / 25)) - 2); };
  { const NU = TOUCH ? 120 : 170, NV = TOUCH ? 130 : 190, U0 = -4, U1 = 240, V0 = -160, V1 = 160, pos = [], col = [], idx = [], jsn = [];
    const FOR = hexc('#1f4e2d'), FOR2 = hexc('#336a3a'), ROCK = hexc('#7f7d77'), ROCKD = hexc('#56544f'), SNOW = hexc('#ffffff'), ICE = hexc('#cfe8f2');
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = U0 + (U1 - U0) * i / NU, v = V0 + (V1 - V0) * j / NV, eb = Math.min(1, Math.max(0, Math.min(U1 - u, v - V0, V1 - v) / 30)), h = jH(u, v) * eb * eb * (3 - 2 * eb) - 18 * (1 - eb);
      const p = J0.clone().addScaledVector(JT, u).addScaledVector(JN, v); pos.push(p.x, h - .35, p.z);
      const sl = Math.min(1, Math.hypot(jH(u + 1.5, v) - h, jH(u, v + 1.5) - h) / 2.2), nz2 = vn(u * .08, v * .08);
      let c = mixc(FOR, FOR2, nz2); c = mixc(c, mixc(ROCKD, ROCK, nz2), Math.max(0, Math.min(1, (h - 66 + nz2 * 10) / 12)));
      c = mixc(c, ROCKD, Math.max(0, sl - .55) * 1.4);
      const snow = Math.max(0, Math.min(1, (h - 70 - (nz2 - .5) * 22) / 20)); jsn.push(snow);
      const ice = Math.exp(-((v / 22) ** 2)) * Math.max(0, Math.min(1, (u - 88) / 22)) * Math.max(0, Math.min(1, (h - 34) / 12));
      col.push(...c); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a0 = i * (NV + 1) + j, b0 = (i + 1) * (NV + 1) + j; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const hz = new Float32Array(pos.length / 3); for (let k = 0; k < hz.length; k++) { const dx = pos[k * 3] - J0.x, dz = pos[k * 3 + 2] - J0.z; hz[k] = Math.min(.22, .03 + Math.hypot(dx, dz) / 1100); } g.setAttribute('aHaze', new THREE.BufferAttribute(hz, 1)); g.setAttribute('aSnow', new THREE.Float32BufferAttribute(jsn, 1));
    const jmat = hazeMat('#bc8f86', .42); jmat.side = THREE.DoubleSide; const jm = new THREE.Mesh(g, jmat); joffre.add(jm); }

  // instanced scatter split into chunks along the river so off-screen chunks are culled
  const CH = 110;
  // instances are grouped into small square tiles so the renderer can skip tiles that are off-screen or far away,
  // swap to a simpler tree in the distance, and only let nearby trees cast shadows
  const CULL = [], LOD = new Map(), CELL = 64;
  function scatter(geo, mat, N, seed, pick) {
    const r = rng(seed), buckets = new Map(), M = new THREE.Matrix4(), cc = new THREE.Color(); let k = 0;
    for (let i = 0; i < N * 4 && k < N; i++) { const res = pick(r, M, cc); if (!res) continue; const b = Math.floor(M.elements[12] / CELL) + ',' + Math.floor(M.elements[14] / CELL); if (!buckets.has(b)) buckets.set(b, []); buckets.get(b).push([M.clone(), cc.clone()]); k++; }
    const tree = mat === treeMat, far = mat === farMat ? 560 : tree ? (TOUCH ? 230 : 320) : (N > 1000 ? (TOUCH ? 120 : 170) : (TOUCH ? 200 : 280));
    for (const list of buckets.values()) { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = tree; root.add(im);
      CULL.push({ im, c: im.boundingSphere.center.clone(), r: im.boundingSphere.radius, far, tree, hi: geo }); } }
  function cullTiles(cam) {
    const px = cam.position.x, pz = cam.position.z, lodD = TOUCH ? 52 : 95;
    for (const t of CULL) { const d = Math.hypot(t.c.x - px, t.c.z - pz) - t.r; const vis = d < t.far; t.im.visible = vis; if (!vis) continue;
      if (t.tree) { t.im.castShadow = d < 70; const lo = LOD.get(t.hi); if (lo) { const g = d > lodD ? lo : t.hi; if (t.im.geometry !== g) t.im.geometry = g; } } } }
  /* ---------- trees: leafy broadleaf trees and layered pines that sway in the wind ---------- */
  const BARK = hexc('#4b3324');
  const broad = merge([
    [new THREE.CylinderGeometry(.09, .17, 2.2, 7).translate(0, 1.1, 0).toNonIndexed(), () => BARK],
    [new THREE.CylinderGeometry(.04, .07, .9, 5).rotateZ(.9).translate(.32, 1.75, 0).toNonIndexed(), () => BARK],
    ...[[0, 2.75, 0, 1.05, 1], [.62, 2.4, .25, .78, 2], [-.6, 2.45, -.25, .82, 3], [.12, 3.35, -.12, .72, 4], [-.25, 2.2, .6, .66, 5], [.3, 2.3, -.62, .62, 6]].map(([x, y, z, r, sd]) => [blob(x, y, z, r, sd), (px, py) => mixc(hexc('#1f3d1c'), hexc('#6f9a3a'), Math.min(1, Math.max(0, (py - 1.8) / 1.9)) ** 1.2)])]);
  // a fuller conifer: eight drooping tiers of branch clumps, each lobed and jagged, darker inside and lit at the tips
  const pineParts = [[new THREE.CylinderGeometry(.05, .13, 1.5, 7).translate(0, .75, 0).toNonIndexed(), () => BARK]];
  const PD = hexc('#0f2a1b'), PM = hexc('#24492b'), PL = hexc('#5a8c4c'), PW = hexc('#8aa266');
  for (let i = 0; i < 8; i++) { const f = i / 7, r = 1.08 - f * .86, h = .92 - f * .3, y = .75 + i * .46 + f * f * .25, lobes = 7 + (i % 3), rot = i * 1.7;
    const g = new THREE.ConeGeometry(r, h, 20, 2, true), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), rad = Math.hypot(x, z); if (rad < .005) continue;
      const ang = Math.atan2(z, x) + rot, q = rad / r, lobe = Math.pow(Math.abs(Math.cos(ang * lobes / 2)), .7), jag = .07 * Math.sin(ang * 23 + i * 5) + .05 * Math.sin(ang * 37 - i);
      const j = .62 + .38 * lobe + jag * q; p.setXYZ(k, x * j, yy - q * q * (.22 + .18 * lobe), z * j); }
    g.computeVertexNormals(); g.translate(0, y, 0); const gg = g.toNonIndexed(); const n = gg.attributes.normal; for (let k = 0; k < n.count; k++) { n.setY(k, n.getY(k) * .6 + .45); } // soften the shading of each tier
    pineParts.push([gg, (px, py, pz) => { const rr = Math.hypot(px, pz) / Math.max(.2, r), tip = Math.min(1, rr * 1.1); let c = mixc(PD, PM, tip); c = mixc(c, PL, Math.max(0, tip - .55) * 1.6 * (.6 + f * .4)); return mixc(c, PW, Math.max(0, tip - .85) * .9); }]); }
  const pine = merge(pineParts);
  // snow lying on the branches: each cap is the tier's own drooping shape, pulled in from the tips and laid just on top,
  // bright where it faces up, blue-grey where it curls over the edge, thin and broken toward the lobe tips
  const SNT = hexc('#e6edf5'), SNS = hexc('#bccadd'), SNE = hexc('#93a6c2');
  const snowPine = merge([...pineParts, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const f = i / 7, r = 1.08 - f * .86, h = .92 - f * .3, y = .75 + i * .46 + f * f * .25, lobes = 7 + (i % 3), rot = i * 1.7;
    const g = new THREE.ConeGeometry(r, h, 20, 3, true), p = g.attributes.position, cov = .9 - f * .12;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), rad = Math.hypot(x, z);
      const ang = Math.atan2(z, x) + rot, q = rad / r, lobe = Math.pow(Math.abs(Math.cos(ang * lobes / 2)), .7), jag = .07 * Math.sin(ang * 23 + i * 5) + .05 * Math.sin(ang * 37 - i);
      const jj = rad < .005 ? 1 : .62 + .38 * lobe + jag * q, X = x * jj, Y = yy - q * q * (.22 + .18 * lobe), Z = z * jj;
      const sc = cov * (.86 + .14 * lobe) + .05 * Math.sin(ang * 13 + i * 2.1), ax = 0, ay = h / 2;          // shrink toward the tier's apex
      const lump = .035 * (Math.sin(ang * 9 + i) * Math.sin(q * 7 + i * 1.3)) + .05 * (1 - q);
      p.setXYZ(k, ax + (X - ax) * sc, ay + (Y - ay) * sc + .075 + lump, (Z) * sc); }
    g.computeVertexNormals(); g.translate(0, y, 0);
    return [g.toNonIndexed(), (px, py, pz) => { const q = Math.min(1, Math.hypot(px, pz) / (r * cov)); return q > .82 ? mixc(SNS, SNE, (q - .82) / .18) : mixc(SNT, SNS, Math.max(0, q - .35) / .47); }]; })]);
  const treeMat = windMaterial({ vertexColors: true, roughness: .9, metalness: 0 }, time, [.05, 1.4]);
  const farPine = merge([[new THREE.CylinderGeometry(.06, .1, 1, 5).translate(0, .5, 0).toNonIndexed(), () => BARK],
    ...[[1.0, 1.6, .7], [.75, 1.4, 1.5], [.5, 1.2, 2.25]].map(([r, h, y]) => [new THREE.ConeGeometry(r, h, 7, 1).translate(0, y + h / 2 - .2, 0).toNonIndexed(), (px, py, pz) => mixc(hexc('#12301c'), hexc('#3f6e3e'), Math.min(1, Math.hypot(px, pz) / r))])]);
  { const PG = hexc('#2a5a32'), SNL = hexc('#dfe7f0');
    const loPine = snow => merge([[new THREE.CylinderGeometry(.05, .13, 1.5, 5).translate(0, .75, 0).toNonIndexed(), () => BARK],
      ...[0, 1, 2, 3, 4].map(i => { const f = i / 4, r = 1.08 - f * .86, h = (.92 - f * .3) * 1.35, y = .75 + i * .74 + f * f * .4;
        return [new THREE.ConeGeometry(r, h, 8, 1).translate(0, y, 0).toNonIndexed(), (px, py, pz) => { const q = Math.min(1, Math.hypot(px, pz) / r); return snow && q < .55 ? SNL : mixc(PD, PG, q); }]; })]);
    LOD.set(pine, loPine(false)); LOD.set(snowPine, loPine(true));
    LOD.set(broad, merge([[new THREE.CylinderGeometry(.09, .17, 2.2, 5).translate(0, 1.1, 0).toNonIndexed(), () => BARK],
      ...[[0, 2.75, 0, 1.15], [.6, 2.4, .25, .85], [-.6, 2.45, -.25, .88], [.1, 3.3, -.1, .78]].map(([x, y, z, r]) => [new THREE.IcosahedronGeometry(r, 0).translate(x, y, z).toNonIndexed(), (px, py) => mixc(hexc('#1f3d1c'), hexc('#6f9a3a'), Math.min(1, Math.max(0, (py - 1.8) / 1.9)))])])); }
  const farMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); farMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n float fogF = (1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth)) * .6;\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * vec3(.8, .92, .8), fogF);\n#endif'); };
  const plant = (geo, N, seed, dMin, dMax, scaleMin, scaleMax, hMax, avoidLake = true) => { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    scatter(geo, treeMat, N, seed, (r, M, cc) => { const s = r() * LEN, side = r() < .5 ? -1 : 1, d = dMin + Math.pow(r(), 1.4) * (dMax - dMin), h = bankH(s, d, side);
      if (h > hMax || (avoidLake && nearLake(s, d))) return null;
      const p = onBank(s, d, side); p.y -= .15; const z = scaleMin + r() * (scaleMax - scaleMin); q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (.85 + r() * .35), z); M.compose(p, q, sc);
      cc.setHSL(.22 + r() * .1, .3 + r() * .3, .75 + r() * .4); return s; }); };
  plant(broad, TOUCH ? 950 : 2200, 'broad', 3, 44, .75, 1.35, 18);
  plant(pine, TOUCH ? 900 : 2000, 'pine', 7, 66, .9, 1.8, 30);
  { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (const [tg, lo, hi, n, sd] of [[pine, .5, 40, TOUCH ? 1000 : 2300, 'joffre-pines'], [snowPine, 34, 64, TOUCH ? 500 : 1100, 'joffre-snowpines']])
    scatter(tg, treeMat, n, sd, (r, M, cc) => { const u = r() * 150, v = (r() - .5) * 290, h = jH(u, v), sl = Math.hypot(jH(u + 1.5, v) - h, jH(u, v + 1.5) - h) / 1.5;
      if (h < lo || h > hi || sl > 1.6) return null; const p = J0.clone().addScaledVector(JT, u).addScaledVector(JN, v); p.y = h - .5;
      const z = 1.6 + r() * 1.6; q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (1.1 + r() * .5), z); M.compose(p, q, sc); cc.setHSL(.27 + r() * .08, .3 + r() * .2, .75 + r() * .3); return L0 + u; }); }

  { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);   // thick forest on every slope around the lake
    for (const [geo, n, seed] of [[pine, TOUCH ? 1100 : 2200, 'lake-pines'], [broad, TOUCH ? 350 : 700, 'lake-broad'], [snowPine, TOUCH ? 400 : 800, 'lake-snowpines']])
      scatter(geo, treeMat, n, seed, (r, M, cc) => { const s = L0 - 100 + r() * 116, side = r() < .5 ? -1 : 1, d = 3 + Math.pow(r(), 1.2) * 75, h = bankH(s, d, side);
        if (h > 48 || nearLake(s, d) || (geo === snowPine) !== (h > 26)) return null; const p = onBank(s, d, side); p.y -= .2; const z = (geo === pine ? 1.1 : .9) + r() * .9; q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (.9 + r() * .4), z); M.compose(p, q, sc);
        cc.setHSL(.24 + r() * .1, .35 + r() * .25, .72 + r() * .35); return s; }); }
  { const q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);   // a dense, light forest carpeting the far hills so distant slopes read as woods
    scatter(farPine, farMat, TOUCH ? 3000 : 6000, 'far-forest', (r, M, cc) => { const s = 10 + r() * (L0 - 30), side = r() < .5 ? -1 : 1, d = 24 + r() * 92, h = bankH(s, d, side);
      if (h > 46) return null; const p = onBank(s, d, side); p.y -= .3; const z = 2.2 + r() * 1.8; q.setFromAxisAngle(up, r() * 6.28); sc.set(z, z * (1 + r() * .5), z); M.compose(p, q, sc);
      cc.setHSL(.3 + r() * .06, .35 + r() * .2, .5 + r() * .3); return s; }); }
  /* ---------- bushes, rocks, grass and flowers along the water ---------- */
  const bushGeo = merge([[blob(0, .35, 0, .5, 9), (x, y) => mixc(hexc('#1d3a1b'), hexc('#5f8a33'), Math.min(1, y / .8))], [blob(.4, .28, .1, .36, 7), (x, y) => mixc(hexc('#1d3a1b'), hexc('#6f9a3a'), Math.min(1, y / .7))]]);
  plant(bushGeo, TOUCH ? 500 : 1100, 'bush', 1.2, 22, .6, 1.4, 12, false);
  { // fallen logs resting on the flatter ground: bark, pale cut ends, a broken branch or two
    const BK = hexc('#5a4030'), BKD = hexc('#3a2a20'), END = hexc('#c9a878'), RING = hexc('#9a7a52');
    const logG = merge([[new THREE.CylinderGeometry(.32, .36, 4.2, 12, 6).toNonIndexed(), (x, y, z) => mixc(BKD, BK, .5 + .5 * Math.sin(Math.atan2(z, x) * 9 + y * 2.3))],
      [new THREE.CircleGeometry(.31, 16).rotateX(-Math.PI / 2).translate(0, 2.101, 0).toNonIndexed(), (x, y, z) => mixc(END, RING, .5 + .5 * Math.sin(Math.hypot(x, z) * 60))],
      [new THREE.CircleGeometry(.35, 16).rotateX(Math.PI / 2).translate(0, -2.101, 0).toNonIndexed(), (x, y, z) => mixc(END, RING, .5 + .5 * Math.sin(Math.hypot(x, z) * 55))],
      [new THREE.CylinderGeometry(.05, .11, 1.1, 6).translate(0, .55, 0).rotateZ(-.9).translate(.25, .6, 0).toNonIndexed(), () => BK]]);
    const logMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 }), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), sc = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
    scatter(logG, logMat, TOUCH ? 110 : 220, 'logs', (r, M, cc) => { const s = r() * (L0 + 10), side = r() < .5 ? -1 : 1, d = 2 + r() * 26, h = bankH(s, d, side);
      if (h > 12 || Math.abs(bankH(s + 1.5, d, side) - h) + Math.abs(bankH(s, d + 1.5, side) - h) > 1.2) return null;
      const p = onBank(s, d, side); p.y += .12; q.setFromAxisAngle(X, Math.PI / 2); q2.setFromAxisAngle(Y, r() * 6.28); q.premultiply(q2); const z = .7 + r() * .6; sc.set(z, z * (.8 + r() * .6), z); M.compose(p, q, sc);
      cc.setHSL(.07, .2, .7 + r() * .3); return s; }); }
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
  const rabbits = [], dr = rng('deer');
  const nR = TOUCH ? 24 : 40; for (let i = 0; i < nR; i++) { const a = makeRabbit(); root.add(a.g); rabbits.push(Object.assign(a, { s: 30 + (i + dr()) * (SMAX - 60) / nR, side: dr() < .5 ? -1 : 1, d: 1.5 + dr() * 8, dir: dr() < .5 ? -1 : 1, hop: 0, rest: dr() * 3, ang: 0 })); }
  // ducks, ducklings and swans drifting on the river
  const swimmers = [], ringGeo = new THREE.RingGeometry(.6, .7, 40); ringGeo.rotateX(-Math.PI / 2);
  const addSwimmer = (o, s0, lat, dir, sp, kind, lead, off) => { root.add(o.g); const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#ffe8d0', transparent: true, opacity: 0, depthWrite: false })); root.add(ring);
    const w = { ...o, ring, s: s0, lat, dir, sp, kind, lead, off, ph: dr() * 6, rt: dr() * 2, dip: 0 }; swimmers.push(w); return w; };
  const nFam = TOUCH ? 6 : 10; for (let i = 0; i < nFam; i++) { const s0 = 60 + (i + dr()) * (SMAX - 120) / nFam, lat = (dr() - .5) * 10, dir = dr() < .5 ? -1 : 1, sp = .5 + dr() * .4;
    const mom = addSwimmer(makeDuck(dr() < .5), s0, lat, dir, sp, 'duck', null, 0);
    if (dr() < .6) for (let k = 0; k < 2 + Math.floor(dr() * 3); k++) { const ch = addSwimmer(makeDuck(false), s0, lat, dir, sp, 'chick', mom, k + 1); ch.g.scale.setScalar(.45); }
    else addSwimmer(makeDuck(true), s0 - dir * 1.2, lat + 1, dir, sp, 'duck', mom, 0); }
  for (let i = 0; i < (TOUCH ? 4 : 7); i++) { const sw = addSwimmer(makeSwan(), 90 + (i + dr()) * (SMAX - 160) / 7, (dr() - .5) * 9, dr() < .5 ? -1 : 1, .35 + dr() * .25, 'swan', null, 0); sw.g.scale.setScalar(1.25); }
  const fauna = buildFauna({ scene, root, rng, TOUCH, C, NRM, TAN, HALF, L0, SMAX, bankH, onBank });
  const camFwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  function placeOnBank(o, s, d, side, yOff = 0) { const p = onBank(s, Math.max(.2, d), side); o.position.set(p.x, p.y + yOff, p.z); }

  function update(t, dt, cam, sNow) {
    time.value = t; domeMat.uniforms.t.value = t;
    skyG.position.copy(cam.position); { const rc = C(Math.min(sNow, L0 - 70)); ranges.position.set(rc.x, 0, rc.z); }   // steady near the end so no peak slides in and out
    sunCore.position.copy(SUN).multiplyScalar(420); sunGlow.position.copy(SUN).multiplyScalar(410);
    sunCore.visible = false; sunGlow.scale.setScalar(150 * (1 + Math.sin(t * .4) * .04)); sunGlow.material.opacity = .42 + Math.sin(t * .9) * .04; streak.position.copy(SUN).multiplyScalar(405); streak.scale.set(170 * (1 + Math.sin(t * .6) * .05), 5.5, 1);
    cullTiles(cam); fauna.update(t, dt, cam, sNow);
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
  }
  const groundAt = p => { const dx = p.x - J0.x, dz = p.z - J0.z, u = dx * JT.x + dz * JT.z, v = dx * JN.x + dz * JN.z; if (u < -4 || u > 240 || v < -160 || v > 160) return -1e9;
    const eb = Math.min(1, Math.max(0, Math.min(240 - u, v + 160, 160 - v) / 30)); return jH(u, v) * eb * eb * (3 - 2 * eb) - 18 * (1 - eb) - .35; };
  fauna.setGround && fauna.setGround(groundAt);
  return { update, SUN, root, skyG, ranges, deer: fauna.walkers, joffre, groundAt };
}
