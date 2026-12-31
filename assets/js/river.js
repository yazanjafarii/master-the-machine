// The River of Knowledge: 2,500 years of thinkers on three streams (body, mind, meaning). Full-screen journey.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { loadBody } from './body3d.js';
import { buildNature, SUN } from './river-nature.js';

const T = window.TRILOGY, VIDS = window.MTM_VIDEOS || [];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COL = { k: new THREE.Color(T.FIELDS.k.color), p: new THREE.Color(T.FIELDS.p.color), f: new THREE.Color(T.FIELDS.f.color) };
const byId = Object.fromEntries(T.people.map(p => [p.id, p])), ideaById = Object.fromEntries(T.ideas.map(i => [i.id, i]));
const TOUCH = matchMedia('(pointer: coarse)').matches;
function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
function yearOf(p) {
  const s = p.years, bc = / BC/.test(s.split('–')[0] + (s.includes('–') ? '' : s)), cen = s.match(/(\d+)(st|nd|rd|th) century/);
  if (cen) return (bc ? -1 : 1) * (+cen[1] * 100 - 50);
  const n = s.match(/\d{1,4}/); if (!n) return 1975; const y = +n[0];
  if (/born/.test(s)) return y; if (/theory/.test(s)) return 1925; return bc ? -y : y;
}
const fmtYear = y => y < 0 ? `${Math.round(-y)} BC` : `${Math.round(y)}`;
function glowTex(hard) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  if (hard) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.22, 'rgba(255,255,255,.9)'); g.addColorStop(.4, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.5)'); g.addColorStop(.55, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const GLOW = glowTex(false), CORE = glowTex(true);
const spr = (color, size, hard, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hard ? CORE : GLOW, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; };

/* ---------- time and space ---------- */
const people = T.people.map(p => Object.assign({}, p, { year: yearOf(p) })).sort((a, b) => a.year - b.year);
let acc = 40; people.forEach((p, i) => { if (i) acc += 7 + 5.5 * Math.log1p(Math.max(0, p.year - people[i - 1].year) / 8); p.s = acc; });
const END = acc, L0 = END + 60, LEN = END + 100, SMAX = L0 - 8;
const S = y => { if (y <= people[0].year) return Math.max(8, people[0].s - (people[0].year - y) * .05); for (let i = 1; i < people.length; i++) { const a = people[i - 1], b = people[i]; if (y <= b.year) return b.year === a.year ? a.s : a.s + (y - a.year) / (b.year - a.year) * (b.s - a.s); } return Math.min(LEN - 10, people.at(-1).s + (y - people.at(-1).year) * .4); };
const Y = s => { if (s <= people[0].s) return people[0].year - (people[0].s - s) / .05; for (let i = 1; i < people.length; i++) { const a = people[i - 1], b = people[i]; if (s <= b.s) return b.s === a.s ? a.year : a.year + (s - a.s) / (b.s - a.s) * (b.year - a.year); } return Math.min(2026, people.at(-1).year + (s - people.at(-1).s) / .4); };
const ERAS = [
  { y: -560, name: 'The ancient world', sub: 'Greece, Rome, India and China' },
  { y: 780, name: 'The Islamic Golden Age', sub: 'Baghdad, Cairo, Córdoba' },
  { y: 1500, name: 'The scientific revolution', sub: 'Dissection, mechanics, reason' },
  { y: 1840, name: 'The birth of psychology', sub: 'The mind enters the lab' },
  { y: 1900, name: 'The 20th century', sub: 'The unconscious, behaviour, meaning' },
  { y: 1960, name: 'The modern mind and body', sub: 'Pain, stress and the brain' },
];
ERAS.forEach(e => e.s = S(e.y));
ERAS.push({ y: 2026, name: 'Where it all meets', sub: 'The body, the mind and the big questions, in you', s: END + 24 });
const MEET = [{ y: 1000, name: 'The streams meet: medicine, mind and philosophy in one person' }, { y: 1885, name: 'The streams meet: psychology is born from physiology and philosophy' }, { y: 1985, name: 'The streams meet: pain, stress and the brain' }].map(m => Object.assign(m, { s: S(m.y) }));
const C = s => new THREE.Vector3(26 * Math.sin(s * .0055) + 10 * Math.sin(s * .0165 + 1.2), 0, -s);
const TAN = s => C(s + .5).sub(C(s - .5)).normalize();
const NRM = s => { const t = TAN(s); return new THREE.Vector3(-t.z, 0, t.x); };
const BASE = { k: -8, p: 0, f: 8 };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const pinch = s => { let k = 1; for (const m of MEET) k -= .82 * Math.exp(-(((s - m.s) / 22) ** 2)); return Math.max(.12, k) * (1 - sstep(END + 8, END + 44, s)); };
const OFF = (f, s) => BASE[f] * pinch(s) + 1.3 * Math.sin(s * .045 + BASE[f]) * (1 - sstep(END + 8, END + 44, s));
const P = (f, s) => C(s).add(NRM(s).multiplyScalar(OFF(f, s)));
const lateral = p => { const w = p.w, t = w.k + w.p + w.f; return (OFF('k', p.s) * w.k + OFF('p', p.s) * w.p + OFF('f', p.s) * w.f) / t; };
const topF = p => ['k', 'p', 'f'].sort((a, b) => p.w[b] - p.w[a])[0];

