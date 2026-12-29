/* Tools: calculators, mobility self-test and muscle map. Uses window.EXERCISES and window.MTM_SKETCH. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EX = window.EXERCISES || {};
  const num = id => parseFloat(($('#' + id) || {}).value);
  function exCard(id) {
    const e = EX[id]; if (!e || id === 'protect') return '';
    let svg = ''; try { svg = window.MTM_SKETCH.render(Object.assign({ name: e.name }, e.ex)); } catch (_) {}
    return `<li class="ex"><div class="ex-art">${svg}</div><div class="ex-txt"><h5>${esc(e.name)}</h5><p class="dose">${esc(e.dose)}</p><ul>${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></li>`;
  }

  /* ---------- calculators ---------- */
  const calc = {
    orm() {
      const w = num('ormW'), r = Math.round(num('ormR')); if (!(w > 0) || !(r >= 1 && r <= 12)) return '<p class="t-warn">Enter the weight and a rep count between 1 and 12.</p>';
      const ep = w * (1 + r / 30), br = w * 36 / (37 - r), est = r === 1 ? w : (ep + br) / 2, u = $('#ormU').value;
      const rows = [[100, 1], [95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [65, 15]].map(([p, reps]) => `<tr><td>${p}%</td><td>${(est * p / 100).toFixed(1)} ${u}</td><td>about ${reps} rep${reps > 1 ? 's' : ''}</td></tr>`).join('');
      return `<p class="t-big">${est.toFixed(1)} <small>${u} estimated 1-rep max</small></p><p class="t-note">Average of the Epley and Brzycki formulas. Estimates are most accurate between 3 and 10 reps.</p><table class="t-tab"><thead><tr><th>Intensity</th><th>Load</th><th>Typical reps</th></tr></thead><tbody>${rows}</tbody></table>`;
    },
    hr() {
      const a = num('hrA'), rest = num('hrR'); if (!(a > 10 && a < 100)) return '<p class="t-warn">Enter your age.</p>';
      const max = 208 - 0.7 * a, useK = rest > 30 && rest < 110;
      const z = [['Zone 1', 'Recovery, easy', .5, .6], ['Zone 2', 'Aerobic base, can talk', .6, .7], ['Zone 3', 'Tempo, steady hard', .7, .8], ['Zone 4', 'Threshold, short sentences', .8, .9], ['Zone 5', 'Max effort, intervals', .9, 1]];
      const bpm = p => Math.round(useK ? (max - rest) * p + rest : max * p);
      return `<p class="t-big">${Math.round(max)} <small>bpm estimated max heart rate</small></p><p class="t-note">Tanaka formula (208 − 0.7 × age)${useK ? ', zones by heart-rate reserve (Karvonen) using your resting rate' : '. Add your resting heart rate for more personal zones'}.</p>
        <table class="t-tab"><thead><tr><th>Zone</th><th>Feels like</th><th>Heart rate</th></tr></thead><tbody>${z.map(([n, d, lo, hi]) => `<tr><td>${n}</td><td>${d}</td><td>${bpm(lo)}–${bpm(hi)} bpm</td></tr>`).join('')}</tbody></table>`;
    },
    cal() {
      const sex = $('#calS').value, a = num('calA'), h = num('calH'), w = num('calW'), act = parseFloat($('#calAct').value);
      if (!(a > 12 && h > 120 && w > 30)) return '<p class="t-warn">Enter age, height (cm) and weight (kg).</p>';
      const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'm' ? 5 : -161), tdee = bmr * act;
      return `<p class="t-big">${Math.round(tdee)} <small>calories a day to maintain weight</small></p><p class="t-note">Mifflin–St Jeor equation. Resting needs: ${Math.round(bmr)} kcal. These are estimates; track your weight for 2–3 weeks and adjust.</p>
        <table class="t-tab"><tbody><tr><td>Lose about 0.5 kg a week</td><td>${Math.round(tdee - 500)} kcal</td></tr><tr><td>Maintain</td><td>${Math.round(tdee)} kcal</td></tr><tr><td>Lean gain</td><td>${Math.round(tdee + 250)} kcal</td></tr></tbody></table>`;
    },
    pro() {
      const w = num('proW'), g = $('#proG').value; if (!(w > 30)) return '<p class="t-warn">Enter your weight in kg.</p>';
      const r = { gen: [0.8, 1.0, 'Minimum for most adults (RDA)'], train: [1.4, 2.0, 'Regular training (ISSN position stand)'], cut: [1.8, 2.4, 'Keeping muscle while losing fat'], rehab: [1.6, 2.0, 'Recovering from injury or surgery'] }[g];
      const lo = Math.round(w * r[0]), hi = Math.round(w * r[1]);
      return `<p class="t-big">${lo}–${hi} g <small>protein a day</small></p><p class="t-note">${r[2]}: ${r[0]}–${r[1]} g per kg. Spread it over 3–5 meals of roughly ${Math.round(lo / 4)}–${Math.round(hi / 4)} g each. If you have kidney disease, check with your doctor first.</p>`;
    },
    run() {
      const stages = [['1', 'Walk 4 min, jog 1 min', '× 5'], ['2', 'Walk 3 min, jog 2 min', '× 5'], ['3', 'Walk 2 min, jog 3 min', '× 5'], ['4', 'Walk 1 min, jog 4 min', '× 5'], ['5', 'Jog 10 min, walk 1, jog 10', ''], ['6', 'Jog 20 min continuous', ''], ['7', 'Jog 25 min continuous', ''], ['8', 'Jog 30 min, add strides', '']];
      return `<p class="t-note">A common graded return-to-run progression. Do each stage on 2–3 non-consecutive days. Move up only if pain stays at or below 3/10 during the run and is no worse the next morning. If it flares, drop back one stage.</p>
        <ol class="t-stages">${stages.map(s => `<li><b>Stage ${s[0]}</b><span>${s[1]} ${s[2]}</span></li>`).join('')}</ol>
        <p class="t-note">Before starting you should be able to walk 30 minutes pain-free, do 20 single-leg calf raises and 10 single-leg hops on the injured side. Your physio may give you a plan specific to your injury.</p>`;
    },
  };
  function runCalc(k) { const o = $('#out-' + k); if (o) o.innerHTML = calc[k](); }
  $$('.t-calc').forEach(f => { const k = f.dataset.calc; f.addEventListener('input', () => runCalc(k)); f.addEventListener('submit', e => { e.preventDefault(); runCalc(k); }); runCalc(k); });
  $$('.t-calc-tabs button').forEach(b => b.onclick = () => { $$('.t-calc-tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); $$('.t-calc').forEach(f => f.hidden = f.dataset.calc !== b.dataset.calc); });

  /* ---------- mobility self-test ---------- */
  const TESTS = [
    { id: 'squat', name: 'Deep squat', how: 'Feet shoulder-width, arms straight overhead. Squat as deep as you can with your heels down.', pass: 'Thighs below parallel, heels down, arms stay over your feet', area: 'Hips, ankles and upper back', fix: ['knee-to-wall', 'box-squat', 'cat-camel'], ex: 'box-squat' },
    { id: 'ankle', name: 'Knee-to-wall', how: 'Toes 10 cm from a wall. Lunge your knee forward to touch the wall, keeping the heel down. Each side.', pass: 'Knee touches the wall at 10 cm on both sides', area: 'Ankle dorsiflexion', fix: ['knee-to-wall', 'calf-stretch', 'soleus-raise'], ex: 'knee-to-wall' },
    { id: 'toe', name: 'Toe touch', how: 'Stand with legs straight and bend forward slowly.', pass: 'Fingertips reach your toes without bending the knees', area: 'Hamstrings and low back', fix: ['hip-hinge', 'sciatic-glide', 'cat-camel'], ex: 'hip-hinge' },
    { id: 'balance', name: 'Single-leg balance', how: 'Stand on one leg, eyes open, hands on hips. Time it on each side.', pass: '30 seconds on each side without touching down', area: 'Balance and ankle control', fix: ['sl-balance', 'sl-calf-raise', 'hop-stick'], ex: 'sl-balance' },
    { id: 'wall', name: 'Wall angel', how: 'Back, head and bum against a wall, feet a little forward. Slide your arms up and down the wall like a snow angel.', pass: 'Arms, wrists and head stay on the wall the whole way', area: 'Shoulders and upper back posture', fix: ['wall-angel', 'pec-stretch', 'band-row'], ex: 'wall-angel' },
    { id: 'hipflex', name: 'Hip flexor check (Thomas test)', how: 'Lie on your back at the end of a bed. Hug one knee to your chest and let the other leg hang.', pass: 'The hanging thigh rests flat and the knee bends to about 90°', area: 'Hip flexors and quads', fix: ['hip-flexor-stretch', 'glute-bridge', 'split-squat'], ex: 'hip-flexor-stretch' },
    { id: 'rot', name: 'Seated rotation', how: 'Sit tall on a chair, a broomstick across your shoulders. Rotate to each side without moving your hips.', pass: 'You turn about 45° to each side, evenly', area: 'Upper back rotation', fix: ['cat-camel', 'childs-pose', 'bird-dog'], ex: 'cat-camel' },
    { id: 'neck', name: 'Neck rotation', how: 'Sit tall and turn your head to look over each shoulder.', pass: 'Chin lines up with the shoulder on both sides, no pain', area: 'Neck mobility', fix: ['chin-tuck', 'deep-neck-flexor', 'trap-stretch'], ex: 'chin-tuck' },
  ];
  const st = { i: 0, ans: {} };
  function testView() {
    const box = $('#stBox'); if (!box) return;
    if (st.i >= TESTS.length) return results();
    const t = TESTS[st.i], e = EX[t.ex]; let svg = ''; try { svg = window.MTM_SKETCH.render(Object.assign({ name: e.name }, e.ex)); } catch (_) {}
    box.innerHTML = `<div class="st-prog"><i style="width:${st.i / TESTS.length * 100}%"></i></div><p class="t-k">Test ${st.i + 1} of ${TESTS.length} · ${esc(t.area)}</p>
      <div class="st-card"><div class="st-art">${svg}</div><div><h3>${esc(t.name)}</h3><p>${esc(t.how)}</p><p class="st-pass"><b>Pass:</b> ${esc(t.pass)}</p>
      <div class="st-btns"><button type="button" class="btn" data-a="pass">I passed</button><button type="button" class="btn ghost" data-a="part">Only one side / almost</button><button type="button" class="btn ghost" data-a="fail">I couldn't</button><button type="button" class="link" data-a="pain">It hurt</button></div></div></div>
      ${st.i ? '<button type="button" class="link" id="stBack">Back</button>' : ''}`;
    $$('[data-a]', box).forEach(b => b.onclick = () => { st.ans[t.id] = b.dataset.a; st.i++; testView(); });
    const bk = $('#stBack'); if (bk) bk.onclick = () => { st.i--; testView(); };
  }
  function results() {
    const box = $('#stBox'), score = TESTS.reduce((s, t) => s + ({ pass: 2, part: 1 }[st.ans[t.id]] || 0), 0), max = TESTS.length * 2;
    const weak = TESTS.filter(t => st.ans[t.id] !== 'pass'), pain = TESTS.filter(t => st.ans[t.id] === 'pain');
    const ex = [...new Set(weak.flatMap(t => t.fix))].slice(0, 8);
    box.innerHTML = `<p class="t-k">Your result</p><p class="t-big">${score}<small> / ${max} mobility score</small></p>
      <p>${score >= 14 ? 'Excellent: you move well across the board. Keep training the full range.' : score >= 9 ? 'Good base, with a few areas to work on.' : 'A few areas are holding you back. The good news: mobility responds fast to daily practice.'}</p>
      ${pain.length ? `<p class="t-warn">Something hurt on: ${pain.map(t => esc(t.name)).join(', ')}. Pain during a simple movement is worth getting checked by a physiotherapist before you push it.</p>` : ''}
      ${weak.length ? `<h4>Areas to work on</h4><ul class="st-weak">${weak.map(t => `<li><b>${esc(t.area)}</b> <span>${esc(t.name)}</span></li>`).join('')}</ul><h4>Your exercises</h4><p class="t-note">Do these 4–5 days a week for 4 weeks, then retest.</p><ul class="ex-grid light">${ex.map(exCard).join('')}</ul>` : ''}
      <div class="st-cta"><p>Want a full mobility plan built around these results?</p><a class="btn" href="plans.html?plan=fitness#checkout">Get coached</a> <button type="button" class="btn ghost" id="stAgain">Retake the test</button></div>`;
    $('#stAgain').onclick = () => { st.i = 0; st.ans = {}; testView(); };
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  testView();

  /* ---------- muscle map ---------- */
  const M = {
    deltoid: ['Deltoid', 'Lifts the arm forward, out to the side and back.', 'Reaching, lifting overhead, throwing.', ['scaption', 'prone-y', 'wall-slide'], ['rotator-cuff-related-shoulder-pain', 'ac-joint-sprain-separated-shoulder']],
    pec: ['Pectoralis major', 'Pushes and brings the arm across the body.', 'Push-ups, pushing doors, hugging.', ['wall-pushup', 'pec-stretch', 'cross-body'], ['pectoralis-major-rupture']],
    biceps: ['Biceps brachii', 'Bends the elbow and turns the palm up.', 'Carrying, lifting, opening jars.', ['biceps-curl', 'pro-sup'], ['long-head-of-biceps-tendinopathy', 'distal-biceps-tendon-rupture']],
    forearm: ['Forearm flexors and extensors', 'Grip and move the wrist and fingers.', 'Typing, gripping, racquet sports.', ['grip', 'wrist-ext-ecc', 'wrist-flex-ecc'], ['lateral-elbow-tendinopathy-tennis-elbow', 'medial-elbow-tendinopathy-golfer-s-elbow', 'carpal-tunnel-syndrome']],
    abs: ['Rectus abdominis', 'Flexes the trunk and braces the spine.', 'Sitting up, bracing to lift.', ['dead-bug', 'plank'], ['athletic-pubalgia-sports-hernia']],
    oblique: ['Obliques', 'Rotate and side-bend the trunk.', 'Throwing, turning, carrying one-sided loads.', ['side-plank', 'bird-dog', 'farmer-carry'], ['non-specific-low-back-pain']],
    quad: ['Quadriceps', 'Straightens the knee and helps lift the thigh.', 'Stairs, squats, standing up, kicking.', ['split-squat', 'spanish-squat', 'step-down'], ['quadriceps-strain-or-contusion', 'patellofemoral-pain-syndrome', 'patellar-tendinopathy-jumper-s-knee']],
    adductor: ['Adductors', 'Bring the leg in toward the midline.', 'Cutting, changing direction, kicking.', ['adductor-squeeze', 'side-plank', 'lateral-walk'], ['adductor-groin-strain', 'osteitis-pubis']],
    tib: ['Tibialis anterior', 'Lifts the foot up at the ankle.', 'Walking (clearing the toes), running downhill.', ['tib-raise', 'ankle-circles'], ['medial-tibial-stress-syndrome-shin-splints', 'chronic-exertional-compartment-syndrome']],
    trap: ['Trapezius', 'Lifts, squeezes and rotates the shoulder blades.', 'Shrugging, carrying, posture at a desk.', ['band-row', 'prone-y', 'trap-stretch'], ['mechanical-neck-pain', 'scapular-dyskinesis']],
    cuff: ['Rotator cuff (infraspinatus)', 'Turns the arm outward and holds the ball in the socket.', 'Throwing, reaching back, every overhead move.', ['band-er', 'band-ir', 'scap-set'], ['rotator-cuff-related-shoulder-pain', 'rotator-cuff-tear']],
    lat: ['Latissimus dorsi', 'Pulls the arm down and back.', 'Pull-ups, rowing, swimming, climbing.', ['band-row', 'childs-pose'], ['thoracic-spine-pain']],
    triceps: ['Triceps brachii', 'Straightens the elbow.', 'Pushing up from a chair, presses, throwing.', ['wall-pushup', 'press-up'], ['olecranon-bursitis']],
    erector: ['Erector spinae', 'Straightens and holds the spine upright.', 'Lifting, standing tall, deadlifts.', ['bird-dog', 'hip-hinge', 'cat-camel'], ['non-specific-low-back-pain', 'lumbar-facet-joint-pain']],
    glute: ['Gluteus maximus and medius', 'Extends and stabilises the hip.', 'Climbing, sprinting, standing on one leg.', ['glute-bridge', 'iso-abduction', 'side-abduction'], ['greater-trochanteric-pain-syndrome-gluteal-tendi', 'deep-gluteal-syndrome-piriformis-syndrome']],
    ham: ['Hamstrings', 'Bend the knee and extend the hip.', 'Sprinting, bending forward, slowing down.', ['nordic', 'ham-bridge', 'sl-rdl'], ['hamstring-strain', 'proximal-hamstring-tendinopathy']],
    calf: ['Calves (gastrocnemius and soleus)', 'Point the foot and push you forward.', 'Walking, running, jumping, stairs.', ['calf-raise', 'sl-calf-raise', 'soleus-raise'], ['calf-strain', 'achilles-tendinopathy-mid-portion', 'plantar-fasciitis-plantar-heel-pain']],
  };
  const sym = (fn) => fn(1) + fn(-1);
  const E = (id, cx, cy, rx, ry, rot = 0) => sym(s => `<ellipse class="mm" data-m="${id}" cx="${110 + s * cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${s * rot} ${110 + s * cx} ${cy})"/>`);
  const body = `<g class="mm-sil"><circle cx="110" cy="38" r="21"/><rect x="99" y="56" width="22" height="16" rx="6"/>
    <path d="M70 76 C88 68 132 68 150 76 C160 80 164 92 162 110 L156 170 C154 196 150 222 152 248 L68 248 C70 222 66 196 64 170 L58 110 C56 92 60 80 70 76 Z"/>
    ${sym(s => `<path d="M${110 + s * 46} ${80} C${110 + s * 60} ${90} ${110 + s * 66} ${120} ${110 + s * 70} ${160} L${110 + s * 76} ${222} L${110 + s * 64} ${226} L${110 + s * 54} ${166} C${110 + s * 50} ${130} ${110 + s * 46} ${110} ${110 + s * 44} ${96} Z"/>`)}
    ${sym(s => `<ellipse cx="${110 + s * 73}" cy="234" rx="8" ry="12"/>`)}
    <path d="M68 244 C70 262 80 268 110 268 C140 268 150 262 152 244 Z"/>
    ${sym(s => `<path d="M${110 + s * 4} 262 C${110 + s * 6} 300 ${110 + s * 8} 330 ${110 + s * 10} 350 L${110 + s * 12} 440 L${110 + s * 28} 440 C${110 + s * 32} 400 ${110 + s * 36} 360 ${110 + s * 36} 350 C${110 + s * 40} 320 ${110 + s * 42} 290 ${110 + s * 42} 250 Z"/>`)}
    ${sym(s => `<ellipse cx="${110 + s * 22}" cy="446" rx="11" ry="6"/>`)}</g>`;
  const FRONT = `<svg viewBox="0 0 220 460" class="mm-fig" aria-label="Front of the body">${body}
    ${E('deltoid', 42, 92, 13, 18, 20)}${E('pec', 22, 102, 22, 15, -8)}${E('biceps', 55, 128, 8, 20, 12)}${E('forearm', 64, 186, 7, 26, 8)}
    ${sym(s => [0, 1, 2].map(i => `<rect class="mm" data-m="abs" x="${s > 0 ? 112 : 92}" y="${130 + i * 24}" width="16" height="20" rx="5"/>`).join(''))}
    ${E('oblique', 34, 168, 10, 30, 6)}${E('quad', 24, 318, 15, 46, 4)}${E('adductor', 9, 300, 6, 26, -6)}${E('tib', 22, 392, 5, 30, 2)}</svg>`;
  const BACK = `<svg viewBox="0 0 220 460" class="mm-fig" aria-label="Back of the body">${body}
    <path class="mm" data-m="trap" d="M110 66 C120 72 136 76 148 82 C136 96 124 118 110 150 C96 118 84 96 72 82 C84 76 100 72 110 66 Z"/>
    ${E('deltoid', 44, 94, 12, 17, 20)}${E('cuff', 26, 108, 13, 9, -10)}${E('lat', 30, 150, 13, 32, -10)}${E('triceps', 55, 130, 8, 20, 12)}${E('forearm', 64, 186, 7, 26, 8)}
    ${sym(s => `<rect class="mm" data-m="erector" x="${s > 0 ? 113 : 99}" y="150" width="8" height="90" rx="4"/>`)}
    ${E('glute', 20, 262, 20, 18, 0)}${E('ham', 24, 330, 13, 44, 2)}${E('calf', 22, 390, 10, 28, 2)}</svg>`;
  const map = $('#musclemap');
  if (map) {
    map.querySelector('.mm-front').innerHTML = FRONT; map.querySelector('.mm-back').innerHTML = BACK;
    const info = $('#mmInfo');
    function show(id) {
      $$('.mm', map).forEach(e => e.classList.toggle('on', e.dataset.m === id));
      const m = M[id]; if (!m) return;
      const cond = (window.CONDITIONS || []).filter(c => m[4].includes(c.id));
      info.innerHTML = `<p class="t-k">Muscle</p><h3>${esc(m[0])}</h3><dl class="mm-dl"><dt>What it does</dt><dd>${esc(m[1])}</dd><dt>You use it for</dt><dd>${esc(m[2])}</dd></dl>
        <h4>Train it</h4><ul class="ex-grid light">${m[3].map(exCard).join('')}</ul>
        ${cond.length ? `<h4>Common injuries</h4><div class="mm-inj">${cond.map(c => `<a href="index.html?condition=${c.id}#finder">${esc(c.n)}</a>`).join('')}</div>` : ''}`;
    }
    map.addEventListener('click', e => { const t = e.target.closest('.mm'); if (t) show(t.dataset.m); });
    map.addEventListener('mouseover', e => { const t = e.target.closest('.mm'); $$('.mm', map).forEach(x => x.classList.toggle('hov', t && x.dataset.m === t.dataset.m)); });
    $('#mmList').innerHTML = Object.entries(M).map(([k, m]) => `<button type="button" data-m="${k}">${esc(m[0])}</button>`).join('');
    $$('#mmList button').forEach(b => b.onclick = () => show(b.dataset.m));
    show('quad');
  }
})();
