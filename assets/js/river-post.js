// A small rendering pipeline for the river: multisampled scene, soft bloom on bright light,
// a gentle filmic grade (richer colour, soft contrast, vignette). Colours stay as they are on screen today.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/ShaderPass.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uSat: { value: 1.14 }, uCurve: { value: .22 }, uVig: { value: .26 }, uRes: { value: new THREE.Vector2(1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSat, uCurve, uVig; uniform vec2 uRes; varying vec2 vUv;
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);                 // richer colour
      c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), uCurve);                       // soft filmic contrast
      vec2 q = vUv - .5; q.x *= uRes.x / uRes.y; c *= 1. - uVig * smoothstep(.35, 1.05, length(q));   // vignette
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); c += (n - .5) / 255.;   // dither away banding
      gl_FragColor = vec4(c, 1.); }` };

// wipes any invalid pixel (NaN/inf from a shader on some GPUs) before the glow can smear it across the screen
const SANE = { uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); bvec4 bad = isnan(c); if (bad.x || bad.y || bad.z || bad.w || any(isinf(c))) c = vec4(0., 0., 0., 1.); gl_FragColor = vec4(min(c.rgb, vec3(32.)), c.a); }' };

export function createPost(renderer, scene, cam, TOUCH) {
  const caps = renderer.capabilities, sz = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: caps.isWebGL2 ? (TOUCH ? 2 : 4) : 0 });
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(renderer.getPixelRatio());
  comp.addPass(new RenderPass(scene, cam)); if (caps.isWebGL2) comp.addPass(new ShaderPass(SANE));
  const bloom = new UnrealBloomPass(new THREE.Vector2(sz.x / 2, sz.y / 2), .3, .5, .9); comp.addPass(bloom);
  const grade = new ShaderPass(GRADE); comp.addPass(grade);

  // built-in materials normally write linear colour into a render target; make them write screen colour like before,
  // so everything (including our own shaders) keeps the look it has without the pipeline
  const SRGB = '#include <colorspace_fragment>\n { vec3 cc = max(gl_FragColor.rgb, vec3(0.)); gl_FragColor.rgb = mix(cc * 12.92, 1.055 * pow(cc, vec3(.41666)) - .055, step(.0031308, cc)); }';
  const patchMat = m => { if (!m || m.userData.srgb || m.isShaderMaterial) return; m.userData.srgb = true;
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <colorspace_fragment>', SRGB); };
    m.customProgramCacheKey = () => key + '|srgb'; m.needsUpdate = true; };
  const patch = root => root.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(patchMat); });
  let frame = 0, ok = true;
  // keeps the motion smooth: watch the real frame time and step quality down (sharpness, then glow, then shadow refresh)
  // until the device holds a steady rate; step back up when there is headroom. A device capped at 30 fps is left alone.
  // cheaper effects go first; sharpness is the last thing to give, and never drops low enough to look pixelated
  const PR0 = renderer.getPixelRatio(), LV = TOUCH
    ? [[PR0, 1, 2], [PR0, 0, 2], [PR0, 0, 3], [Math.min(PR0, 1.6), 0, 3], [Math.min(PR0, 1.45), 0, 4], [Math.min(PR0, 1.35), 0, 4]]
    : [[PR0, 1, 1], [PR0, 0, 1], [PR0, 0, 2], [Math.min(PR0, 1.5), 0, 3], [Math.min(PR0, 1.3), 0, 4], [Math.min(PR0, 1.2), 0, 4]];
  let lv = 0, ema = 16.7, last = 0, bad = 0, good = 0, warm = 0, drops = new Array(LV.length).fill(0);
  const MS = caps.isWebGL2 ? (TOUCH ? 2 : 4) : 0;
  function apply() { const [pr, bl, sh] = LV[lv], el = renderer.domElement, ms = lv >= 5 ? 0 : MS;
    for (const t of [comp.renderTarget1, comp.renderTarget2]) if (t.samples !== ms) { t.samples = ms; t.dispose(); }
    renderer.setPixelRatio(pr); comp.setPixelRatio(pr); comp.setSize(el.clientWidth, el.clientHeight); bloom.resolution.set(el.clientWidth / 2, el.clientHeight / 2);
    bloom.enabled = !!bl; renderer.shadowMap.autoUpdate = sh === 1; shEvery = sh; }
  let shEvery = 1; apply();
  function tune(now) {
    const ms = last ? now - last : 16.7; last = now; if (ms > 250) return;            // tab switch or a stall: ignore
    if ((warm += ms) < 2500) return;                                                    // let shaders compile first
    ema += (ms - ema) * .08;
    if (ema > 21.5 && lv < LV.length - 1 && !(ema > 30 && ema < 36 && lv >= 3)) { if ((bad += ms) > 1100) { drops[lv]++; lv++; apply(); bad = good = 0; ema = 16.7; } } else bad = 0;
    if (ema < 13.5 && lv > 0 && drops[lv - 1] < 2) { if ((good += ms) > 5000) { lv--; apply(); bad = good = 0; } } else good = 0;
    if (shEvery > 1 && frame % shEvery === 0) renderer.shadowMap.needsUpdate = true;
  }
  return {
    render() { const now = performance.now(); tune(now); frame++;
      if (frame < 600 ? frame % 45 === 1 : frame % 600 === 0) patch(scene);           // new objects appear early; later a rare check is enough
      if (!ok) { renderer.render(scene, cam); return; }
      try { comp.render(); } catch (e) { ok = false; console.warn('post off', e); renderer.render(scene, cam); } },
    setSize(w, h) { comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(w, h); bloom.resolution.set(w / 2, h / 2); grade.uniforms.uRes.value.set(w, h); },
    get level() { return lv; }, bloom, grade };
}
