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

export function createPost(renderer, scene, cam, TOUCH) {
  const caps = renderer.capabilities, sz = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: caps.isWebGL2 ? (TOUCH ? 2 : 4) : 0 });
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(renderer.getPixelRatio());
  comp.addPass(new RenderPass(scene, cam));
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
  return {
    render() { if (!ok) { renderer.render(scene, cam); return; } if (frame++ % 45 === 0) patch(scene);
      try { comp.render(); } catch (e) { ok = false; console.warn('post off', e); renderer.render(scene, cam); } },
    setSize(w, h) { comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(w, h); bloom.resolution.set(w / 2, h / 2); grade.uniforms.uRes.value.set(w, h); },
    bloom, grade };
}
