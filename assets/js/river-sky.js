// Night sky and distant mountains for the river: dome + Milky Way, stars, planets, meteors, three ranges.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
export function buildNature({ scene, COL, rng, GLOW, CORE, TOUCH }) {
  /* ---------- the sky: a deep night dome, the Milky Way, thousands of twinkling stars, planets ---------- */
  const skyG = new THREE.Group(); scene.add(skyG);
  const domeMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, a: { value: COL.k }, b: { value: COL.p }, c: { value: COL.f } },
    vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vD;
      float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ float v=0., am=.5; for(int i=0;i<5;i++){ v+=am*n3(p); p=p*2.03+vec3(1.7,9.2,3.1); am*=.5; } return v; }
      void main(){ vec3 d=normalize(vD); float y=d.y;
        vec3 col=mix(vec3(.11,.10,.25),vec3(.028,.032,.085),smoothstep(-.02,.32,y)); col=mix(col,vec3(.004,.006,.018),smoothstep(.3,.95,y));
        col+=vec3(.16,.09,.22)*exp(-max(y,0.)*9.)*.55;                      // violet glow on the horizon
        vec3 ax=normalize(vec3(.42,.58,-.70)); float bd=dot(d,ax);
        float core=exp(-bd*bd*22.), wide=exp(-bd*bd*6.);
        float cl=fbm(d*5.+vec3(0.,0.,t*.003)), dust=fbm(d*11.+3.), lane=smoothstep(.45,.75,fbm(d*7.5+9.));
        vec3 mw=vec3(.50,.47,.62)*(cl*1.3)*core*(1.-lane*.75*core) + vec3(.25,.2,.38)*wide*cl*.5;
        mw+=(a*.25*smoothstep(.5,.8,fbm(d*3.+1.))+c*.35*smoothstep(.45,.8,fbm(d*3.3+5.))+b*.3*smoothstep(.5,.85,fbm(d*2.7+8.)))*wide*.35;
        float fine=step(.9965,h3(floor(d*900.)))*.5*(core+.15)+step(.9985,h3(floor(d*520.)+7.))*.35;
        col+=(mw*.42+fine*vec3(.8,.85,1.))*smoothstep(-.02,.12,y);
        gl_FragColor=vec4(col,1.); }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(480, 64, 32), domeMat); dome.renderOrder = -10; dome.frustumCulled = false; skyG.add(dome);
  const starMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { t: { value: 0 }, pr: { value: 1 } },
    vertexShader: `uniform float t; uniform float pr; attribute float sz; attribute float ph; attribute vec3 col; varying vec3 vC; varying float vS;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
        float tw=.75+.25*sin(t*(1.3+fract(ph*7.)*3.)+ph*40.)*sin(t*.7+ph*13.); vC=col*tw; vS=sz; gl_PointSize=sz*pr*(.85+.3*tw); }`,
    fragmentShader: `varying vec3 vC; varying float vS; void main(){ vec2 q=gl_PointCoord-.5; float r=length(q);
      float core=exp(-r*r*60.), halo=exp(-r*r*9.)*.35, spike=vS>4.5?(exp(-abs(q.x)*40.)+exp(-abs(q.y)*40.))*exp(-r*5.)*.5:0.;
      gl_FragColor=vec4(vC*(core+halo+spike),1.); }` });
  { const n = TOUCH ? 2600 : 5200, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), Cc = new Float32Array(n * 3), Z = new Float32Array(n), Ph = new Float32Array(n), r = rng('stars');
    const temps = [[.62, .72, 1], [.8, .86, 1], [1, 1, 1], [1, .93, .78], [1, .78, .55]];
    for (let i = 0; i < n; i++) { let x, y, z; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1 || x * x + y * y + z * z < .01);
      const l = Math.hypot(x, y, z); x /= l; y = Math.abs(y / l) * .98 + .02; z /= l; const k = Math.hypot(x, y, z);
      P.set([x / k * 440, y / k * 440, z / k * 440], i * 3);
      const m = Math.pow(r(), 5.5), tc = temps[Math.floor(r() * temps.length)], br = .35 + m * 1.6; Cc.set([tc[0] * br, tc[1] * br, tc[2] * br], i * 3); Z[i] = 1.4 + m * 6.5; Ph[i] = r(); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('col', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('sz', new THREE.BufferAttribute(Z, 1)); g.setAttribute('ph', new THREE.BufferAttribute(Ph, 1));
    const pts = new THREE.Points(g, starMat); pts.frustumCulled = false; pts.renderOrder = -9; skyG.add(pts); }
  // planets: a ringed giant and a small teal world, lit by the same moonlight
  const LDIR = new THREE.Vector3(-40, 60, 30).normalize();
  const planetMat = (c1, c2, c3, bands) => new THREE.ShaderMaterial({ fog: false, uniforms: { L: { value: LDIR }, t: { value: 0 }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) }, c3: { value: new THREE.Color(c3) }, bands: { value: bands } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ vN=normalize(mat3(modelMatrix)*normal); vP=position; vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec3 L; uniform float t; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform float bands; varying vec3 vN; varying vec3 vP; varying vec3 vV;
      float h(float x){ return fract(sin(x*127.1)*43758.5); } float n1(float x){ float i=floor(x), f=fract(x); return mix(h(i),h(i+1.),f*f*(3.-2.*f)); }
      void main(){ vec3 p=normalize(vP); float lat=p.y, lon=atan(p.x,p.z);
        float w=lat*bands+sin(lon*3.+lat*9.+t*.02)*.35+n1(lat*40.)*.6; float b1=.5+.5*sin(w), b2=.5+.5*sin(w*2.3+1.);
        vec3 col=mix(mix(c1,c2,b1),c3,b2*b2*.6);
        float storm=exp(-pow((lat+.28)*9.,2.)-pow(sin(lon-.9)*3.,2.)); col=mix(col,c3*1.25,storm*.6);
        float dif=max(dot(vN,L),0.); float term=smoothstep(-.08,.25,dot(vN,L));
        float rim=pow(clamp(1.-dot(vN,vV),0.,1.),3.);
        gl_FragColor=vec4(col*(.16+dif*1.6)*(.35+.65*term)+rim*c2*.7*term+rim*c1*.2,1.); }` });
  const planets = new THREE.Group(); skyG.add(planets);
  { const dir = new THREE.Vector3(-.46, .2, -.86).normalize(), pos = dir.clone().multiplyScalar(400);
    const giant = new THREE.Mesh(new THREE.SphereGeometry(30, 64, 48), planetMat('#5b4fb0', '#d6b4ff', '#ffd2a8', 14)); giant.position.copy(pos); giant.rotation.z = .35; planets.add(giant);
    const ringMat = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, uniforms: { L: { value: LDIR } },
      vertexShader: 'varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vQ; float h(float x){ return fract(sin(x*91.7)*43758.5); }
        void main(){ float r=length(vQ); float u=(r-40.)/34.; float k=floor(u*90.);
          float a=(.25+.75*h(k))*smoothstep(0.,.04,u)*smoothstep(1.,.92,u)*(1.-smoothstep(.55,.58,u)*.8+smoothstep(.6,.63,u)*.8);
          vec3 col=mix(vec3(.85,.72,.62),vec3(.62,.58,.85),u);
          float shadow=1.-.85*smoothstep(-6.,6.,-vQ.x)*step(abs(vQ.y),30.)*step(0.,-vQ.x)*smoothstep(40.,30.,abs(vQ.y));
          gl_FragColor=vec4(col*.85*shadow,a*.85); }` });
    const ring = new THREE.Mesh(new THREE.RingGeometry(40, 74, 160, 1), ringMat); ring.position.copy(pos); ring.lookAt(0, 0, 0); ring.rotateX(1.18); ring.rotateZ(.35); planets.add(ring);
    const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#a98bff', transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); atm.position.copy(pos); atm.scale.setScalar(120); planets.add(atm);
    const d2 = new THREE.Vector3(.3, .21, -.93).normalize(), p2 = d2.clone().multiplyScalar(410);
    const small = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), planetMat('#0e4a55', '#7ee0d0', '#d9fff4', 6)); small.position.copy(p2); planets.add(small);
    const atm2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#7ee0d0', transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); atm2.position.copy(p2); atm2.scale.setScalar(30); planets.add(atm2);
    const red = new THREE.Sprite(new THREE.SpriteMaterial({ map: CORE, color: '#ffb08a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); red.position.copy(new THREE.Vector3(.15, .62, -.77).normalize().multiplyScalar(420)); red.scale.setScalar(5); planets.add(red); }
  // shooting stars
  const meteors = []; for (let i = 0; i < 3; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0, 0, 0]), 3));
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); l.frustumCulled = false; skyG.add(l); meteors.push({ l, t: 2 + i * 3, a: new THREE.Vector3(), d: new THREE.Vector3() }); }
  /* ---------- distant mountain ranges: three layers of moonlit, snow-capped peaks ---------- */
  const ranges = new THREE.Group(); scene.add(ranges);
  [[235, 46, '#0c1428', 'r1', .0], [300, 70, '#121b36', 'r2', .35], [380, 105, '#1d2546', 'r3', .62]].forEach(([R, H, base, seed, haze]) => {
    const N = 900, rr = rng(seed), ph = Array.from({ length: 9 }, () => rr() * 6.28), fr = [3, 5, 8, 13, 21, 34, 55, 89, 144];
    const ht = a => { let v = 0, am = 1; for (let i = 0; i < 9; i++) { const x = Math.sin(a * fr[i] + ph[i]); v += am * (1 - Math.abs(x)) ** 2.2; am *= .52; } return v; };
    const hs = []; let mx = 0; for (let i = 0; i <= N; i++) { const v = ht(i / N * 6.2832); hs.push(v); mx = Math.max(mx, v); }
    const rows = [0, .45, .72, .88, 1], pos = [], col = [], idx = [], hz = new THREE.Color('#2a2c5a'), bc = new THREE.Color(base), snow = new THREE.Color('#c9d0f0'), rock = new THREE.Color(base).lerp(new THREE.Color('#5a6a9a'), .45);
    for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, hN = hs[i] / mx, h = 6 + hN * H, sl = (hs[(i + 1) % N] - hs[(i + N - 1) % N]) / mx * N / 40;
      const radial = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), tang = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
      const nrm = radial.clone().multiplyScalar(-1).addScaledVector(tang, -sl).normalize(), lit = Math.max(0, nrm.dot(new THREE.Vector3(LDIR.x, 0, LDIR.z).normalize()));
      rows.forEach((f, j) => { const y = -8 + (h + 8) * f, rad = R + (1 - f) * 18; pos.push(Math.cos(a) * rad, y, Math.sin(a) * rad);
        const c = bc.clone().lerp(rock, f * (.25 + lit * .75)); if (hN > .55 && f > .7) c.lerp(snow, Math.min(1, (hN - .55) * 2.6) * (f - .7) / .3 * (.35 + lit * .9));
        c.lerp(hz, haze * (1 - f * .5) + (1 - f) * .25); col.push(c.r, c.g, c.b); }); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a0 = i * 5 + j, b0 = (i + 1) * 5 + j; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = -5; ranges.add(m); });

  return { skyG, domeMat, starMat, planets, meteors, ranges, LDIR };
}