export function createRiver(root) {
  const canvas = $('canvas', root), labels = $('.rv-labels', root);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, TOUCH ? 1.75 : 2)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor('#5c5e6e');
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#9a8a88', .0046);
  const cam = new THREE.PerspectiveCamera(52, 1, .1, 900);
  scene.add(new THREE.HemisphereLight('#c4d0e6', '#3c3a22', 1.1)); const moon = new THREE.DirectionalLight('#ffb27a', 2.6); moon.position.copy(SUN).multiplyScalar(100); scene.add(moon); scene.add(moon.target);

  /* sky: stars + a soft aurora band */
  { const n = TOUCH ? 1800 : 3200, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), r = rng('sky');
    for (let i = 0; i < n; i++) { const th = r() * 6.283, ph = Math.acos(r() * .9 + .05), rad = 420; p.set([Math.cos(th) * Math.sin(ph) * rad, Math.cos(ph) * rad * .9 + 20, Math.sin(th) * Math.sin(ph) * rad], i * 3); const k = .35 + r() * .65; c.set([k, k, k * 1.08], i * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    var sky = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, map: CORE, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true })); scene.add(sky); }

  /* aurora: three curtains of light in the field colours, far over the horizon */
  const auroraMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f }, k: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform float k; varying vec2 vU;
      float n(float x){ return sin(x)*.5+sin(x*2.3+1.7)*.3+sin(x*5.1+.4)*.2; }
      void main(){ float x=vU.x*14.; vec3 col=vec3(0.);
        for(int i=0;i<3;i++){ float fi=float(i); float base=.28+fi*.13+n(x*.5+t*.05+fi*2.)*.08; float w=.16+.06*n(x+t*.2+fi);
          float band=smoothstep(base-.02,base,vU.y)*exp(-(vU.y-base)/w*2.2); float rays=.55+.45*pow(.5+.5*sin(x*9.+n(x*3.+t*.3)*4.+fi),3.);
          col+=(i==0?a:i==1?b:c)*band*rays*(.5+.5*n(x*.7-t*.12+fi*3.)); }
        float edge=smoothstep(0.,.15,vU.x)*smoothstep(1.,.85,vU.x);
        gl_FragColor=vec4(col*.45*edge*k,1.); }` });
  const aurora = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 230, 96, 1, true, Math.PI * .55, Math.PI * .9), auroraMat); aurora.visible = false;

  /* ---------- the river bed, the three streams, the banks ---------- */
  const STEP = 1.5, NS = Math.ceil(LEN / STEP) + 1;
  function strip(fnL, fnR, segAcross, mat, colorFn) {
    const pos = new Float32Array(NS * (segAcross + 1) * 3), uv = new Float32Array(NS * (segAcross + 1) * 2), idx = [];
    const col = colorFn ? new Float32Array(NS * (segAcross + 1) * 3) : null;
    for (let i = 0; i < NS; i++) { const s = i * STEP, a = fnL(s), b = fnR(s);
      for (let j = 0; j <= segAcross; j++) { const u = j / segAcross, k = i * (segAcross + 1) + j, v = a.clone().lerp(b, u); if (colorFn) { const hgt = colorFn(s, u, v); v.y += hgt[0]; col.set(hgt[1], k * 3); } pos.set([v.x, v.y, v.z], k * 3); uv.set([u, s], k * 2); } }
    for (let i = 0; i < NS - 1; i++) for (let j = 0; j < segAcross; j++) { const a = i * (segAcross + 1) + j, b = a + segAcross + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); scene.add(m); return m;
  }
  const HALF = s => Math.max(Math.abs(OFF('k', s)), Math.abs(OFF('f', s))) + 6 + 20 * Math.exp(-(((s - L0) / 20) ** 2));
  const bedMat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, fogColor: { value: new THREE.Color('#9a8a88') }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f }, moon: { value: SUN } },
    vertexShader: `uniform float t; varying vec2 vU; varying float vD; varying vec3 vW;
      void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.);
        float e=smoothstep(0.,.1,uv.x)*smoothstep(1.,.9,uv.x);
        w.y+=e*(sin((uv.y-t*1.2)*.6+uv.x*4.)*.025+sin(w.x*.3+t*.6)*.02);
        vW=w.xyz; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `#define LAKE0 ${L0.toFixed(1)}
      uniform float t; uniform vec3 fogColor; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform vec3 moon; varying vec2 vU; varying float vD; varying vec3 vW;
      float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      vec3 wav(vec2 q, float far){ vec3 r=vec3(0.); float k=.7, A=.12;            // many small wind-driven wavelets, travelling every which way like real open water
        for(int i=0;i<14;i++){ float an=float(i)*2.3999+.4; vec2 D=vec2(cos(an),sin(an)*.8+.35); D=normalize(D);
          float ph=dot(D,q)*k-t*sqrt(9.8*k)*.55+float(i)*1.7; float sn=sin(ph), cs=cos(ph); float fa=1./(1.+far*k*.06); r.x+=A*sn; r.yz+=A*k*cs*D*fa; k*=1.27; A*=.8; }
        return r; }
      vec3 skyc(vec3 d){ float y=d.y, sd=max(dot(d,moon),0.);
        vec3 c=mix(vec3(1.,.55,.22),vec3(.86,.5,.36),smoothstep(-.02,.08,y)); c=mix(c,vec3(.5,.46,.55),smoothstep(.05,.22,y)); c=mix(c,vec3(.3,.36,.5),smoothstep(.18,.45,y));
        return c+vec3(1.,.55,.2)*pow(sd,8.)*.45+vec3(1.,.72,.4)*pow(sd,60.)*.6; }
      void main(){
        float e=smoothstep(0.,.1,vU.x)*smoothstep(1.,.9,vU.x);
        vec2 q=vW.xz*1.15+vec2(sin(t*.07)*3.,-t*.55);            // world-space ripples, drifting gently with the current
        vec3 W0=wav(q, vD); float h0=W0.x*3.+.5;
        float str=1.15*(.4+.6*e)/(1.+vD*.008);
        vec3 N=normalize(vec3(-W0.y*str, 1., -W0.z*str));
        vec3 V=normalize(cameraPosition-vW);
        float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 refl=skyc(R);
        float sp=max(dot(R,moon),0.);
        float spec=pow(sp,900.)*2.4+pow(sp,140.)*.22+pow(sp,18.)*.03;
        float glint=step(.985,hs(floor(q*9.+vec2(0.,t*2.))))*pow(max(dot(N,normalize(V+moon)),0.),160.)*.9*exp(-vD*.012);
        vec3 deep=mix(vec3(.04,.06,.09),vec3(.1,.12,.15),h0); float lk=smoothstep(LAKE0-75.,LAKE0-30.,vU.y); deep=mix(deep,mix(vec3(.05,.15,.17),vec3(.1,.24,.25),h0),lk*.85);
        vec3 col=mix(deep,refl,clamp(fr*.9+.05,0.,.85))+(spec+glint)*vec3(1.,.74,.45)*e;
        float foam=(1.-e)*smoothstep(.1,.24,wav(q*1.8+3.,vD).x)*.12;
        col+=foam*vec3(.95,.82,.75);
        float f=1.-exp(-vD*vD*.00011);
        gl_FragColor=vec4(mix(col,fogColor,f),1.); }` });
  strip(s => C(s).add(NRM(s).multiplyScalar(-HALF(s))).setY(-.3), s => C(s).add(NRM(s).multiplyScalar(HALF(s))).setY(-.3), 40, bedMat);
  const streamMats = {};
  for (const f of ['k', 'p', 'f']) {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: COL[f] }, k: { value: 1 }, e0: { value: END + 14 }, e1: { value: END + 44 }, l0: { value: L0 } },
      vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: `uniform float t; uniform vec3 c; uniform float k; uniform float e0; uniform float e1; uniform float l0; varying vec2 vU; varying float vD;
        void main(){ float wob=sin(vU.y*1.7-t*2.6+vU.x*6.)*.07+sin(vU.y*4.3-t*4.1)*.04; float x=clamp(abs(vU.x*2.-1.+wob),0.,1.); float caus=.75+.5*pow(.5+.5*sin(vU.y*5.1-t*3.3+sin(vU.x*11.+t)*1.6)*(.5+.5*sin(vU.y*3.7+t*2.1-vU.x*7.)),.6); float core=pow(1.-x,2.2)*caus; float glow=pow(1.-x,.8)*.35;
          float flow=.55+.45*sin(vU.y*.5-t*3.2+sin(vU.y*.13+t*.4)*2.); float streak=pow(.5+.5*sin(vU.y*2.3-t*7.+vU.x*9.),8.)*.6;
          float fade=exp(-vD*.005)*(1.-.62*smoothstep(e0,e1,vU.y))*(1.-smoothstep(l0-16.,l0-3.,vU.y)); gl_FragColor=vec4(c*(core*(1.1+flow*1.2)+glow*1.3+streak*core*1.4)*k*fade*.42,1.); }` });
    streamMats[f] = m;
    strip(s => P(f, s).add(NRM(s).multiplyScalar(-2.4)).setY(.04), s => P(f, s).add(NRM(s).multiplyScalar(2.4)).setY(.04), 6, m).renderOrder = 2;
  }
  const noise = (a, b) => { const v = Math.sin(a * .071 + Math.sin(b * .13) * 2.1) * Math.cos(b * .09 + a * .021) + Math.sin(a * .23 + b * .31) * .35; return v * .5 + .5; };
  const bankMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 });
  const ridge = (a, b) => 1 - Math.abs(Math.sin(a * .37 + Math.sin(b * .29) * 1.6) * Math.cos(b * .41 - a * .13));
  bankMat.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vWp; varying vec3 vWn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = `varying vec3 vWp; varying vec3 vWn;
      float bh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float bn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y); }
      float bf(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*bn(p); p=p*2.07+vec2(5.3,1.9); a*=.5; } return v; }
      ` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float slope = 1. - clamp(vWn.y, 0., 1.);
        float g1 = bf(vWp.xz * .55), g2 = bf(vWp.xz * 2.3 + 7.), g3 = bn(vWp.xz * 9.);
        vec3 tint = diffuseColor.rgb * (.78 + .36 * g1) * (.9 + .2 * g3);
        tint = mix(tint, tint * vec3(1.08, 1.1, .8), smoothstep(.6, .85, g2) * (1. - slope) * .35);       // dry, sunlit patches
        float strata = .5 + .5 * sin(vWp.y * 2.6 + g1 * 5.);
        vec3 rock = mix(vec3(.4, .4, .36), diffuseColor.rgb, .35) * (.7 + .5 * g2) * (.8 + .25 * strata);
        tint = mix(tint, rock, smoothstep(.86, 1.02, slope + (g2 - .5) * .2) * .8);
        tint *= .78 + .22 * smoothstep(.2, .7, g1 + g3 * .3);                                              // hollows and crevices
        diffuseColor.rgb = tint;`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        { float e = .35; vec2 q = vWp.xz;
          float h0 = bf(q * .9), hx = bf((q + vec2(e, 0.)) * .9), hz = bf((q + vec2(0., e)) * .9);
          float f0 = bn(q * 4.), fx = bn((q + vec2(e * .3, 0.)) * 4.), fz = bn((q + vec2(0., e * .3)) * 4.);
          vec3 pw = vec3((h0 - hx) / e * 1.5 + (f0 - fx) / (e * .3) * .12, 0., (h0 - hz) / e * 1.5 + (f0 - fz) / (e * .3) * .12);
          normal = normalize(normal + (viewMatrix * vec4(pw, 0.)).xyz * .55); }`);
  };
  const bankH = (s, d, side) => { const base = Math.min(1, d / 14) ** 1.6 * (1.5 + noise(s * side, d) * 16 + (d > 50 ? (d - 50) * .3 * (.35 + .65 * noise(d * .5, s * .5)) : 0)), k = Math.min(1, d / 18);
    const det = k * (ridge(s * side * .9, d) ** 2 * 2.6 * (.4 + base * .05) * (1 - .65 * Math.min(1, Math.max(0, (d - 26) / 40))) + Math.sin(s * .53 + d * .71 + side) * Math.sin(d * .47 - s * .31) * .9 + Math.sin(s * 1.37 + d * 1.13) * .25);
    const lakeSide = Math.max(0, Math.min(1, (s - (L0 - 12)) / 22)), wall = lakeSide * Math.max(0, Math.min(1, (d - 20) / 26)) * 26;
    return (1 - .88 * Math.exp(-(((s - L0) / 75) ** 2))) * (base + det) + wall * (.7 + .3 * noise(s * .5, d * .5)); };
  const _g1 = new THREE.Color('#4d8a2c'), _g2 = new THREE.Color('#2a6328'), _rk = new THREE.Color('#77705f'), _sn = new THREE.Color('#ffffff'), _mud = new THREE.Color('#5a4a38'), _bc = new THREE.Color();
  for (const side of [-1, 1]) {
    strip(s => C(s).add(NRM(s).multiplyScalar(side * HALF(s))), s => C(s).add(NRM(s).multiplyScalar(side * (HALF(s) + 120))), 64, bankMat,
      (s, u) => { const d = u * 120, h = bankH(s, d, side), v = noise(s * 2.3 + 7, d * 1.9);
        _bc.copy(_g1).lerp(_g2, v * .7 + Math.min(1, h / 10) * .3); if (d < 1.2) _bc.lerp(_mud, 1 - d / 1.2);
        _bc.lerp(_rk, Math.min(1, Math.max(0, (h - 40) / 14)) * .55); if (h > 54 + v * 6) _bc.lerp(_sn, Math.min(1, (h - 54 - v * 6) / 2.5));
        return [h - .3, [_bc.r, _bc.g, _bc.b]]; });
  }

  const nature = buildNature({ scene, rng, TOUCH, C, NRM, TAN, HALF, LEN, L0, SMAX, bankH });
  sky.visible = false; if (location.search.includes('dbg')) window.__nature = nature;

  /* sparks of light swimming down each stream */
  const SPK = TOUCH ? 150 : 300, spg = new THREE.BufferGeometry(), spp = new Float32Array(SPK * 3), spc = new Float32Array(SPK * 3), spd = [];
  { const r = rng('spark'); for (let i = 0; i < SPK; i++) { const f = ['k', 'p', 'f'][i % 3]; spd.push(f, r() * 140 - 20, (r() - .5) * 3, .3 + r() * .7, r() * 6.28); const c = COL[f].clone().lerp(new THREE.Color('#fff'), .45); spc.set([c.r, c.g, c.b], i * 3); } }
  spg.setAttribute('position', new THREE.BufferAttribute(spp, 3)); spg.setAttribute('color', new THREE.BufferAttribute(spc, 3));
  const sparkMat = new THREE.PointsMaterial({ size: .5, map: CORE, vertexColors: true, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(spg, sparkMat));
  /* mist drifting low over the water */
  const MIST = TOUCH ? 22 : 40, mists = [];
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(c); const r = rng('mist');
    for (let i = 0; i < MIST; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, color: new THREE.Color('#f0b8a8'), transparent: true, opacity: .05 + r() * .05, depthWrite: false })); m.scale.set(26 + r() * 20, 5 + r() * 4, 1); scene.add(m); mists.push({ m, o: r() * 160 - 20, lat: (r() - .5) * 22, ph: r() * 6.28 }); } }

  /* fireflies over the banks */
  const FF = TOUCH ? 260 : 520, ffg = new THREE.BufferGeometry(), ffp = new Float32Array(FF * 3), ffBase = [];
  { const r = rng('ff'); for (let i = 0; i < FF; i++) { const s = r() * LEN, side = r() < .5 ? -1 : 1, d = HALF(s) + 1 + r() * 14, b = C(s).add(NRM(s).multiplyScalar(side * d)); b.y = 1 + r() * 5; ffBase.push(b, r() * 6.28); } }
  ffg.setAttribute('position', new THREE.BufferAttribute(ffp, 3));
  scene.add(new THREE.Points(ffg, new THREE.PointsMaterial({ size: .38, map: CORE, color: '#ffe2a8', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })));

  /* ---------- the ending: the streams pour into you ---------- */
  const lakeC = C(L0), lakeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f } },
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec2 vP;
      void main(){ float r=length(vP)/20.; float ang=atan(vP.y,vP.x); float sw=ang+r*5.-t*.35;
        vec3 col=a*(.5+.5*sin(sw))+b*(.5+.5*sin(sw+2.094))+c*(.5+.5*sin(sw+4.188));
        float ring=pow(.5+.5*sin(r*38.-t*1.8),6.)*.35; float g=exp(-r*r*3.)*.8+ring*(1.-r);
        gl_FragColor=vec4(mix(col,vec3(.35,.62,.66),.3)*g*smoothstep(1.,.75,r)*.26,1.); }` });
  const lake = new THREE.Mesh(new THREE.CircleGeometry(20, 96), lakeMat); lake.rotation.x = -Math.PI / 2; lake.position.copy(lakeC).setY(.08); lake.renderOrder = 3; scene.add(lake);
  const you = new THREE.Group(); you.position.copy(lakeC); { const tg = TAN(L0); you.rotation.y = Math.atan2(-tg.x, -tg.z); } scene.add(you);
  const youGlow = spr(new THREE.Color('#F2E9C9'), 26, false, .35); youGlow.position.y = 4; you.add(youGlow);
  let holoMat = null;
  loadBody().then(b => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', b.geo.getAttribute('position')); g.setAttribute('normal', b.geo.getAttribute('normal')); g.setIndex(b.geo.getIndex());
    holoMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { t: { value: 0 }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f }, k: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vY=position.y; gl_Position=projectionMatrix*mv; }',
      fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){ float f=pow(1.-abs(dot(vN,vV)),2.); float h=clamp(vY/1.78,0.,1.);
          vec3 col=mix(h<.5?mix(a,c,h*2.):mix(c,b,(h-.5)*2.),vec3(1.),.25);
          float scan=smoothstep(.0,.02,abs(fract(vY*14.-t*.6)-.5)-.44); float rise=smoothstep(h-.02,h+.02,k*1.05);
          float sweep=exp(-pow((h-fract(t*.12))*18.,2.));
          gl_FragColor=vec4(col*(f*2.6+.2+scan*.4+sweep*1.2)*rise*.9,1.); }` });
    const m = new THREE.Mesh(g, holoMat); m.scale.setScalar(7 / 1.78); you.add(m);
  }).catch(() => {});
  const SW = TOUCH ? 260 : 480, swg = new THREE.BufferGeometry(), swp = new Float32Array(SW * 3), swc = new Float32Array(SW * 3), swd = [];
  { const r = rng('swirl'); for (let i = 0; i < SW; i++) { const f = ['k', 'p', 'f'][i % 3]; swd.push(r() * 6.28, r(), 2 + r() * 5); swc.set([COL[f].r, COL[f].g, COL[f].b], i * 3); } }
  swg.setAttribute('position', new THREE.BufferAttribute(swp, 3)); swg.setAttribute('color', new THREE.BufferAttribute(swc, 3));
  const swMat = new THREE.PointsMaterial({ size: .45, map: CORE, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const swirl = new THREE.Points(swg, swMat); swirl.position.copy(lakeC); scene.add(swirl);

  /* ---------- eras: gates on the banks ---------- */
  const nodes = [];
  const gateMat = new THREE.MeshStandardMaterial({ color: '#141f3a', roughness: .6, metalness: .3, emissive: '#0d1630' });
  const lineMat = new THREE.LineBasicMaterial({ color: '#F2E9C9', transparent: true, opacity: .5 });
  for (const e of ERAS) {
    const s = Math.max(10, e.s - 10), w = HALF(s) + 3, n = NRM(s), c0 = C(s);
    for (const side of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 15, 1.1), gateMat); pil.position.copy(c0).add(n.clone().multiplyScalar(side * w)); pil.position.y = 7.5; 
      const ed = new THREE.LineSegments(new THREE.EdgesGeometry(pil.geometry), lineMat); ed.position.copy(pil.position); 
    }
    const a = c0.clone().add(n.clone().multiplyScalar(-w)).setY(15), b = c0.clone().add(n.clone().multiplyScalar(w)).setY(15), mid = a.clone().lerp(b, .5).setY(19);
    const arch = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(40)), new THREE.LineBasicMaterial({ color: '#F2E9C9', transparent: true, opacity: .75 })); 
    nodes.push({ kind: 'era', s, pos: mid.clone().setY(17.4), html: `<b>${esc(e.name)}</b><span>${esc(e.sub)} · from ${fmtYear(e.y)}</span>` });
  }
  for (const m of MEET) nodes.push({ kind: 'meet', s: m.s, pos: C(m.s).setY(6.5), html: esc(m.name) });

  /* ---------- thinkers: lanterns on the water ---------- */
  const lanterns = {};
  for (const p of people) {
    const r = rng(p.id), lat = lateral(p) + (r() - .5) * 2.2, base = C(p.s).add(NRM(p.s).multiplyScalar(lat)), y = 2.6 + r() * 1.6;
    const col = new THREE.Color(COL.k.r * p.w.k + COL.p.r * p.w.p + COL.f.r * p.w.f, COL.k.g * p.w.k + COL.p.g * p.w.p + COL.f.g * p.w.f, COL.k.b * p.w.k + COL.p.b * p.w.p + COL.f.b * p.w.f).multiplyScalar(1 / (p.w.k + p.w.p + p.w.f)).lerp(new THREE.Color('#fff'), .3);
    const g = new THREE.Group(); g.position.copy(base); scene.add(g);
    const halo = spr(col, 3.2, false, .75), core = spr(col, 1.05, true), refl = spr(col, 2.4, false, .22); halo.position.y = core.position.y = y; refl.position.y = -2.2; refl.scale.set(1.6, 5.5, 1); refl.material.depthTest = false; refl.renderOrder = 3;
    const pillar = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, y - .6, 0), new THREE.Vector3(0, .05, 0)]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .4, blending: THREE.AdditiveBlending }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.02, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .08;
    g.add(halo, core, refl, pillar, ring);
    const L = { kind: 'person', id: p.id, p, s: p.s, g, base: base.clone(), pillar, halo, core, ring, refl, col, y, phase: r() * 6.28, pos: base.clone().setY(y), html: `<b>${esc(p.name)}</b><span>${esc(p.years)}</span>` };
    lanterns[p.id] = L; nodes.push(L);
  }

  /* ---------- the atom: every thinker bursts out of you and finds their place ---------- */
  const AR = 11 * 1.15, atomG = new THREE.Group(); atomG.position.copy(lakeC).setY(8.4); atomG.rotation.y = you.rotation.y; scene.add(atomG);
  const AHUB = { p: new THREE.Vector3(0, AR, 0), k: new THREE.Vector3(-AR * .866, -AR * .5, 0), f: new THREE.Vector3(AR * .866, -AR * .5, 0) };
  const bodyC = lakeC.clone().setY(4);
  const burst = spr(new THREE.Color('#fff4e0'), 4, false, 0); burst.position.copy(bodyC); scene.add(burst);   // the flash when the trilogy breaks open
  for (const p of people) { const r = rng(p.id + 'atom'), w = p.w, sm = w.k + w.p + w.f;
    const v = new THREE.Vector3().addScaledVector(AHUB.k, w.k / sm).addScaledVector(AHUB.p, w.p / sm).addScaledVector(AHUB.f, w.f / sm).multiplyScalar(.9);
    v.x += (r() - .5) * 4; v.y += (r() - .5) * 4; v.z = (r() - .5) * 15;
    const fl = Math.hypot(v.x, v.y + 1.5); if (fl < 5 && Math.abs(v.z) < 3.5) { const k = 5 / Math.max(fl, .01); v.x *= k; v.y = (v.y + 1.5) * k - 1.5; }
    const L = lanterns[p.id]; L.atomLocal = v; L.delay = r() * .38; L.atomWorld = new THREE.Vector3(); }
  const atomEdges = [];
  { const seen = new Set(), add = (a, b, ca, cb) => { const key = a < b ? a + b : b + a; if (seen.has(key)) return; seen.add(key); atomEdges.push([a, b, ca, cb]); };
    for (const p of people) { for (const l of p.links) if (lanterns[l]) add(p.id, l); const sm = p.w.k + p.w.p + p.w.f; for (const f of ['k', 'p', 'f']) if (p.w[f] / sm >= .3) add(p.id, 'hub-' + f); } }
  const aPos = id => id.startsWith('hub-') ? AHUB[id.slice(4)] : lanterns[id].atomLocal;
  const aCol = id => id.startsWith('hub-') ? COL[id.slice(4)] : lanterns[id].col;
  const ASEG = 12, aLp = new Float32Array(atomEdges.length * ASEG * 6), aLc = new Float32Array(atomEdges.length * ASEG * 6), aCurves = [];
  atomEdges.forEach(([a, b], i) => { const pa = aPos(a), pb = aPos(b), m = pa.clone().add(pb).multiplyScalar(.5); m.add(m.clone().normalize().multiplyScalar(pa.distanceTo(pb) * .07)); const cv = new THREE.QuadraticBezierCurve3(pa, m, pb), pts = cv.getPoints(ASEG); aCurves.push({ c: cv, a, b });
    const hub = a.startsWith('hub') || b.startsWith('hub'), al = hub ? .16 : .42, tmp = new THREE.Color();
    for (let j = 0; j < ASEG; j++) { const o = (i * ASEG + j) * 6; aLp.set([pts[j].x, pts[j].y, pts[j].z, pts[j + 1].x, pts[j + 1].y, pts[j + 1].z], o);
      tmp.copy(aCol(a)).lerp(aCol(b), j / ASEG).multiplyScalar(al); aLc.set([tmp.r, tmp.g, tmp.b], o); tmp.copy(aCol(a)).lerp(aCol(b), (j + 1) / ASEG).multiplyScalar(al); aLc.set([tmp.r, tmp.g, tmp.b], o + 3); } });
  const aLg = new THREE.BufferGeometry(); aLg.setAttribute('position', new THREE.BufferAttribute(aLp, 3)); aLg.setAttribute('color', new THREE.BufferAttribute(aLc, 3));
  const aLineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  atomG.add(new THREE.LineSegments(aLg, aLineMat));
  const focLine = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#fff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); atomG.add(focLine); let focLast = null, focA = 0;
  const aPulses = []; for (let i = 0; i < (TOUCH ? 50 : 90); i++) { const sp = spr('#ffffff', .4, true, 0); atomG.add(sp); aPulses.push({ s: sp, c: null, t: Math.random(), v: .2 + Math.random() * .3 }); }
  const fresM = col => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: col }, k: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(vN,vV)),2.2); gl_FragColor=vec4(c*(0.25+f*1.6)*k,1.); }' });
  const aHubs = [];
  for (const f of ['k', 'p', 'f']) { const g = new THREE.Group(); g.position.copy(AHUB[f]); atomG.add(g);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 32), fresM(COL[f].clone())); g.add(orb);
    const heart = spr(COL[f].clone().lerp(new THREE.Color('#fff'), .7), 1.6, true, 0), cor = spr(COL[f], 11, false, 0); g.add(heart, cor);
    const rs = []; for (let i = 0; i < 2; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(2 + i * .65, .022, 8, 120), new THREE.MeshBasicMaterial({ color: COL[f], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); ring.rotation.set(1.1 + i * .6, i * .8, 0); ring.userData.spin = (i ? -1 : 1) * (.55 + i * .3);
      const el = spr(COL[f].clone().lerp(new THREE.Color('#fff'), .55), .42, true, 0); el.position.set(2 + i * .65, 0, 0); ring.add(el); g.add(ring); rs.push(ring); }
    aHubs.push({ f, g, orb, heart, cor, rs }); nodes.push({ kind: 'hub', id: 'hub-' + f, s: SMAX, pos: new THREE.Vector3(), html: `<b style="color:${T.FIELDS[f].color}">${esc(T.FIELDS[f].name)}</b>` }); }
  const aOrbits = [];
  [['k', 19, [1.25, .2, 0]], ['p', 20.5, [.35, 1.15, .4]], ['f', 22, [-.9, -.5, .9]]].forEach(([f, R, rot], i) => { const g = new THREE.Group(); g.position.set(0, -1, 0); g.rotation.set(rot[0], rot[1], rot[2]); atomG.add(g);
    const pts = []; for (let a = 0; a <= 256; a++) { const th = a / 256 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(th) * R, Math.sin(th) * R * .62, 0)); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: COL[f], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(ln);
    const tail = []; for (let j = 0; j < 16; j++) { const sp = spr(j ? COL[f] : COL[f].clone().lerp(new THREE.Color('#fff'), .6), j ? 1.3 * (1 - j / 20) : .6, !j, 0); sp.userData.o = j ? .5 * (1 - j / 16) : 1; g.add(sp); tail.push(sp); }
    aOrbits.push({ g, R, ln, tail, ph: i * 2.1, v: .16 + i * .03, spin: (i % 2 ? -1 : 1) * .025 }); });
  const easeO = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

  /* ---------- influence arcs (shown on selection) ---------- */
  const arcGroup = new THREE.Group(); scene.add(arcGroup); let arcs = [];
  const pulses = []; for (let i = 0; i < 24; i++) { const s = spr('#ffffff', .9, true, 0); scene.add(s); pulses.push({ s, a: null, t: 1 }); }
  function drawArcs(id, extraPath) {
    arcGroup.clear(); arcs = [];
    const add = (a, b, color, op) => { const pa = a.pos.clone(), pb = b.pos.clone(), d = pa.distanceTo(pb), m = pa.clone().lerp(pb, .5); m.y += st.ph > .5 ? d * .1 : Math.min(40, 4 + d * .28);
      const c = new THREE.QuadraticBezierCurve3(pa, m, pb), line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(60)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
      arcGroup.add(line); arcs.push({ c, color }); };
    if (extraPath) for (let i = 0; i < extraPath.length - 1; i++) add(lanterns[extraPath[i]], lanterns[extraPath[i + 1]], new THREE.Color('#F2E9C9'), .9);
    if (id) { const p = byId[id], set = new Set([...p.links, ...T.people.filter(q => q.links.includes(id)).map(q => q.id)]); for (const o of set) if (lanterns[o]) add(lanterns[id], lanterns[o], lanterns[id].col, .75); }
  }

  /* ---------- labels ---------- */
  for (const n of nodes) { const el = document.createElement('button'); el.type = 'button'; el.className = 'rv-lab ' + n.kind; el.tabIndex = -1; el.innerHTML = n.html; if (n.kind === 'person') el.onclick = ev => { ev.stopPropagation(); select(n.id); }; labels.appendChild(el); n.el = el; }

  /* ---------- state + camera ---------- */
  const st = { zoom: 0, tzoom: 0, pit: 0, tpit: 0, focus: null, fT: 0, fp: new THREE.Vector3(), ph: 0, tph: 0, oy: 0, toy: 0, s: 0, ts: 22, yaw: 0, tyaw: 0, play: false, speed: 1, sel: null, filter: null, thread: null, step: 0, threadT: 0, lift: 0, tlift: 0 };
  const clampS = v => Math.max(4, Math.min(SMAX, v));
  function travelTo(s) { st.free = false; st.ts = clampS(s); if (st.ts < SMAX - .5) st.tph = 0; }
  function enterFree() { if (st.free) return; st.free = true; const v = new THREE.Vector3(); cam.getWorldDirection(v); st.fpos = cam.position.clone(); st.cpos = cam.position.clone(); st.fy = st.tfy = Math.atan2(v.x, v.z); st.fpi = st.tfpi = Math.asin(Math.max(-1, Math.min(1, v.y))); st.fv = 0; }
  function groundAt(p) { let bs = SMAX, bd = 1e9; for (let q = L0 - 170; q <= SMAX; q += 3) { const c = C(q), d2 = (c.x - p.x) ** 2 + (c.z - p.z) ** 2; if (d2 < bd) { bd = d2; bs = q; } }
    for (let q = bs - 3; q <= bs + 3; q += .5) { const c = C(Math.min(q, SMAX)), d2 = (c.x - p.x) ** 2 + (c.z - p.z) ** 2; if (d2 < bd) { bd = d2; bs = Math.min(q, SMAX); } }
    const c = C(bs), n = NRM(bs), side = (p.x - c.x) * n.x + (p.z - c.z) * n.z >= 0 ? 1 : -1, d = Math.sqrt(bd) - HALF(bs);
    const g = d <= 0 ? -.3 : bankH(bs, d, side) - .3; return Math.max(g, nature.groundAt ? nature.groundAt(p) : -1e9); }
  function scrollBy(d) { if (st.tph >= 1) { if (st.ph > .9) { enterFree(); st.fv = Math.max(-14, Math.min(14, st.fv + d * .45)); st.fgo = null; } return; } if ((d > 0 && st.ts >= SMAX - .5) || st.tph > 0) { const n = st.tph + d / 80; if (n < 0) { st.tph = 0; travelTo(st.ts + n * 80); } else { st.tph = Math.min(1, n); st.ts = SMAX; } } else travelTo(st.ts + d); }
  function toAtom() { st.free = false; st.ts = SMAX; st.tph = 1; st.tzoom = 0; st.play = false; syncPlay(); }
  /* ---------- panel ---------- */
  const panel = $('.rv-panel', root), FN = { k: 'Kinesiology', p: 'Psychology', f: 'Philosophy' };
  function card(p) {
    const sum = p.w.k + p.w.p + p.w.f, vids = VIDS.filter(v => v.th === p.id).slice(0, 2);
    const linked = [...new Set([...p.links, ...T.people.filter(q => q.links.includes(p.id)).map(q => q.id)])].map(i => people.find(x => x.id === i)).filter(Boolean).sort((a, b) => a.year - b.year);
    return `<button type="button" class="rv-x" data-close aria-label="Close">×</button><p class="rv-k">${esc(p.years)}</p><h3>${esc(p.name)}</h3>
      <div class="rv-bars">${['k', 'p', 'f'].map(f => `<div style="--c:${T.FIELDS[f].color}"><span>${FN[f]}</span><i><b style="width:${Math.round(p.w[f] / sum * 100)}%"></b></i></div>`).join('')}</div>
      <p class="rv-big">${esc(p.idea)}</p><p>${esc(p.bridge)}</p>
      <div class="rv-chips">${p.ideas.map(i => `<span>${esc(ideaById[i].name)}</span>`).join('')}</div>
      ${vids.length ? `<div class="rv-vids">${vids.map(v => `<a href="${v.u}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Watch: ${esc(v.t)}</span></a>`).join('')}</div>` : ''}
      ${linked.length ? `<p class="rv-k" style="margin-top:16px">Travel the connection</p><div class="rv-links">${linked.map(q => `<button type="button" data-go="${q.id}"><i>${q.year < p.year ? '↑ upstream' : '↓ downstream'}</i>${esc(q.name)}<small>${esc(q.years)}</small></button>`).join('')}</div>` : ''}`;
  }
  function intro() {
    return `<p class="rv-k">How to sail it</p><h3>The river of knowledge.</h3><p>Three streams flow from 500 BC to today: <b style="color:${T.FIELDS.k.color}">the body</b>, <b style="color:${T.FIELDS.p.color}">the mind</b> and <b style="color:${T.FIELDS.f.color}">the big questions</b>. Every lantern is a thinker, floating where they lived and leaning toward the fields they shaped. Where the streams braid together, the fields met.</p>
      <p class="rv-k" style="margin-top:16px">Follow a thread</p><div class="rv-threads">${T.threads.map(t => `<button type="button" data-thread="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.line)}</small></button>`).join('')}</div>`;
  }
  panel.addEventListener('click', e => { if (innerWidth <= 900 && !root.classList.contains('has-sel') && !root.classList.contains('sheet') && !e.target.closest('button')) root.classList.add('sheet'); });
  function renderPanel() {
    const th = st.thread; let h = '';
    if (th) h += `<div class="rv-thread"><p class="rv-k">Thread · stop ${st.step + 1} of ${th.stops.length}</p><h4>${esc(th.title)}</h4><div class="rv-steps">${th.stops.map((s, i) => `<button type="button" data-step-to="${i}" aria-current="${i === st.step}"><i></i>${esc(byId[s].name.replace(/ \(.*\)/, ''))}</button>`).join('')}</div>
      <div class="rv-tnav"><button type="button" data-tstep="-1" ${st.step ? '' : 'disabled'}>Back</button><button type="button" data-tauto>${st.tauto ? 'Pause' : 'Play'}</button><button type="button" data-tstep="1" ${st.step < th.stops.length - 1 ? '' : 'disabled'}>Next</button><button type="button" data-tend>End</button></div></div>`;
    h += st.sel ? card(byId[st.sel]) : intro();
    panel.innerHTML = h; root.classList.toggle('has-sel', !!st.sel);
    $$('[data-go]', panel).forEach(b => b.onclick = () => select(b.dataset.go));
    $$('[data-thread]', panel).forEach(b => b.onclick = () => startThread(b.dataset.thread));
    $$('[data-step-to]', panel).forEach(b => b.onclick = () => gotoStep(+b.dataset.stepTo));
    $$('[data-tstep]', panel).forEach(b => b.onclick = () => { st.tauto = false; gotoStep(st.step + +b.dataset.tstep); });
    const ta = $('[data-tauto]', panel); if (ta) ta.onclick = () => { st.tauto = !st.tauto; st.threadT = 0; renderPanel(); };
    const te = $('[data-tend]', panel); if (te) te.onclick = endThread;
    const cl = $('[data-close]', panel); if (cl) cl.onclick = () => { root.classList.remove('sheet'); select(null); };
  }
  function select(id, keepThread) {
    if (!keepThread && st.thread) endThread(true);
    st.sel = id; st.play = false; syncPlay();
    if (id && st.free) { const L = lanterns[id], away = st.fpos.clone().sub(L.pos).setY(0); if (away.lengthSq() < .01) away.set(1, 0, 0); st.fgo = L.pos.clone().addScaledVector(away.normalize(), 7).add(new THREE.Vector3(0, 1.2, 0)); st.flook = id; st.fv = 0; }
    if (id) { if (st.ph < .5) travelTo(lanterns[id].s - 4); st.tlift = innerWidth <= 900 ? 1 : 3; drawArcs(id, st.thread && st.thread.stops); }
    else { st.tlift = 0; drawArcs(null, st.thread && st.thread.stops); }
    renderPanel();
  }
  function startThread(tid) { st.thread = T.threads.find(t => t.id === tid); st.tauto = true; gotoStep(0); }
  function gotoStep(i) { const th = st.thread; if (!th) return; st.step = Math.max(0, Math.min(th.stops.length - 1, i)); st.threadT = 0; select(th.stops[st.step], true); }
  function endThread(silent) { st.thread = null; st.tauto = false; if (!silent) { drawArcs(st.sel); renderPanel(); } }

  /* ---------- controls ---------- */
  const scrub = $('.rv-scrub', root), track = $('.rv-track', scrub), handle = $('.rv-handle', scrub);
  track.innerHTML = ERAS.map((e, i) => { const a = e.s / SMAX * 100, b = ((ERAS[i + 1] || { s: SMAX }).s) / SMAX * 100; return `<span class="rv-era" style="left:${a}%;width:${b - a}%"><em>${esc(e.name.replace('The ', ''))}</em></span>`; }).join('') +
    people.map(p => `<i class="rv-dot" style="left:${p.s / SMAX * 100}%;--c:${T.FIELDS[topF(p)].color}" title="${esc(p.name)}"></i>`).join('');
  let dragScrub = false;
  const scrubTo = e => { const r = track.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); if (x > .985) toAtom(); else travelTo(x * SMAX); };
  track.addEventListener('pointerdown', e => { dragScrub = true; track.setPointerCapture(e.pointerId); st.play = false; syncPlay(); scrubTo(e); });
  track.addEventListener('pointermove', e => { if (dragScrub) scrubTo(e); });
  track.addEventListener('pointerup', () => dragScrub = false);
  const playBtn = $('[data-play]', root), spdBtn = $('[data-speed]', root);
  function syncPlay() { if (playBtn) { playBtn.setAttribute('aria-pressed', st.play); playBtn.innerHTML = st.play ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'; } }
  playBtn.onclick = () => { st.play = !st.play; if (st.play && st.sel) select(null); syncPlay(); };
  spdBtn.onclick = () => { st.speed = st.speed === 1 ? 2.5 : st.speed === 2.5 ? .5 : 1; spdBtn.textContent = st.speed + '×'; };
  $$('[data-field]', root).forEach(b => b.onclick = () => { st.filter = st.filter === b.dataset.field ? null : b.dataset.field; $$('[data-field]', root).forEach(x => x.setAttribute('aria-pressed', x.dataset.field === st.filter)); });
  const q = $('.rv-search input', root), dl = $('#rvNames', root);
  dl.innerHTML = people.map(p => `<option value="${esc(p.name)}"></option>`).join('');
  q.addEventListener('change', () => { const v = q.value.trim().toLowerCase(), p = people.find(x => x.name.toLowerCase() === v) || people.find(x => x.name.toLowerCase().includes(v)); if (p) { select(p.id); q.value = ''; q.blur(); } });

  /* ---------- input on the canvas ---------- */
  const ptr = new Map(); let down = null, moved = 0;
  canvas.addEventListener('pointerdown', e => { root.classList.remove('sheet'); canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); down = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; });
  canvas.addEventListener('pointermove', e => {
    if (!ptr.has(e.pointerId)) { hover(e); return; }
    const p = ptr.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6) { st.play = false; syncPlay(); }
    if (ptr.size === 2 && st.tph >= 1) { const [a, b] = [...ptr.values()], dd = Math.hypot(a.x - b.x, a.y - b.y); if (st.pd) { enterFree(); st.fv = Math.max(-14, Math.min(14, st.fv + (dd - st.pd) * .12)); st.fgo = null; } st.pd = dd; return; }
    if (st.tph >= 1 && st.ph > .9) { enterFree(); st.flook = null; st.tfy += dx * .0038; st.tfpi = Math.max(-1.1, Math.min(1.1, st.tfpi + dy * .0032)); return; }   // inside the map: look around freely
    scrollBy(-dy * (TOUCH ? .5 : .35)); if (st.ph > .3) st.toy = Math.max(-.8, Math.min(.8, st.toy - dx * .006)); else st.tyaw = Math.max(-1, Math.min(1, st.tyaw - dx * .004));
  });
  const up = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); st.pd = 0; if (moved < 8 && down) { const n = pick(down.x, down.y); if (n) select(n.id); else if (st.sel) select(null); } down = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  root.addEventListener('wheel', e => { if (e.target.closest('.rv-panel')) return; e.preventDefault(); scrollBy(e.deltaY * .12); st.play = false; syncPlay(); }, { passive: false });
  addEventListener('keydown', e => { if (e.target.closest('input')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') { scrollBy(25); e.preventDefault(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') { scrollBy(-25); e.preventDefault(); }
    else if (e.key === ' ') { st.play = !st.play; syncPlay(); e.preventDefault(); }
    else if (e.key === 'Escape' && st.sel) select(null); });
  const proj = new THREE.Vector3();
  const scr = p => { proj.copy(p).project(cam); return { x: (proj.x * .5 + .5) * canvas.clientWidth, y: (-proj.y * .5 + .5) * canvas.clientHeight, z: proj.z }; };
  function pick(cx, cy) { const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; let best = null, bd = TOUCH ? 34 : 24; for (const id in lanterns) { const L = lanterns[id], s = scr(L.pos); if (s.z > 1) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = L; } } return best; }
  let hov = null; function hover(e) { if (TOUCH) return; const n = pick(e.clientX, e.clientY); hov = n && n.id; canvas.style.cursor = n ? 'pointer' : 'grab'; }

  /* ---------- HUD ---------- */
  const eraEl = $('.rv-era-now', root), yearEl = $('.rv-year', root), endEl = $('.rv-end', root), hintEl = $('.rv-atom-hint', root);
  endEl.querySelector('[data-connect]').onclick = toAtom; hintEl.querySelector('[data-back-river]').onclick = () => { st.free = false; st.fv = 0; st.fgo = null; st.tph = 0; st.toy = 0; st.tzoom = 0; st.tpit = 0; st.focus = null; };
  endEl.querySelector('[data-again]').onclick = () => { endEl.classList.remove('in'); st.play = false; syncPlay(); travelTo(30); };
  let lastEra = -1;

  /* ---------- loop ---------- */
  let last = performance.now();
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight, pr = renderer.getPixelRatio(); if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setSize(w, h, false); cam.aspect = w / Math.max(h, 1); cam.updateProjectionMatrix(); } }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now; resize();
    if (st.play) { if (st.ts < SMAX - .5) st.ts = clampS(st.ts + dt * 14 * st.speed); else { st.ts = SMAX; st.tph = Math.min(1, st.tph + dt * .12 * st.speed); if (st.tph >= 1) { st.play = false; syncPlay(); } } }
    if (st.thread && st.tauto && !st.play) { st.threadT += dt; if (st.threadT > 6.5) { if (st.step < st.thread.stops.length - 1) gotoStep(st.step + 1); else { st.tauto = false; renderPanel(); } } }
    st.s += (st.ts - st.s) * Math.min(1, dt * 2.6); st.ph += (st.tph - st.ph) * Math.min(1, dt * 2.2); st.oy += (st.toy - st.oy) * .06; st.zoom += (st.tzoom - st.zoom) * Math.min(1, dt * 2.4); st.pit += (st.tpit - st.pit) * Math.min(1, dt * 3); if (st.ph > .9 && !ptr.size && !st.sel && st.tzoom < .03 && Math.abs(st.tpit) < .02) { st.idleT = (st.idleT || 0) + dt; st.toy += (Math.sin(st.idleT * .18) * .35 - st.toy) * Math.min(1, dt * .4); } else st.idleT = st.idleT || 0; st.yaw += (st.tyaw - st.yaw) * .06; st.lift += (st.tlift - st.lift) * .05;
    if (!ptr.size && !st.sel) st.tyaw *= .985;
    const s = st.s, endC = sstep(END + 30, SMAX, s), back = 17 - st.lift * 2.2 + endC * (canvas.clientWidth < 600 ? 14 : 6), c = C(s - back), n = NRM(s - back), ahead = C(s + 12);
    cam.position.copy(c).add(n.multiplyScalar(st.yaw * 14)); cam.position.y = 7.5 + st.lift * .6 + endC * 1.5 + Math.sin(t * .5) * .15;
    let look = st.sel && st.ph < .5 ? lanterns[st.sel].pos.clone().lerp(ahead.setY(1.5), .35) : ahead.setY(1.8).lerp(lakeC.clone().setY(9), endC);
    if (st.ph > .001) { const e = st.ph * st.ph * (3 - 2 * st.ph), A0 = atomG.position, d0 = TAN(L0 - 20).multiplyScalar(-1).setY(0).normalize(), cy = Math.cos(st.oy), sy = Math.sin(st.oy);
      const dir = new THREE.Vector3(d0.x * cy + d0.z * sy, 0, -d0.x * sy + d0.z * cy), asp = canvas.clientWidth / Math.max(1, canvas.clientHeight), dist = (asp < .8 ? 84 : asp < 1.2 ? 64 : 49) * (1.5 - .5 * sstep(.3, 1, st.ph));
      const z = st.zoom, zE = z * z * (3 - 2 * z), dz = dist * (1 - .82 * zE), cp = Math.cos(st.pit), spt = Math.sin(st.pit);
      if (st.focus && lanterns[st.focus]) st.fp.lerp(lanterns[st.focus].pos, Math.min(1, dt * 1.5)); else st.fp.lerp(A0, Math.min(1, dt * 1.5));
      const al = st.sel ? lanterns[st.sel].pos.clone().lerp(A0, .55) : A0.clone().lerp(st.fp, zE * .75);
      const ac = al.clone().addScaledVector(dir, dz * cp).add(new THREE.Vector3(0, 9 * (1 - zE) + spt * dz, 0)); if (ac.y < 1.2) ac.y = 1.2; cam.position.lerp(ac, e);
      look = look.lerp(al, e); }
    if (st.free && st.ph > .9) {   // exploring: fly freely between the people, through the body, wherever you look
      if (st.flook && lanterns[st.flook]) { const v = lanterns[st.flook].pos.clone().sub(st.fpos); st.tfy = Math.atan2(v.x, v.z); st.tfpi = Math.atan2(v.y, Math.hypot(v.x, v.z)); while (st.tfy - st.fy > Math.PI) st.tfy -= Math.PI * 2; while (st.tfy - st.fy < -Math.PI) st.tfy += Math.PI * 2; }
      st.fy += (st.tfy - st.fy) * Math.min(1, dt * 5); st.fpi += (st.tfpi - st.fpi) * Math.min(1, dt * 5); st.fv *= Math.exp(-dt * 2.2);
      const fwd = new THREE.Vector3(Math.cos(st.fpi) * Math.sin(st.fy), Math.sin(st.fpi), Math.cos(st.fpi) * Math.cos(st.fy));
      if (st.fgo) { st.fpos.lerp(st.fgo, Math.min(1, dt * 1.4)); if (st.fpos.distanceTo(st.fgo) < .25) st.fgo = null; }
      st.fpos.addScaledVector(fwd, st.fv * dt);
      const off = st.fpos.clone().sub(atomG.position), ol = off.length(); if (ol > 62) st.fpos.addScaledVector(off.multiplyScalar(1 / ol), -(ol - 62) * Math.min(1, dt * 4));
      st.cpos.lerp(st.fpos, Math.min(1, dt * 8)); cam.position.copy(st.cpos); look = st.cpos.clone().add(fwd); }
    if (st.ph > .05) { const gy = groundAt(cam.position) + 1.8; if (cam.position.y < gy) { cam.position.y = gy; if (st.free) { st.fpos.y = Math.max(st.fpos.y, gy); st.cpos.y = gy; } } }   // never sink into the hills
    cam.lookAt(look);
    sky.position.set(cam.position.x, 0, cam.position.z); nature.update(t, dt, cam, s);
    bedMat.uniforms.t.value = t; lakeMat.uniforms.t.value = t; auroraMat.uniforms.t.value = t;
    aurora.position.set(cam.position.x, 62, cam.position.z); { const F = TAN(s); aurora.rotation.y = Math.atan2(-F.x, -F.z); }
    { const base = Math.floor(s / 160) * 160; for (let i = 0; i < SPK; i++) { const f = spd[i * 5], o = spd[i * 5 + 1], lat = spd[i * 5 + 2], v = spd[i * 5 + 3], ph = spd[i * 5 + 4];
        let ss = s - 20 + ((o + t * 6 * v + 2000) % 160); if (ss > SMAX + 6) ss = -999; const q = ss < 0 ? null : P(f, ss).add(NRM(ss).multiplyScalar(lat * pinch(ss)));
        if (q) spp.set([q.x, .25 + Math.abs(Math.sin(t * 2 * v + ph)) * .5, q.z], i * 3); else spp.set([0, -50, 0], i * 3); } spg.attributes.position.needsUpdate = true; }
    for (const q of mists) { const ss = s - 20 + ((q.o + t * .8 + 2000) % 160); const c0 = C(ss).add(NRM(ss).multiplyScalar(q.lat * Math.min(1, HALF(ss) / 14) + Math.sin(t * .2 + q.ph) * 2)); q.m.position.set(c0.x, 1.4, c0.z); }
    const endK = sstep(END + 18, SMAX - 2, s);
    if (holoMat) { holoMat.uniforms.t.value = t; holoMat.uniforms.k.value += (endK * 1.1 - holoMat.uniforms.k.value) * Math.min(1, dt * 1.4); }
    youGlow.material.opacity = .08 + endK * .3; swMat.opacity = endK * .9;
    for (let i = 0; i < SW; i++) { const a0 = swd[i * 3], ph = swd[i * 3 + 1], rad = swd[i * 3 + 2], u = (ph + t * .08) % 1, ang = a0 + t * .6 + u * 6, rr = rad * (1 - u * .75) + 1.2;
      swp.set([Math.cos(ang) * rr, u * 8, Math.sin(ang) * rr], i * 3); } swg.attributes.position.needsUpdate = true;
    endEl.classList.toggle('in', s > SMAX - 6 && !st.sel && st.ph < .04); hintEl.classList.toggle('in', st.ph > .92 && !st.sel && !st.thread);
    for (const f in streamMats) { const m = streamMats[f]; m.uniforms.t.value = t; m.uniforms.k.value += (((!st.filter || st.filter === f) ? 1 : .18) - m.uniforms.k.value) * .08; }
    // fireflies
    for (let i = 0; i < FF; i++) { const b = ffBase[i * 2], ph = ffBase[i * 2 + 1]; ffp.set([b.x + Math.sin(t * .4 + ph) * 1.2, b.y + Math.sin(t * .7 + ph * 2) * .8, b.z + Math.cos(t * .35 + ph) * 1.2], i * 3); } ffg.attributes.position.needsUpdate = true;
    // the atom
    // flying inside the map: whoever sits nearest the middle of the view becomes the focus, and their connections light up
    if (st.ph > .95 && (st.free || st.zoom > .18)) { st.fT -= dt; if (st.fT <= 0) { st.fT = .25; cam.updateMatrixWorld(); let best = null, bd = 1e9, cd = 1e9; const W2 = canvas.clientWidth / 2, H2 = canvas.clientHeight * .46, v = new THREE.Vector3();
        for (const id in lanterns) { const L = lanterns[id]; if (L.li < .9) continue; v.copy(L.pos).project(cam); if (v.z > 1) continue; const dx = v.x * W2, dy = -v.y * canvas.clientHeight / 2 + (canvas.clientHeight / 2 - H2), d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = id; } if (id === st.focus) cd = d2; }
        if (best && best !== st.focus && (bd < cd * .6 || cd > 1e8)) st.focus = best; } }
    else if (!st.free && st.zoom < .12) st.focus = null;
    const HL = st.sel || st.focus;
    if (HL !== focLast) { focLast = HL; const pts = []; if (HL) for (const q of aCurves) if (q.a === HL || q.b === HL) { const pp = q.c.getPoints(24); for (let j = 0; j < 24; j++) pts.push(pp[j], pp[j + 1]); }
      focLine.geometry.setFromPoints(pts.length ? pts : [new THREE.Vector3(), new THREE.Vector3()]); focLine.material.color.copy(HL ? lanterns[HL].col : COL.k).lerp(new THREE.Color('#fff'), .35); focA = 0; }
    focA = Math.min(1, focA + dt * 1.6); focLine.material.opacity = HL && st.ph > .9 ? focA * .95 : 0;
    { const P0 = st.ph, e = P0 * P0 * (3 - 2 * P0), dimA = HL || st.filter || st.thread ? .35 : 1;
      atomG.visible = P0 > .002; aLineMat.opacity = Math.max(0, (P0 - .62) / .38) * .9 * dimA;
      atomG.updateMatrixWorld();
      for (const h of aHubs) { const k = easeO((P0 - .03) / .36), on = !st.filter || st.filter === h.f; h.g.scale.setScalar(Math.max(.001, k)); h.orb.material.uniforms.k.value = k * (on ? 1 : .3); h.heart.material.opacity = k * (on ? 1 : .3); h.cor.material.opacity = k * .45 * (on ? 1 : .3);
        h.heart.scale.setScalar(1.6 * (1 + Math.sin(t * 1.4) * .12)); h.rs.forEach(r => { r.rotation.z += dt * r.userData.spin; r.material.opacity = k * .55; r.children[0].material.opacity = k; }); }
      nodes.forEach(nd => { if (nd.kind === 'hub') nd.pos.copy(AHUB[nd.id.slice(4)]).applyMatrix4(atomG.matrixWorld); });
      for (const o of aOrbits) { const k = Math.min(1, Math.max(0, (P0 - .18) / .4)); o.g.rotation.z += dt * o.spin; o.ln.material.opacity = k * .3 * dimA; o.tail.forEach((sp, j) => { const th = o.ph + t * o.v - j * .022; sp.position.set(Math.cos(th) * o.R, Math.sin(th) * o.R * .62, 0); sp.material.opacity = k * sp.userData.o; }); }
      for (const q of aPulses) { if (P0 < .64) { q.s.material.opacity = 0; continue; } if (!q.c || q.t >= 1) { q.c = aCurves[Math.floor(Math.random() * aCurves.length)]; q.t = 0; q.v = .2 + Math.random() * .3; q.s.material.color.copy(aCol(q.c.a)); }
        q.t += dt * q.v; q.s.position.copy(q.c.c.getPoint(Math.min(1, q.t))); const hot = HL && (q.c.a === HL || q.c.b === HL); q.s.material.opacity = Math.sin(Math.PI * Math.min(1, q.t)) * ((P0 - .64) / .36) * (HL ? (hot ? 1 : .08) : .7); }
      for (const id in lanterns) { const L = lanterns[id], li = (P0 - .5 - L.delay * .62) / .26, k = easeO(li); L.li = Math.max(0, Math.min(1, li));
        if (P0 > .002) { L.atomWorld.copy(L.atomLocal).applyMatrix4(atomG.matrixWorld); if (li > 0) L.g.position.copy(bodyC).lerp(L.atomWorld, k); else L.g.position.copy(L.base); }
        else L.g.position.copy(L.base);
        const water = P0 < .02; L.pillar.visible = L.ring.visible = L.refl.visible = water; L.g.visible = water || li > 0; }
      burst.material.opacity = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (P0 - .46) / .22)))) * .9; burst.scale.setScalar(4 + Math.max(0, P0 - .46) * 60); }
    // lanterns
    const linked = HL ? new Set([...byId[HL].links, ...T.people.filter(q => q.links.includes(HL)).map(q => q.id)]) : null;
    for (const id in lanterns) {
      const L = lanterns[id], on = !st.filter || topF(L.p) === st.filter || L.p.w[st.filter] / (L.p.w.k + L.p.w.p + L.p.w.f) >= .35;
      const sel = HL === id, lit = sel || (linked && linked.has(id)) || hov === id, dim = (HL && !lit) || !on;
      const bob = Math.sin(t * 1.1 + L.phase) * .25, ly = st.ph > .002 && L.li > 0 ? bob * .4 : L.y + bob; L.halo.position.y = L.core.position.y = ly; L.pos.copy(L.g.position); L.pos.y += ly;
      const grow = st.ph > .002 && L.li > 0 ? .25 + .75 * L.li : 1;
      const k = sel ? 1.7 : lit ? 1.25 : 1;
      L.halo.scale.setScalar(3.2 * k * grow * (1 + Math.sin(t * 2 + L.phase) * .06)); L.core.scale.setScalar(1.05 * k * grow);
      L.halo.material.opacity += ((dim ? .12 : .78) - L.halo.material.opacity) * .1; L.core.material.opacity += ((dim ? .25 : 1) - L.core.material.opacity) * .1; L.refl.material.opacity = L.core.material.opacity * (.22 + .1 * Math.sin(t * 7 + L.phase * 3)); L.refl.position.x = Math.sin(t * 2.3 + L.phase) * .18; L.refl.scale.set(1.3 + .4 * Math.sin(t * 5.1 + L.phase), 5.5 + Math.sin(t * 3 + L.phase) * .7, 1);
      const rp = (t * .45 + L.phase) % 1; L.ring.scale.setScalar(1 + rp * (sel ? 3.5 : 1.8)); L.ring.material.opacity = (1 - rp) * (dim ? .1 : sel ? .9 : .45);
    }
    // pulses along arcs
    for (const q of pulses) { if (!arcs.length) { q.s.material.opacity = 0; continue; } if (q.t >= 1) { q.a = arcs[Math.floor(Math.random() * arcs.length)]; q.t = Math.random() * -.6; q.s.material.color.copy(q.a.color); } q.t += dt * .55; const tt = Math.max(0, Math.min(1, q.t)); q.s.position.copy(q.a.c.getPoint(tt)); q.s.material.opacity = q.t < 0 ? 0 : Math.sin(Math.PI * tt); }
    { const W0 = canvas.clientWidth, H0 = canvas.clientHeight, e = st.ph * st.ph * (3 - 2 * st.ph);
      const want = W0 <= 900 ? (st.sel ? H0 * .2 : H0 * .02 * e) : 0, wantX = W0 > 900 ? 195 * e : 0;
      st.vo = (st.vo || 0) + (want - (st.vo || 0)) * .08; st.vx = (st.vx || 0) + (wantX - (st.vx || 0)) * .2;
      if (Math.abs(st.vo) > .5 || Math.abs(st.vx) > .5) cam.setViewOffset(W0, H0, st.vx, st.vo, W0, H0); else if (cam.view) cam.clearViewOffset(); }
    renderer.render(scene, cam);
    // labels near the camera
    const W = canvas.clientWidth, H = canvas.clientHeight, boxes = [];
    // labels fade smoothly: shown labels keep priority, nearer labels win collisions, nothing pops on and off
    const order = nodes.slice().sort((a, b) => (a.id === HL ? -1 : 0) - (b.id === HL ? -1 : 0) || (a.kind === 'hub' ? -1 : 0) - (b.kind === 'hub' ? -1 : 0) || (a.kind === 'era' ? -1 : 0) - (b.kind === 'era' ? -1 : 0) || ((b.el._a || 0) > .5) - ((a.el._a || 0) > .5) || Math.abs(a.s - s) - Math.abs(b.s - s));
    const fade = Math.min(1, dt * 5);
    const toolsEl = root.querySelector('.rv-tools') || document.querySelector('.rv-tools'), cR = canvas.getBoundingClientRect(), topLim = toolsEl ? toolsEl.getBoundingClientRect().bottom - cR.top + 8 : 0;   // nothing may slide under the date and the tools
    for (const nd of order) {
      const el = nd.el, ds = nd.s - s, sp = scr(nd.pos);
      const AT = st.ph > .2, onScr = sp.z < 1 && sp.x > -60 && sp.x < W + 60 && sp.y > -40 && sp.y < H + 20;
      let vis = AT ? onScr && ((nd.kind === 'hub' && st.ph > .3) || (nd.kind === 'person' && lanterns[nd.id] && lanterns[nd.id].li > .9 && (st.names || !HL || nd.id === HL || (linked && linked.has(nd.id))))) : nd.kind !== 'hub' && ds > -14 && ds < (nd.kind === 'era' ? 150 : nd.kind === 'meet' ? 60 : 95) && onScr;
      if (st.ph > .05 && (nd.kind === 'era' || nd.kind === 'meet')) vis = false;
      if (!AT && nd.kind === 'person' && HL && nd.id !== HL && !(linked && linked.has(nd.id))) vis = vis && ds < 30;
      if (vis && nd.kind !== 'hub' && nd.id !== HL && (W < 520 ? sp.y < 112 : (sp.y < 215 && Math.abs(sp.x - W / 2) < 330))) vis = false;
      if (vis) { if (!el._w) { el._w = el.offsetWidth || 150; el._h = el.offsetHeight || 40; } const lw = el._w, lh = el._h, oy = nd.kind === 'person' ? 22 : 0, bx = sp.x - lw / 2, by = sp.y - oy - lh;
        if (by < topLim && nd.id !== HL) vis = false;
        const hit = nd.id !== HL && boxes.some(b => bx < b[2] && bx + lw > b[0] && by < b[3] && by + lh > b[1]);
        if (hit) { el._hit = (el._hit || 0) + dt; if (el._hit > .35 || (el._a || 0) < .5) vis = false; } else el._hit = 0;
        if (vis) boxes.push([bx - 6, by - 4, bx + lw + 6, by + lh + 4]); }
      el._a = (el._a || 0) + ((vis ? 1 : 0) - (el._a || 0)) * (AT && nd.kind === 'person' && vis ? Math.min(1, dt * 1.3) : AT && nd.kind === 'hub' && vis ? Math.min(1, dt * 1.6) : fade);
      if (el._a < .01 && !vis) { if (el._v) { el.style.opacity = 0; el.style.pointerEvents = 'none'; el._v = 0; } el._a = 0; continue; }
      const far = nd.kind === 'era' || nd.kind === 'hub' ? 1 : st.ph > .2 ? Math.max(.7, Math.min(1, 2.3 - cam.position.distanceTo(nd.pos) / 70)) : Math.max(.25, Math.min(1, 1.25 - ds / 90));
      const yy = Math.max(sp.y - (nd.kind === 'person' ? 22 : 0), nd.id === HL || nd.kind === 'hub' ? topLim + (el._h || 40) : -1e9);
      el.style.transform = `translate(${sp.x.toFixed(1)}px,${yy.toFixed(1)}px) translate(-50%,-100%) scale(${(nd.kind === 'person' ? .82 + far * .25 : 1).toFixed(3)})`;
      el.style.opacity = ((nd.id === HL ? 1 : far) * el._a).toFixed(3); el.style.pointerEvents = nd.kind === 'person' && el._a > .5 ? 'auto' : 'none'; el.classList.toggle('on', nd.id === HL || (linked && linked.has(nd.id))); el._v = 1;
    }
    // HUD
    const y = Y(s + 4); yearEl.textContent = s > END + 16 ? 'Today' : fmtYear(Math.min(2026, y));
    let ei = 0; ERAS.forEach((e, i) => { if (s + 18 >= e.s) ei = i; }); if (st.ph > .5) ei = ERAS.length;
    if (ei !== lastEra) { lastEra = ei; eraEl.classList.remove('in'); void eraEl.offsetWidth; const E = ERAS[ei] || { name: 'Everything, connected', sub: '67 thinkers, three fields, one machine' }; eraEl.innerHTML = `<b>${esc(E.name)}</b><span>${esc(E.sub)}</span>`; eraEl.classList.add('in'); }
    handle.style.left = Math.min(100, s / SMAX * 100 + st.ph * 1.5) + '%';
  }
  renderPanel(); syncPlay(); requestAnimationFrame(frame);
  if (new URLSearchParams(location.search).get('view') === 'atom') { st.s = st.ts = SMAX; st.tph = 1; }
  const deep = new URLSearchParams(location.search).get('t'); if (deep && lanterns[deep]) setTimeout(() => select(deep), 600);
  return { select, travelTo, toAtom, get atom() { return st.tph > 0; } };
}
